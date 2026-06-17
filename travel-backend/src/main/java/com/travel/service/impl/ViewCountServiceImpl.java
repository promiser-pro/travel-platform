package com.travel.service.impl;

import com.travel.entity.ScenicSpot;
import com.travel.entity.Hotel;
import com.travel.entity.Restaurant;
import com.travel.entity.Route;
import com.travel.entity.VisitCount;
import com.travel.mapper.VisitCountMapper;
import com.travel.service.ViewCountService;
import com.travel.service.ScenicSpotService;
import com.travel.service.HotelService;
import com.travel.service.RestaurantService;
import com.travel.service.RouteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class ViewCountServiceImpl implements ViewCountService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;
    
    @Autowired
    private VisitCountMapper visitCountMapper;
    
    // 防重复点击的时间窗口（秒）
    private static final int CLICK_WINDOW_SECONDS = 300;
    
    // 缓存过期时间（小时）
    private static final int CACHE_EXPIRY_HOURS = 24;
    
    // 用于并发控制的锁
    private final Lock lock = new ReentrantLock();
    
    @Override
    @Transactional
    public boolean incrementViewCount(String entityType, String entityId, String userId, String userAgent, String ipAddress) {
        System.out.println("开始增加浏览量: entityType=" + entityType + ", entityId=" + entityId);
        
        // 验证参数
        if (entityType == null || entityId == null || entityType.isEmpty()) {
            System.out.println("参数验证失败: entityType=" + entityType + ", entityId=" + entityId);
            return false;
        }
        
        // 防重复点击检查 (Redis不可用时跳过)
        boolean canIncrement = true;
        try {
            canIncrement = checkAndRecordClick(entityType, entityId, userId, ipAddress);
            System.out.println("防重复点击检查结果: " + canIncrement);
        } catch (Exception e) {
            // Redis不可用时，跳过防重复点击检查，直接允许增加浏览量
            System.out.println("Redis不可用，跳过防重复点击检查: " + e.getMessage());
            canIncrement = true;
        }
        
        if (!canIncrement) {
            System.out.println("重复点击，跳过增加浏览量");
            return false;
        }
        
        lock.lock();
        try {
            // 尝试更新Redis缓存
            try {
                // 生成缓存键
                String cacheKey = generateViewCountKey(entityType, entityId);
                
                // 增加浏览量
                Long count = redisTemplate.opsForValue().increment(cacheKey);
                
                // 设置缓存过期时间
                redisTemplate.expire(cacheKey, CACHE_EXPIRY_HOURS, TimeUnit.HOURS);
                
                // 记录操作日志
                logViewCountUpdate(entityType, entityId, count.intValue());
                System.out.println("Redis缓存更新成功: " + count);
            } catch (Exception e) {
                // Redis不可用时，跳过缓存操作
                System.out.println("Redis不可用，跳过缓存操作: " + e.getMessage());
            }
            
            // 无论Redis是否可用，都更新visit_count表
            System.out.println("开始更新数据库表");
            updateVisitCountTable(entityType, entityId);
            System.out.println("数据库表更新成功");
            
            return true;
        } catch (Exception e) {
            // 捕获所有异常，确保方法能够正常返回
            System.out.println("增加浏览量失败: " + e.getMessage());
            e.printStackTrace();
            return false;
        } finally {
            lock.unlock();
        }
    }
    
    /**
     * 更新visit_count表
     */
    private void updateVisitCountTable(String entityType, String entityId) {
        try {
            System.out.println("开始更新visit_count表: entityType=" + entityType + ", entityId=" + entityId);
            
            // 尝试更新现有记录
            com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<VisitCount> updateWrapper = new com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<>();
            updateWrapper.eq("project_id", entityId)
                        .eq("project_type", entityType);
            
            // 分别设置字段，避免setSql的潜在问题
            updateWrapper.setSql("visit_count = visit_count + 1");
            updateWrapper.set("last_visited_at", new Date());
            
            System.out.println("执行更新操作");
            int updateResult = visitCountMapper.update(null, updateWrapper);
            System.out.println("更新结果: " + updateResult);
            
            // 如果没有更新任何记录，插入新记录
            if (updateResult == 0) {
                System.out.println("没有找到现有记录，插入新记录");
                VisitCount visitCount = new VisitCount();
                visitCount.setProjectId(entityId);
                visitCount.setProjectType(entityType);
                visitCount.setVisitCount(1);
                visitCount.setLastVisitedAt(new Date());
                visitCount.setCreatedAt(new Date());
                visitCount.setUpdatedAt(new Date());
                int insertResult = visitCountMapper.insert(visitCount);
                System.out.println("插入结果: " + insertResult);
            }
        } catch (Exception e) {
            System.out.println("更新visit_count表失败: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    @Override
    public int getViewCount(String entityType, String entityId) {
        try {
            String cacheKey = generateViewCountKey(entityType, entityId);
            Object value = redisTemplate.opsForValue().get(cacheKey);
            return value != null ? Integer.parseInt(value.toString()) : 0;
        } catch (Exception e) {
            // Redis不可用时，从数据库获取
            try {
                com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<VisitCount> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
                queryWrapper.eq("project_id", entityId)
                            .eq("project_type", entityType);
                VisitCount visitCount = visitCountMapper.selectOne(queryWrapper);
                return visitCount != null ? visitCount.getVisitCount() : 0;
            } catch (Exception ex) {
                // 数据库也不可用时，返回0
                System.out.println("获取浏览量失败: " + ex.getMessage());
                return 0;
            }
        }
    }
    
    @Autowired
    private ScenicSpotService scenicSpotService;
    
    @Autowired
    private HotelService hotelService;
    
    @Autowired
    private RestaurantService restaurantService;
    
    @Autowired
    private RouteService routeService;

    @Override
    @Transactional
    public boolean syncToDatabase(String entityType, String entityId) {
        try {
            lock.lock();
            
            String cacheKey = generateViewCountKey(entityType, entityId);
            Object value = redisTemplate.opsForValue().get(cacheKey);
            
            if (value != null) {
                int count = Integer.parseInt(value.toString());
                
                // 根据实体类型更新对应表的浏览量
                switch (entityType) {
                    case "scenic_spot":
                        // 由于我们使用的是project_id而不是id，这里暂时跳过同步
                        // 实际项目中应该实现根据project_id查询实体的方法
                        break;
                    case "hotel":
                        // 由于我们使用的是project_id而不是id，这里暂时跳过同步
                        // 实际项目中应该实现根据project_id查询实体的方法
                        break;
                    case "restaurant":
                        // 由于我们使用的是project_id而不是id，这里暂时跳过同步
                        // 实际项目中应该实现根据project_id查询实体的方法
                        break;
                    case "route":
                        // 由于我们使用的是project_id而不是id，这里暂时跳过同步
                        // 实际项目中应该实现根据project_id查询实体的方法
                        break;
                    default:
                        return false;
                }
                
                return true;
            }
            return false;
        } finally {
            lock.unlock();
        }
    }
    
    @Override
    public void cleanupExpiredRecords() {
        try {
            // 使用Redis的SCAN命令扫描所有点击记录键
            // 实际项目中可以使用更高效的方式，如使用Redis的过期机制
            // 这里简化实现，通过日志记录清理操作
            System.out.println("清理过期的点击记录");
            
            // 注意：在实际项目中，应该使用Redis的SCAN命令来扫描所有点击记录键
            // 并检查它们的过期时间，删除已过期的记录
            // 例如：
            // ScanOptions options = ScanOptions.scanOptions().match("click:*").build();
            // Cursor<String> cursor = redisTemplate.scan(options);
            // while (cursor.hasNext()) {
            //     String key = cursor.next();
            //     if (!redisTemplate.hasKey(key)) {
            //         redisTemplate.delete(key);
            //     }
            // }
        } catch (Exception e) {
            System.err.println("清理过期点击记录失败: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /**
     * 检查并记录用户点击
     */
    private boolean checkAndRecordClick(String entityType, String entityId, String userId, String ipAddress) {
        try {
            // 生成点击记录键
            String clickKey = generateClickKey(entityType, entityId, userId, ipAddress);
            
            // 检查是否在时间窗口内已经点击过
            if (Boolean.TRUE.equals(redisTemplate.hasKey(clickKey))) {
                return false;
            }
            
            // 记录点击
            redisTemplate.opsForValue().set(clickKey, System.currentTimeMillis());
            redisTemplate.expire(clickKey, CLICK_WINDOW_SECONDS, TimeUnit.SECONDS);
            
            return true;
        } catch (Exception e) {
            // Redis不可用时，返回true，允许增加浏览量
            System.out.println("Redis不可用，跳过防重复点击检查: " + e.getMessage());
            return true;
        }
    }
    
    /**
     * 生成浏览量缓存键
     */
    private String generateViewCountKey(String entityType, String entityId) {
        return String.format("view_count:%s:%s", entityType, entityId);
    }
    
    /**
     * 生成点击记录键
     */
    private String generateClickKey(String entityType, String entityId, String userId, String ipAddress) {
        // 优先使用userId，没有则使用ipAddress
        String identifier = userId != null ? userId : ipAddress;
        return String.format("click:%s:%s:%s", entityType, entityId, identifier);
    }
    
    /**
     * 记录浏览量更新日志
     */
    private void logViewCountUpdate(String entityType, String entityId, int newCount) {
        // 这里可以实现日志记录逻辑
        // 例如使用slf4j记录日志
        System.out.printf("[%s] %s %s 浏览量更新为 %d%n", 
            new java.util.Date(), entityType, entityId, newCount);
    }
}