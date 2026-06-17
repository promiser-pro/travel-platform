package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.service.ScenicSpotService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Date;
import java.util.Collections;

@Service
public class ScenicSpotServiceImpl extends ServiceImpl<ScenicSpotMapper, ScenicSpot> implements ScenicSpotService {

    private static final Logger log = LoggerFactory.getLogger(ScenicSpotServiceImpl.class);

    @Override
    public List<ScenicSpot> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size) {
        QueryWrapper<ScenicSpot> queryWrapper = new QueryWrapper<>();
        
        // 关键词搜索
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("description", keyword);
        }
        
        // 地区筛选
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq("region", region);
        }
        
        // 类型筛选
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq("type", type);
        }
        
        // 排序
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
                    // 默认按照浏览次数排序
                    queryWrapper.orderByDesc("view_count");
            }
        } else {
            // 默认按照浏览次数排序
            queryWrapper.orderByDesc("view_count");
        }
        
        // 分页查询
        return baseMapper.selectPage(
                new Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public long countByCondition(String keyword, String region, String type) {
        QueryWrapper<ScenicSpot> queryWrapper = new QueryWrapper<>();
        
        // 关键词搜索
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("description", keyword);
        }
        
        // 地区筛选
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq("region", region);
        }
        
        // 类型筛选
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq("type", type);
        }
        
        return baseMapper.selectCount(queryWrapper);
    }

    @Override
    public List<ScenicSpot> search(String keyword, Integer page, Integer size) {
        QueryWrapper<ScenicSpot> queryWrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("description", keyword);
        }
        // 分页查询
        return baseMapper.selectPage(
                new Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public List<ScenicSpot> getRecommendedByViewCount(Integer limit) {
        QueryWrapper<ScenicSpot> queryWrapper = new QueryWrapper<>();
        // 优先按照浏览次数排序，其次按照评分排序
        queryWrapper.orderByDesc("view_count").orderByDesc("rating");
        // 使用Page对象来限制查询结果数量，更安全且符合MyBatis-Plus规范
        return baseMapper.selectPage(
                new Page<>(1, limit),
                queryWrapper
        ).getRecords();
    }

    @Override
    public void incrementViewCount(Long id) {
        UpdateWrapper<ScenicSpot> updateWrapper = new UpdateWrapper<>();
        updateWrapper.eq("id", id).setSql("view_count = view_count + 1");
        baseMapper.update(null, updateWrapper);
    }

    @Override
    public List<ScenicSpot> getUpdatedScenicSpots(Long lastSync) {
        try {
            QueryWrapper<ScenicSpot> queryWrapper = new QueryWrapper<>();
            // 只返回上次同步时间之后更新的数据
            queryWrapper.gt("updated_at", new Date(lastSync));
            // 按更新时间降序排序，确保最新的数据排在前面
            queryWrapper.orderByDesc("updated_at");
            return list(queryWrapper);
        } catch (Exception e) {
            log.error("[同步景点数据] 失败: {}", e.getMessage(), e);
            return Collections.emptyList();
        }
    }

    // 库存管理
    @Override
    public boolean checkStock(Long scenicSpotId, Integer quantity) {
        ScenicSpot scenicSpot = getById(scenicSpotId);
        if (scenicSpot == null) {
            return false;
        }
        return scenicSpot.getStock() >= quantity;
    }

    @Override
    public boolean reduceStock(Long scenicSpotId, Integer quantity) {
        ScenicSpot scenicSpot = getById(scenicSpotId);
        if (scenicSpot == null || scenicSpot.getStock() < quantity) {
            return false;
        }
        scenicSpot.setStock(scenicSpot.getStock() - quantity);
        return updateById(scenicSpot);
    }

    @Override
    public boolean increaseStock(Long scenicSpotId, Integer quantity) {
        ScenicSpot scenicSpot = getById(scenicSpotId);
        if (scenicSpot == null) {
            return false;
        }
        scenicSpot.setStock(scenicSpot.getStock() + quantity);
        return updateById(scenicSpot);
    }
}