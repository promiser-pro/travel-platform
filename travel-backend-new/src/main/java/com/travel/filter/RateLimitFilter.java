package com.travel.filter;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * 访问频率限制过滤器
 * 限制API接口的访问频率，防止DoS攻击
 */
@Component
public class RateLimitFilter implements Filter {

    // 存储每个IP的访问次数
    private final Map<String, Integer> ipRequestCount = new ConcurrentHashMap<>();
    // 存储每个用户的访问次数
    private final Map<String, Integer> userRequestCount = new ConcurrentHashMap<>();
    
    // 时间窗口大小（毫秒）
    private static final long TIME_WINDOW = 60000; // 1分钟
    // 每个IP的最大请求次数
    private static final int MAX_REQUESTS_PER_IP = 100;
    // 每个用户的最大请求次数
    private static final int MAX_REQUESTS_PER_USER = 200;

    public RateLimitFilter() {
        // 定期清理过期的访问记录
        ScheduledExecutorService executorService = Executors.newSingleThreadScheduledExecutor();
        executorService.scheduleAtFixedRate(() -> {
            ipRequestCount.clear();
            userRequestCount.clear();
        }, TIME_WINDOW, TIME_WINDOW, TimeUnit.MILLISECONDS);
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        // 获取请求路径
        String requestPath = httpRequest.getRequestURI();
        
        // 跳过登录、注册、端口信息、健康检查、数据同步接口和推荐API的限流
        if (requestPath.contains("/api/auth/login") || requestPath.contains("/api/auth/register") || 
            requestPath.contains("/api/port/info") || requestPath.contains("/api/port/health") ||
            requestPath.contains("/api/sync") || requestPath.contains("/api/scenic-spot/recommended") ||
            requestPath.contains("/api/hotel/recommended") || requestPath.contains("/api/food/recommended")) {
            chain.doFilter(request, response);
            return;
        }
        
        // 获取客户端IP地址
        String clientIp = httpRequest.getRemoteAddr();
        
        // 检查IP访问频率
        if (isRateLimited(ipRequestCount, clientIp, MAX_REQUESTS_PER_IP)) {
            httpResponse.setStatus(429);
            httpResponse.setContentType("application/json; charset=utf-8");
            httpResponse.getWriter().write("{\"success\": false, \"message\": \"请求过于频繁，请稍后重试\"}");
            return;
        }
        
        // 获取用户ID（如果已登录）
        String userId = (String) httpRequest.getAttribute("userId");
        if (userId != null) {
            // 检查用户访问频率
            if (isRateLimited(userRequestCount, userId, MAX_REQUESTS_PER_USER)) {
                httpResponse.setStatus(429);
                httpResponse.setContentType("application/json; charset=utf-8");
                httpResponse.getWriter().write("{\"success\": false, \"message\": \"请求过于频繁，请稍后重试\"}");
                return;
            }
        }
        
        chain.doFilter(request, response);
    }

    /**
     * 检查是否超过访问频率限制
     * @param requestCountMap 访问次数映射
     * @param key 键（IP或用户ID）
     * @param maxRequests 最大请求次数
     * @return 是否超过限制
     */
    private boolean isRateLimited(Map<String, Integer> requestCountMap, String key, int maxRequests) {
        int count = requestCountMap.getOrDefault(key, 0) + 1;
        requestCountMap.put(key, count);
        return count > maxRequests;
    }
}
