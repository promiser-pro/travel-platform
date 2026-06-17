package com.travel.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class JwtUtils {

    private static final Logger log = LoggerFactory.getLogger(JwtUtils.class);

    // 从环境变量加载密钥，环境变量不存在时使用默认值
    private static String secret = System.getenv("JWT_SECRET") != null ? System.getenv("JWT_SECRET") : "travel_secret_key_2026_secure_jwt_token_key_32bytes";
    private static Long expiration = 7200000L; // 2小时
    private static Long refreshExpiration = 7 * 86400000L; // 7天
    
    // 内存存储token黑名单，生产环境建议使用Redis
    private static Map<String, Long> tokenBlacklist = new ConcurrentHashMap<>();

    // 获取签名密钥
    private static Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    public static String generateToken(Long userId, String username, String role) {
        return generateToken(userId, username, role, null, null);
    }
    
    public static String generateToken(Long userId, String username, String role, String ipAddress, String deviceId) {
        try {
            Map<String, Object> claims = new HashMap<>();
            claims.put("sub", userId.toString());
            claims.put("username", username);
            claims.put("role", role);
            claims.put("type", "access");
            if (ipAddress != null) {
                claims.put("ip", ipAddress);
            }
            if (deviceId != null) {
                claims.put("deviceId", deviceId);
            }
            
            Date now = new Date();
            Date expireDate = new Date(now.getTime() + expiration);

            return Jwts.builder()
                    .setClaims(claims)
                    .setIssuedAt(now)
                    .setExpiration(expireDate)
                    .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                    .compact();
        } catch (Exception e) {
            log.error("[生成Token] 失败, userId={}: {}", userId, e.getMessage(), e);
            return null;
        }
    }

    public static String generateRefreshToken(String username) {
        try {
            Map<String, Object> claims = new HashMap<>();
            claims.put("username", username);
            claims.put("type", "refresh");
            
            Date now = new Date();
            Date expireDate = new Date(now.getTime() + refreshExpiration);

            return Jwts.builder()
                    .setClaims(claims)
                    .setIssuedAt(now)
                    .setExpiration(expireDate)
                    .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                    .compact();
        } catch (Exception e) {
            log.error("[生成RefreshToken] 失败, username={}: {}", username, e.getMessage(), e);
            return null;
        }
    }

    public static Claims parseToken(String token) {
        try {
            // 检查token是否在黑名单中
            if (isInBlacklist(token)) {
                throw new RuntimeException("Token已被撤销");
            }
            
            return Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception e) {
            log.error("[解析Token] 失败: {}", e.getMessage());
            throw e; // 抛出异常，让过滤器捕获
        }
    }

    public static Long getUserIdFromToken(String token) {
        Claims claims = parseToken(token);
        return Long.parseLong(claims.getSubject());
    }

    public static String getUsernameFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("username", String.class);
    }

    public static String getRoleFromToken(String token) {
        Claims claims = parseToken(token);
        return claims.get("role", String.class);
    }

    public static boolean validateToken(String token) {
        try {
            if (isInBlacklist(token)) {
                return false;
            }
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static boolean validateRefreshToken(String token) {
        try {
            if (isInBlacklist(token)) {
                return false;
            }
            Claims claims = parseToken(token);
            // 验证token类型是否为refresh
            return "refresh".equals(claims.get("type", String.class));
        } catch (Exception e) {
            return false;
        }
    }

    public static void addToBlacklist(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            // 将token加入黑名单，过期时间为token的过期时间
            tokenBlacklist.put(token, claims.getExpiration().getTime());
        } catch (Exception e) {
            log.error("[添加黑名单] 失败: {}", e.getMessage(), e);
        }
    }

    public static boolean isInBlacklist(String token) {
        // 检查token是否在黑名单中
        Long expiration = tokenBlacklist.get(token);
        if (expiration == null) {
            return false;
        }
        
        // 检查token是否过期
        long now = System.currentTimeMillis();
        if (expiration < now) {
            // token已过期，从黑名单中移除
            tokenBlacklist.remove(token);
            return false;
        }
        
        return true;
    }

    // 定期清理过期的黑名单token（可由定时任务调用）
    public static void cleanExpiredBlacklistTokens() {
        long now = System.currentTimeMillis();
        tokenBlacklist.entrySet().removeIf(entry -> entry.getValue() < now);
    }
}