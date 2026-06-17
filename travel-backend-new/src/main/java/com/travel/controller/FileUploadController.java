package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.User;
import com.travel.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.datasource.DataSourceUtils;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import javax.sql.DataSource;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 文件上传控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/upload")
@RequiredArgsConstructor
public class FileUploadController {

    private final UserService userService;
    private final DataSource dataSource;
    
    private final ExecutorService executorService = Executors.newFixedThreadPool(5);

    @Value("${file.upload.path:./uploads}")
    private String uploadPath;

    @Value("${file.upload.max-size:5242880}") // 默认5MB
    private long maxFileSize;

    // 允许的图片类型
    private static final String[] ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp"};
    private static final String[] ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"};

    /**
     * 上传头像
     *
     * @param file 图片文件
     * @return 上传结果
     */
    @PostMapping("/avatar")
    public Result uploadAvatar(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {

        Long userId = getUserIdFromRequest(request);
        log.info("[头像上传] 收到请求, userId={}, fileSize={}, contentType={}, originalName={}", 
                userId, file != null ? file.getSize() : 0, 
                file != null ? file.getContentType() : "null",
                file != null ? file.getOriginalFilename() : "null");

        if (userId == null) {
            log.warn("[头像上传] 用户未登录");
            return Result.error("请先登录");
        }

        if (file == null || file.isEmpty()) {
            log.warn("[头像上传] 文件为空, userId={}", userId);
            return Result.error("请选择要上传的文件");
        }

        if (file.getSize() > maxFileSize) {
            log.warn("[头像上传] 文件超限, userId={}, size={}", userId, file.getSize());
            return Result.error("文件大小不能超过5MB");
        }

        String contentType = file.getContentType();
        if (!isAllowedImageType(contentType)) {
            log.warn("[头像上传] 文件类型不允许, userId={}, contentType={}", userId, contentType);
            return Result.error("只支持 JPG、PNG、GIF、WebP 格式的图片");
        }

        String originalFilename = file.getOriginalFilename();
        if (!isAllowedExtension(originalFilename)) {
            log.warn("[头像上传] 文件扩展名不允许, userId={}, filename={}", userId, originalFilename);
            return Result.error("文件格式不正确");
        }

        String oldAvatarUrl = null;
        Integer version = null;
        String newAvatarUrl = null;
        Path tempFilePath = null;
        Connection conn = null;

        try {
            String tmpDir = uploadPath + "/tmp";
            Path tmpPath = Paths.get(tmpDir);
            if (!Files.exists(tmpPath)) {
                Files.createDirectories(tmpPath);
            }

            String tmpFilename = UUID.randomUUID().toString() + ".tmp";
            tempFilePath = tmpPath.resolve(tmpFilename);
            file.transferTo(tempFilePath.toFile());
            log.info("[头像上传] 临时文件已保存: {}", tempFilePath);

            conn = DataSourceUtils.getConnection(dataSource);
            conn.setAutoCommit(false);

            try {
                String selectSql = "SELECT avatar FROM user WHERE id = ? FOR UPDATE";
                try (PreparedStatement ps = conn.prepareStatement(selectSql)) {
                    ps.setLong(1, userId);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            oldAvatarUrl = rs.getString("avatar");
                            log.info("[头像上传] 查询到用户, oldAvatar={}", oldAvatarUrl);
                        } else {
                            conn.rollback();
                            log.warn("[头像上传] 用户不存在, userId={}", userId);
                            return Result.error("用户不存在");
                        }
                    }
                }

                String extension = getFileExtension(originalFilename);
                String filename = userId + "_" + System.currentTimeMillis() + "_" + 
                        UUID.randomUUID().toString().substring(0, 8) + extension;

                String avatarDir = uploadPath + "/avatars";
                Path dirPath = Paths.get(avatarDir);
                if (!Files.exists(dirPath)) {
                    Files.createDirectories(dirPath);
                }
                Path finalFilePath = dirPath.resolve(filename);

                newAvatarUrl = "/uploads/avatars/" + filename;

                String updateSql = "UPDATE user SET avatar = ? WHERE id = ?";
                try (PreparedStatement ps = conn.prepareStatement(updateSql)) {
                    ps.setString(1, newAvatarUrl);
                    ps.setLong(2, userId);
                    int affectedRows = ps.executeUpdate();
                    if (affectedRows == 0) {
                        conn.rollback();
                        log.warn("[头像上传] 更新失败, userId={}", userId);
                        return Result.error("更新失败，请重试");
                    }
                    log.info("[头像上传] 数据库更新成功, userId={}, newAvatar={}", userId, newAvatarUrl);
                }

                conn.commit();
                log.info("[头像上传] 事务已提交, userId={}", userId);

                try {
                    Files.move(tempFilePath, finalFilePath);
                    log.info("[头像上传] 文件已移动: {} -> {}", tempFilePath, finalFilePath);
                } catch (IOException e) {
                    log.warn("[头像上传] rename失败，尝试copy+delete: {}", e.getMessage());
                    Files.copy(tempFilePath, finalFilePath);
                    Files.delete(tempFilePath);
                }

                if (oldAvatarUrl != null && !oldAvatarUrl.contains("default") && !oldAvatarUrl.isEmpty()) {
                    final String finalOldAvatarUrl = oldAvatarUrl;
                    final String finalUploadPath = uploadPath;
                    CompletableFuture.runAsync(() -> {
                        try {
                            Thread.sleep(5 * 60 * 1000);
                            String oldFileName = finalOldAvatarUrl.substring(finalOldAvatarUrl.lastIndexOf("/") + 1);
                            Path oldFilePath = Paths.get(finalUploadPath, "avatars", oldFileName);
                            Files.deleteIfExists(oldFilePath);
                            log.info("删除旧头像: {}", oldFilePath);
                        } catch (Exception e) {
                            log.warn("删除旧头像失败: {}", e.getMessage());
                        }
                    }, executorService);
                }

                String baseUrl = request.getScheme() + "://" + request.getServerName() + 
                        ":" + request.getServerPort();
                String fullUrl = baseUrl + newAvatarUrl;

                Map<String, String> result = new HashMap<>();
                result.put("avatarUrl", newAvatarUrl);
                result.put("fullUrl", fullUrl);

                log.info("[头像上传] 上传成功, userId={}, avatarUrl={}", userId, newAvatarUrl);
                return Result.success(result);

            } catch (Exception e) {
                try { conn.rollback(); } catch (Exception re) { log.error("回滚失败", re); }
                throw e;
            }
        } catch (Exception e) {
            if (tempFilePath != null && Files.exists(tempFilePath)) {
                try { Files.delete(tempFilePath); } catch (IOException ex) { log.warn("删除临时文件失败: {}", ex.getMessage()); }
            }
            log.error("[头像上传] 上传失败, userId={}", userId, e);
            return Result.error("头像上传失败: " + e.getMessage());
        } finally {
            if (conn != null) {
                try { conn.setAutoCommit(true); } catch (Exception e) { log.warn("恢复autoCommit失败", e); }
                DataSourceUtils.releaseConnection(conn, dataSource);
            }
        }
    }

    /**
     * 上传普通图片（用于游记等）
     *
     * @param file 图片文件
     * @return 上传结果
     */
    @PostMapping("/image")
    public Result uploadImage(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {

        Long userId = getUserIdFromRequest(request);
        if (userId == null) {
            return Result.error("请先登录");
        }

        // 校验文件
        if (file == null || file.isEmpty()) {
            return Result.error("请选择要上传的文件");
        }

        if (file.getSize() > maxFileSize) {
            return Result.error("文件大小不能超过5MB");
        }

        String contentType = file.getContentType();
        if (!isAllowedImageType(contentType)) {
            return Result.error("只支持 JPG、PNG、GIF、WebP 格式的图片");
        }

        try {
            // 创建图片存储目录
            String imageDir = uploadPath + "/images";
            Path dirPath = Paths.get(imageDir);
            if (!Files.exists(dirPath)) {
                Files.createDirectories(dirPath);
            }

            // 生成文件名
            String extension = getFileExtension(file.getOriginalFilename());
            String filename = userId + "_" + System.currentTimeMillis() + "_" + 
                    UUID.randomUUID().toString().substring(0, 8) + extension;

            // 保存文件
            Path filePath = dirPath.resolve(filename);
            file.transferTo(filePath.toFile());

            // 生成访问URL
            String imageUrl = "/uploads/images/" + filename;

            log.info("用户 {} 上传图片成功: {}", userId, imageUrl);
            return Result.success(imageUrl);

        } catch (IOException e) {
            log.error("图片上传失败", e);
            return Result.error("图片上传失败: " + e.getMessage());
        }
    }

    /**
     * 从请求中获取用户ID（简化实现）
     * 实际项目中应该从JWT token中解析
     */
    private Long getUserIdFromRequest(HttpServletRequest request) {
        // 尝试从Header获取用户ID（用于测试）
        String userIdHeader = request.getHeader("X-User-Id");
        if (userIdHeader != null && !userIdHeader.isEmpty()) {
            try {
                return Long.parseLong(userIdHeader);
            } catch (NumberFormatException e) {
                log.warn("Invalid user ID in header: {}", userIdHeader);
            }
        }
        
        // 尝试从Session获取
        Object userId = request.getSession().getAttribute("userId");
        if (userId != null) {
            return (Long) userId;
        }
        
        // 默认返回null，表示未登录
        return null;
    }

    /**
     * 删除旧头像
     */
    private void deleteOldAvatar(Long userId) {
        try {
            User user = userService.getById(userId);
            if (user != null && user.getAvatar() != null) {
                String oldAvatar = user.getAvatar();
                // 只删除非默认头像
                if (!oldAvatar.contains("default") && !oldAvatar.isEmpty()) {
                    String oldFileName = oldAvatar.substring(oldAvatar.lastIndexOf("/") + 1);
                    Path oldFilePath = Paths.get(uploadPath, "avatars", oldFileName);
                    Files.deleteIfExists(oldFilePath);
                    log.info("删除旧头像: {}", oldFilePath);
                }
            }
        } catch (Exception e) {
            log.warn("删除旧头像失败: {}", e.getMessage());
        }
    }

    /**
     * 检查是否为允许的图片类型
     */
    private boolean isAllowedImageType(String contentType) {
        if (contentType == null) {
            return false;
        }
        return Arrays.asList(ALLOWED_IMAGE_TYPES).contains(contentType.toLowerCase());
    }

    /**
     * 检查是否为允许的文件扩展名
     */
    private boolean isAllowedExtension(String filename) {
        if (filename == null) {
            return false;
        }
        String extension = getFileExtension(filename).toLowerCase();
        return Arrays.asList(ALLOWED_EXTENSIONS).contains(extension);
    }

    /**
     * 获取文件扩展名
     */
    private String getFileExtension(String filename) {
        if (filename == null || filename.lastIndexOf(".") == -1) {
            return ".jpg";
        }
        return filename.substring(filename.lastIndexOf("."));
    }
}
