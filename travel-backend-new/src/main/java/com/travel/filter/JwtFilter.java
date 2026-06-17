package com.travel.filter;

import com.travel.utils.JwtUtils;
import org.springframework.stereotype.Component;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
public class JwtFilter implements Filter {

    public JwtFilter() {
        System.out.println("[JwtFilter] JwtFilter initialized");
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        String path = httpRequest.getRequestURI();
        System.out.println("[JwtFilter] doFilter called");
        System.out.println("[JwtFilter] Request Path: " + path);
        
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register") || 
            path.startsWith("/api/attractions") || path.startsWith("/api/products") ||
            path.startsWith("/api/restaurant") ||
            path.startsWith("/api/hotel") || path.startsWith("/api/food") ||
            path.startsWith("/api/user/info") ||
            path.startsWith("/uploads/") || path.startsWith("/api/port/")) {
            chain.doFilter(request, response);
            return;
        }
        
        String authorization = httpRequest.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) {
            String token = authorization.substring(7);
            try {
                if (JwtUtils.validateToken(token)) {
                    System.out.println("[JwtFilter] Token validated successfully");
                    chain.doFilter(request, response);
                    return;
                }
            } catch (Exception e) {
                System.out.println("[JwtFilter] Token validation failed: " + e.getMessage());
            }
        }
        
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        httpResponse.setContentType("application/json");
        httpResponse.getWriter().write("{\"success\": false, \"message\": \"请先登录\"}");
    }
}
