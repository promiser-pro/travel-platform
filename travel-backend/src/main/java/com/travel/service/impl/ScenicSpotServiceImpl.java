package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.service.RedisService;
import com.travel.service.ScenicSpotService;
import com.travel.service.ViewCountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class ScenicSpotServiceImpl extends ServiceImpl<ScenicSpotMapper, ScenicSpot> implements ScenicSpotService {

    private static final String CACHE_PREFIX = "scenic:";
    private static final long CACHE_TTL = 30;

    @Autowired
    private ViewCountService viewCountService;

    @Autowired
    private RedisService redisService;

    public ScenicSpot getScenicById(Long id) {
        String key = CACHE_PREFIX + id;
        ScenicSpot cached = redisService.get(key, ScenicSpot.class);
        if (cached != null) {
            return cached;
        }
        ScenicSpot scenicSpot = super.getById(id);
        if (scenicSpot != null) {
            redisService.set(key, scenicSpot, CACHE_TTL, TimeUnit.MINUTES);
        }
        return scenicSpot;
    }

    @Override
    public List<ScenicSpot> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq("region", region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq("type", type);
        }
        if (minPrice != null) {
            queryWrapper.ge("price", minPrice);
        }
        if (maxPrice != null) {
            queryWrapper.le("price", maxPrice);
        }
        // 排序逻辑
        if (sort != null && !sort.isEmpty()) {
            switch (sort) {
                case "rating":
                    queryWrapper.orderByDesc("rating");
                    break;
                case "viewCount":
                    queryWrapper.orderByDesc("view_count");
                    break;
                case "price_asc":
                    queryWrapper.orderByAsc("price");
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc("price");
                    break;
                default:
                    // 默认排序
                    queryWrapper.orderByDesc("view_count").orderByDesc("rating");
            }
        } else {
            // 默认排序
            queryWrapper.orderByDesc("view_count").orderByDesc("rating");
        }
        // 分页查询
        return baseMapper.selectPage(
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public List<ScenicSpot> search(String keyword, Integer page, Integer size) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("description", keyword);
        }
        // 分页查询
        return baseMapper.selectPage(
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public List<ScenicSpot> getRecommendedByViewCount(Integer limit) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        // 优先按照浏览次数排序，其次按照评分排序
        queryWrapper.orderByDesc("view_count").orderByDesc("rating").last("LIMIT " + limit);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress) {
        // 使用ViewCountService处理浏览量增加
        viewCountService.incrementViewCount("scenic_spot", projectId, userId, userAgent, ipAddress);
        
        // 同时更新数据库中的浏览量
        com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<ScenicSpot> updateWrapper = new com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<>();
        updateWrapper.eq("project_id", projectId).setSql("view_count = view_count + 1");
        baseMapper.update(null, updateWrapper);
    }

    @Override
    public long countByCondition(String region, String type, Double minPrice, Double maxPrice) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq("region", region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq("type", type);
        }
        if (minPrice != null) {
            queryWrapper.ge("price", minPrice);
        }
        if (maxPrice != null) {
            queryWrapper.le("price", maxPrice);
        }
        return baseMapper.selectCount(queryWrapper);
    }

    @Override
    public ScenicSpot getByProjectId(String projectId) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        queryWrapper.eq("project_id", projectId);
        return baseMapper.selectOne(queryWrapper);
    }
}