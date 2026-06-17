package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Hotel;
import com.travel.mapper.HotelMapper;
import com.travel.service.HotelService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HotelServiceImpl extends ServiceImpl<HotelMapper, Hotel> implements HotelService {

    @Override
    public List<Hotel> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Hotel> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        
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
                case "reviewCount":
                    queryWrapper.orderByDesc("review_count");
                    break;
                case "price_asc":
                    queryWrapper.orderByAsc("min_price");
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc("max_price");
                    break;
                default:
                    // 默认按照评分排序
                    queryWrapper.orderByDesc("rating");
            }
        } else {
            // 默认按照评分排序
            queryWrapper.orderByDesc("rating");
        }
        
        // 分页查询
        return baseMapper.selectPage(
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public long countByCondition(String keyword, String region, String type) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Hotel> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        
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
    public List<Hotel> search(String keyword, Integer page, Integer size) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Hotel> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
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
    public List<Hotel> getRecommendedByRating(Integer limit) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Hotel> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        // 优先按照评分排序，其次按照评价数量排序
        queryWrapper.orderByDesc("rating").orderByDesc("review_count").last("LIMIT " + limit);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public void incrementReviewCount(Long id) {
        com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<Hotel> updateWrapper = new com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<>();
        updateWrapper.eq("id", id).setSql("review_count = review_count + 1");
        baseMapper.update(null, updateWrapper);
    }
}