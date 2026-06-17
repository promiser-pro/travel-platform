package com.travel.interceptor;

import com.travel.annotation.RateLimit;
import com.travel.utils.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtils jwtUtils;

    private final Map<String, RateLimitInfo> rateLimitMap = new ConcurrentHashMap<>();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }

        HandlerMethod handlerMethod = (HandlerMethod) handler;
        RateLimit rateLimit = handlerMethod.getMethodAnnotation(RateLimit.class);
        
        if (rateLimit == null) {
            rateLimit = handlerMethod.getBeanType().getAnnotation(RateLimit.class);
        }
        
        if (rateLimit == null) {
            return true;
        }

        String key = generateKey(request, rateLimit);
        if (key == null) {
            return true;
        }

        RateLimitInfo info = rateLimitMap.computeIfAbsent(key, k -> new RateLimitInfo());
        
        long currentTime = System.currentTimeMillis();
        long windowStart = info.windowStart;
        
        if (currentTime - windowStart > rateLimit.window() * 1000L) {
            info.count.set(0);
            info.windowStart = currentTime;
        }
        
        if (info.count.incrementAndGet() > rateLimit.value()) {
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(429);
            response.getWriter().write("{\"success\":false,\"message\":\"" + rateLimit.message() + "\"}");
            return false;
        }
        
        return true;
    }

    private String generateKey(HttpServletRequest request, RateLimit rateLimit) {
        String key = "rate_limit:";
        
        switch (rateLimit.type()) {
            case IP:
                String ip = getClientIp(request);
                key += "ip:" + ip;
                break;
            case USER:
                String token = request.getHeader("Authorization");
                if (token != null && token.startsWith("Bearer ")) {
                    try {
                        Long userId = jwtUtils.getUserIdFromToken(token.replace("Bearer ", ""));
                        key += "user:" + userId;
                    } catch (Exception e) {
                        key += "ip:" + getClientIp(request);
                    }
                } else {
                    key += "ip:" + getClientIp(request);
                }
                break;
            case GLOBAL:
                key += "global";
                break;
        }
        
        key += ":" + request.getRequestURI();
        return key;
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }

    private static class RateLimitInfo {
        AtomicInteger count = new AtomicInteger(0);
        long windowStart = System.currentTimeMillis();
    }
}
