package com.travel.service;

import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

public interface FileUploadService {
    
    Map<String, Object> uploadAvatar(MultipartFile file, Long userId);
    
    boolean isValidImageType(String contentType);
    
    boolean isValidFileSize(long size, long maxSize);
}
