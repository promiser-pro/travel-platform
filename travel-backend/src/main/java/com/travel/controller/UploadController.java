package com.travel.controller;

import com.travel.service.FileUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
public class UploadController {

    @Autowired
    private FileUploadService fileUploadService;

    @GetMapping("/avatar/test")
    public Map<String, Object> testUpload() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "头像上传接口正常");
        result.put("timestamp", System.currentTimeMillis());
        return result;
    }

    @PostMapping("/avatar")
    public ResponseEntity<Map<String, Object>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestParam(value = "userId", required = false) Long userIdParam) {
        
        Long effectiveUserId = userId != null ? userId : userIdParam;
        
        Map<String, Object> result = fileUploadService.uploadAvatar(file, effectiveUserId);
        
        boolean success = Boolean.TRUE.equals(result.get("success"));
        if (success) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @PostMapping("/avatar/validate")
    public Map<String, Object> validateFile(
            @RequestParam("file") MultipartFile file) {
        
        Map<String, Object> result = new HashMap<>();
        
        String contentType = file.getContentType();
        boolean validType = fileUploadService.isValidImageType(contentType);
        boolean validSize = fileUploadService.isValidFileSize(file.getSize(), 10 * 1024 * 1024);
        
        result.put("validType", validType);
        result.put("validSize", validSize);
        result.put("contentType", contentType);
        result.put("size", file.getSize());
        result.put("sizeFormatted", formatFileSize(file.getSize()));
        
        if (!validType) {
            result.put("message", "不支持的图片格式");
        } else if (!validSize) {
            result.put("message", "文件大小超过限制");
        } else {
            result.put("message", "文件验证通过");
        }
        
        return result;
    }
    
    private String formatFileSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        return String.format("%.1f MB", bytes / (1024.0 * 1024));
    }
}
