package com.travel.filter;

import com.travel.utils.JwtUtils;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Arrays;
import java.util.List;

@Component
@Order(1)
public class JwtFilter implements Filter {

    @Autowired
    private JwtUtils jwtUtils;

    private static final List<String> PUBLIC_PATHS = Arrays.asList(
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/refresh",
        "/api/products",
        "/api/attractions",
        "/api/restaurant",
        "/api/hotel",
        "/api/food",
        "/api/health",
        "/api/scenic-spot",
        "/api/scenic-spots",
        "/api/routes/public",
        "/api/recommendations",
        "/api/recommendations/hot"
    );
    
    private static final List<String> PUBLIC_PREFIXES = Arrays.asList(
        "/api/upload/avatar",
        "/api/user/avatar/upload",
        "/api/user/avatar/test",
        "/api/scenic-spot/",
        "/api/attractions/",
        "/api/products/",
        "/api/hotel/",
        "/api/restaurant/",
        "/api/food/",
        "/api/recommendations/similar/",
        "/uploads/"
    );

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        httpResponse.setCharacterEncoding("UTF-8");

        String path = httpRequest.getRequestURI();
        String method = httpRequest.getMethod();
        
        System.out.println("[JwtFilter] 处理请求: " + method + " " + path);
        
        if (PUBLIC_PATHS.contains(path)) {
            System.out.println("[JwtFilter] 公开路径，放行: " + path);
            chain.doFilter(request, response);
            return;
        }
        
        for (String prefix : PUBLIC_PREFIXES) {
            if (path.startsWith(prefix)) {
                System.out.println("[JwtFilter] 公开前缀，放行: " + path);
                chain.doFilter(request, response);
                return;
            }
        }
        
        if ("OPTIONS".equalsIgnoreCase(method)) {
            chain.doFilter(request, response);
            return;
        }

        String token = httpRequest.getHeader("Authorization");
        if (token == null || !token.startsWith("Bearer ")) {
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json; charset=UTF-8");
            PrintWriter writer = httpResponse.getWriter();
            writer.write("{\"success\": false, \"message\": \"未提供认证令牌\"}");
            writer.flush();
            return;
        }

        token = token.substring(7);

        try {
            if (jwtUtils == null) {
                System.err.println("[JwtFilter] JwtUtils 未注入!");
                httpResponse.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                httpResponse.setContentType("application/json; charset=UTF-8");
                PrintWriter writer = httpResponse.getWriter();
                writer.write("{\"success\": false, \"message\": \"服务器配置错误\"}");
                writer.flush();
                return;
            }
            
            if (jwtUtils.isTokenExpired(token)) {
                httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                httpResponse.setContentType("application/json; charset=UTF-8");
                PrintWriter writer = httpResponse.getWriter();
                writer.write("{\"success\": false, \"message\": \"认证令牌已过期\"}");
                writer.flush();
                return;
            }

            Long userId = jwtUtils.getUserIdFromToken(token);
            String username = jwtUtils.getUsernameFromToken(token);
            String role = jwtUtils.getRoleFromToken(token);

            httpRequest.setAttribute("userId", userId);
            httpRequest.setAttribute("username", username);
            httpRequest.setAttribute("role", role);

            chain.doFilter(request, response);
        } catch (Exception e) {
            System.err.println("[JwtFilter] 异常: " + e.getMessage());
            e.printStackTrace();
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json; charset=UTF-8");
            PrintWriter writer = httpResponse.getWriter();
            writer.write("{\"success\": false, \"message\": \"认证令牌无效\"}");
            writer.flush();
        }
    }
}
