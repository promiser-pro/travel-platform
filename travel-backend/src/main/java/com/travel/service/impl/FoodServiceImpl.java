package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Food;
import com.travel.mapper.FoodMapper;
import com.travel.service.FoodService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FoodServiceImpl implements FoodService {

    @Autowired
    private FoodMapper foodMapper;

    @Override
    public List<Food> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size) {
        LambdaQueryWrapper<Food> queryWrapper = new LambdaQueryWrapper<>();
        
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq(Food::getRegion, region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq(Food::getType, type);
        }
        if (minPrice != null) {
            queryWrapper.ge(Food::getPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Food::getPrice, BigDecimal.valueOf(maxPrice));
        }
        
        if (sort != null) {
            switch (sort) {
                case "price_asc":
                    queryWrapper.orderByAsc(Food::getPrice);
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc(Food::getPrice);
                    break;
                case "rating":
                    queryWrapper.orderByDesc(Food::getRating);
                    break;
                case "view":
                    queryWrapper.orderByDesc(Food::getViewCount);
                    break;
                default:
                    queryWrapper.orderByDesc(Food::getCreatedAt);
            }
        } else {
            queryWrapper.orderByDesc(Food::getCreatedAt);
        }
        
        IPage<Food> foodPage = new Page<>(page, size);
        foodMapper.selectPage(foodPage, queryWrapper);
        return foodPage.getRecords();
    }

    @Override
    public Food getById(Long id) {
        return foodMapper.selectById(id);
    }

    @Override
    public boolean save(Food food) {
        return foodMapper.insert(food) > 0;
    }

    @Override
    public boolean updateById(Food food) {
        return foodMapper.updateById(food) > 0;
    }

    @Override
    public boolean removeById(Long id) {
        return foodMapper.deleteById(id) > 0;
    }

    @Override
    public void incrementViewCount(Long id) {
        Food food = foodMapper.selectById(id);
        if (food != null) {
            food.setViewCount(food.getViewCount() != null ? food.getViewCount() + 1 : 1);
            foodMapper.updateById(food);
        }
    }

    @Override
    public List<Food> getRecommendedByViewCount(Integer limit) {
        LambdaQueryWrapper<Food> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.orderByDesc(Food::getViewCount).last("LIMIT " + limit);
        return foodMapper.selectList(queryWrapper);
    }

    @Override
    public List<Food> search(String keyword, Integer page, Integer size) {
        LambdaQueryWrapper<Food> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(Food::getName, keyword).or().like(Food::getDescription, keyword);
        
        IPage<Food> foodPage = new Page<>(page, size);
        foodMapper.selectPage(foodPage, queryWrapper);
        return foodPage.getRecords();
    }

    @Override
    public long countByCondition(String region, String type, Double minPrice, Double maxPrice) {
        LambdaQueryWrapper<Food> queryWrapper = new LambdaQueryWrapper<>();
        
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq(Food::getRegion, region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq(Food::getType, type);
        }
        if (minPrice != null) {
            queryWrapper.ge(Food::getPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Food::getPrice, BigDecimal.valueOf(maxPrice));
        }
        
        return foodMapper.selectCount(queryWrapper);
    }
}