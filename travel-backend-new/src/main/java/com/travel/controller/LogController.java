// package com.travel.controller;
//
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RestController;
//
// import java.io.IOException;
// import java.nio.file.Files;
// import java.nio.file.Path;
// import java.nio.file.Paths;
// import java.nio.file.StandardOpenOption;
// import java.util.HashMap;
// import java.util.Map;
//
// @RestController
// @RequestMapping("/api/log")
// public class LogController {
//
//    private static final String LOG_FILE_PATH = "error.log";
//
//    @PostMapping("/error")
//    public Map<String, Object> logError(@RequestBody Map<String, Object> errorData) {
//        Map<String, Object> result = new HashMap<>();
//        try {
//            String type = (String) errorData.get("type");
//            String message = (String) errorData.get("message");
//            String timestamp = (String) errorData.get("timestamp");
//
//            String logEntry = String.format("[%s] %s: %s%n", timestamp, type, message);
//            Path logFile = Paths.get(LOG_FILE_PATH);
//
//            // 创建目录（如果不存在）
//            Files.createDirectories(logFile.getParent());
//
//            // 写入日志文件
//            Files.write(logFile, logEntry.getBytes(), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
//
//            result.put("success", true);
//            result.put("message", "日志记录成功");
//        } catch (IOException e) {
//            e.printStackTrace();
//            result.put("success", false);
//            result.put("message", "日志记录失败: " + e.getMessage());
//        }
//        return result;
//    }
// }
