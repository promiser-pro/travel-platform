package com.travel.service.impl;

import com.travel.entity.User;
import com.travel.service.FileUploadService;
import com.travel.service.UserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class FileUploadServiceImpl implements FileUploadService {

    @Value("${upload.path:uploads}")
    private String uploadBasePath;
    
    @Value("${upload.avatar.max-size:10485760}")
    private long maxAvatarSize;
    
    @Value("${upload.avatar.max-width:800}")
    private int maxAvatarWidth;
    
    @Value("${upload.avatar.max-height:800}")
    private int maxAvatarHeight;
    
    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
        "image/jpeg", "image/png", "image/webp", "image/gif"
    );
    
    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(
        ".jpg", ".jpeg", ".png", ".webp", ".gif"
    );

    private final UserService userService;

    public FileUploadServiceImpl(UserService userService) {
        this.userService = userService;
    }

    @Override
    public Map<String, Object> uploadAvatar(MultipartFile file, Long userId) {
        Map<String, Object> result = new HashMap<>();
        String requestId = UUID.randomUUID().toString().substring(0, 8);
        
        logInfo(requestId, "开始处理头像上传, userId=" + userId + ", fileName=" + file.getOriginalFilename());
        
        try {
            String validationError = validateFile(file);
            if (validationError != null) {
                result.put("success", false);
                result.put("message", validationError);
                return result;
            }
            
            Path uploadDir = createUploadDirectory();
            if (uploadDir == null) {
                result.put("success", false);
                result.put("message", "创建上传目录失败");
                return result;
            }
            
            String extension = getFileExtension(file.getOriginalFilename(), file.getContentType());
            String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
            String filename = generateFilename(userId, extension);
            
            Path dateDir = uploadDir.resolve(datePath);
            if (!Files.exists(dateDir)) {
                Files.createDirectories(dateDir);
            }
            
            Path targetPath = dateDir.resolve(filename);
            
            BufferedImage originalImage = ImageIO.read(file.getInputStream());
            if (originalImage == null) {
                result.put("success", false);
                result.put("message", "无法读取图片文件，请确保图片格式正确");
                return result;
            }
            
            BufferedImage processedImage = processImage(originalImage);
            String outputFormat = getOutputFormat(extension);
            
            boolean saved = ImageIO.write(processedImage, outputFormat, targetPath.toFile());
            if (!saved) {
                Files.copy(file.getInputStream(), targetPath);
            }
            
            String avatarUrl = "/uploads/avatars/" + datePath + "/" + filename;
            
            if (userId != null) {
                updateUserAvatar(userId, avatarUrl);
            }
            
            result.put("success", true);
            result.put("message", "上传成功");
            Map<String, Object> data = new HashMap<>();
            data.put("avatarUrl", avatarUrl);
            data.put("filename", filename);
            data.put("size", Files.size(targetPath));
            result.put("data", data);
            
            logInfo(requestId, "上传成功: " + avatarUrl);
            
        } catch (IOException e) {
            logError(requestId, "IO异常: " + e.getMessage());
            result.put("success", false);
            result.put("message", "文件读写失败: " + e.getMessage());
        } catch (Exception e) {
            logError(requestId, "未知异常: " + e.getMessage());
            result.put("success", false);
            result.put("message", "上传失败: " + e.getMessage());
        }
        
        return result;
    }

    @Override
    public boolean isValidImageType(String contentType) {
        return contentType != null && ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase());
    }

    @Override
    public boolean isValidFileSize(long size, long maxSize) {
        return size > 0 && size <= maxSize;
    }
    
    private String validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return "请选择要上传的文件";
        }
        
        String contentType = file.getContentType();
        if (!isValidImageType(contentType)) {
            return "不支持的图片格式，仅支持 JPG、PNG、WEBP、GIF";
        }
        
        if (!isValidFileSize(file.getSize(), maxAvatarSize)) {
            return "文件大小超过限制（最大 " + (maxAvatarSize / 1024 / 1024) + "MB）";
        }
        
        String filename = file.getOriginalFilename();
        if (filename != null && !filename.isEmpty()) {
            String extension = getFileExtension(filename, contentType);
            if (!ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
                return "不支持的文件扩展名";
            }
        }
        
        return null;
    }
    
    private Path createUploadDirectory() {
        try {
            Path uploadDir = Paths.get(uploadBasePath, "avatars").toAbsolutePath();
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
            return uploadDir;
        } catch (IOException e) {
            System.err.println("[头像上传] 创建目录失败: " + e.getMessage());
            return null;
        }
    }
    
    private String getFileExtension(String filename, String contentType) {
        if (filename != null && filename.contains(".")) {
            String ext = filename.substring(filename.lastIndexOf(".")).toLowerCase();
            if (ALLOWED_EXTENSIONS.contains(ext)) {
                return ext;
            }
        }
        
        if (contentType != null) {
            if (contentType.contains("png")) return ".png";
            if (contentType.contains("gif")) return ".gif";
            if (contentType.contains("webp")) return ".webp";
        }
        
        return ".jpg";
    }
    
    private String generateFilename(Long userId, String extension) {
        String prefix = userId != null ? userId + "_" : "";
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = UUID.randomUUID().toString().substring(0, 8);
        return prefix + timestamp + "_" + random + extension;
    }
    
    private BufferedImage processImage(BufferedImage originalImage) {
        int width = originalImage.getWidth();
        int height = originalImage.getHeight();
        
        if (width <= maxAvatarWidth && height <= maxAvatarHeight) {
            return originalImage;
        }
        
        double scale = Math.min(
            (double) maxAvatarWidth / width,
            (double) maxAvatarHeight / height
        );
        
        int newWidth = (int) (width * scale);
        int newHeight = (int) (height * scale);
        
        BufferedImage resizedImage = new BufferedImage(newWidth, newHeight, BufferedImage.TYPE_INT_RGB);
        Graphics2D g2d = resizedImage.createGraphics();
        
        g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        
        g2d.drawImage(originalImage, 0, 0, newWidth, newHeight, null);
        g2d.dispose();
        
        return resizedImage;
    }
    
    private String getOutputFormat(String extension) {
        String ext = extension.toLowerCase();
        if (ext.equals(".png")) return "png";
        if (ext.equals(".gif")) return "gif";
        return "jpeg";
    }
    
    private void updateUserAvatar(Long userId, String avatarUrl) {
        try {
            User user = userService.getById(userId);
            if (user != null) {
                user.setAvatar(avatarUrl);
                userService.updateUser(user);
                System.out.println("[头像上传] 已更新用户头像: userId=" + userId);
            }
        } catch (Exception e) {
            System.err.println("[头像上传] 更新用户头像失败: " + e.getMessage());
        }
    }
    
    private void logInfo(String requestId, String message) {
        System.out.println("[头像上传-" + requestId + "] " + message);
    }
    
    private void logError(String requestId, String message) {
        System.err.println("[头像上传-" + requestId + "] " + message);
    }
}
