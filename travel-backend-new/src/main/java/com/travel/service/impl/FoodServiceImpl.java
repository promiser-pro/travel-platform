package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Food;
import com.travel.mapper.FoodMapper;
import com.travel.service.FoodService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.ArrayList;

@Service
public class FoodServiceImpl extends ServiceImpl<FoodMapper, Food> implements FoodService {

    @Override
    public List<Food> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size) {
        QueryWrapper<Food> wrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like("name", keyword).or().like("description", keyword);
        }
        if (region != null && !region.isEmpty()) {
            wrapper.eq("region", region);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq("type", type);
        }
        if (sort != null) {
            switch (sort) {
                case "rating":
                    wrapper.orderByDesc("rating");
                    break;
                case "reviewCount":
                    wrapper.orderByDesc("review_count");
                    break;
                case "price":
                    wrapper.orderByAsc("average_price");
                    break;
                default:
                    wrapper.orderByDesc("created_at");
            }
        } else {
            wrapper.orderByDesc("created_at");
        }
        Page<Food> foodPage = new Page<>(page, size);
        Page<Food> result = baseMapper.selectPage(foodPage, wrapper);
        return result.getRecords();
    }

    @Override
    public long countByCondition(String keyword, String region, String type) {
        QueryWrapper<Food> wrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like("name", keyword).or().like("description", keyword);
        }
        if (region != null && !region.isEmpty()) {
            wrapper.eq("region", region);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq("type", type);
        }
        return baseMapper.selectCount(wrapper);
    }

    @Override
    public List<Food> getRecommendedByRating(Integer limit) {
        QueryWrapper<Food> wrapper = new QueryWrapper<>();
        wrapper.orderByDesc("rating").last("LIMIT " + limit);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<Food> search(String keyword, Integer page, Integer size) {
        QueryWrapper<Food> wrapper = new QueryWrapper<>();
        wrapper.like("name", keyword).or().like("description", keyword);
        Page<Food> foodPage = new Page<>(page, size);
        Page<Food> result = baseMapper.selectPage(foodPage, wrapper);
        return result.getRecords();
    }

    @Override
    public void incrementReviewCount(Long id) {
        Food food = baseMapper.selectById(id);
        if (food != null) {
            food.setReviewCount(food.getReviewCount() + 1);
            baseMapper.updateById(food);
        }
    }

    @Override
    public List<Food> getByScenicId(Long scenicId) {
        // 由于数据库表中没有scenic_ids字段，暂时返回空列表
        return new ArrayList<>();
    }
}