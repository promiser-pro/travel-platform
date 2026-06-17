package com.travel.config;

import com.travel.utils.JwtUtils;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private static final List<String> PUBLIC_PATHS = Arrays.asList(
        "/api/auth",
        "/api/attractions",
        "/api/scenic-spot",
        "/api/hotels",
        "/api/products",
        "/api/restaurant",
        "/api/hotel",
        "/api/food",
        "/uploads",
        "/api/port"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        String requestURI = request.getRequestURI();
        String method = request.getMethod();
        
        logger.debug("[JWT Filter] 处理请求: {} {}", method, requestURI);
        
        if ("OPTIONS".equalsIgnoreCase(method)) {
            logger.debug("[JWT Filter] OPTIONS 请求，跳过认证");
            chain.doFilter(request, response);
            return;
        }
        
        if (isPublicPath(requestURI)) {
            logger.debug("[JWT Filter] 公开路径，跳过认证: {}", requestURI);
            chain.doFilter(request, response);
            return;
        }
        
        String token = extractToken(request);
        
        if (token == null) {
            logger.debug("[JWT Filter] 未找到 Token，请求路径: {}", requestURI);
            chain.doFilter(request, response);
            return;
        }
        
        try {
            if (JwtUtils.validateToken(token)) {
                Claims claims = JwtUtils.parseToken(token);
                String userId = claims.getSubject();
                String role = (String) claims.get("role");
                String username = claims.get("username", String.class);
                
                logger.info("[JWT Filter] Token 验证成功 - userId: {}, username: {}, role: {}", userId, username, role);
                
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userId, null, Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + role))
                );
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
                logger.debug("[JWT Filter] 认证信息已设置到 SecurityContext");
            } else {
                logger.warn("[JWT Filter] Token 验证失败");
                SecurityContextHolder.clearContext();
            }
        } catch (Exception e) {
            logger.error("[JWT Filter] Token 解析异常: {}", e.getMessage());
            SecurityContextHolder.clearContext();
        }
        
        chain.doFilter(request, response);
    }

    private boolean isPublicPath(String requestURI) {
        return PUBLIC_PATHS.stream().anyMatch(requestURI::startsWith);
    }

    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
