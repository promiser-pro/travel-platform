package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Dish;
import com.travel.mapper.DishMapper;
import com.travel.service.DishService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DishServiceImpl implements DishService {

    @Autowired
    private DishMapper dishMapper;

    @Override
    public List<Dish> findByCondition(String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size) {
        LambdaQueryWrapper<Dish> queryWrapper = new LambdaQueryWrapper<>();
        
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq(Dish::getType, type);
        }
        if (minPrice != null) {
            queryWrapper.ge(Dish::getPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Dish::getPrice, BigDecimal.valueOf(maxPrice));
        }
        
        if (sort != null) {
            switch (sort) {
                case "price_asc":
                    queryWrapper.orderByAsc(Dish::getPrice);
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc(Dish::getPrice);
                    break;
                default:
                    queryWrapper.orderByDesc(Dish::getCreatedAt);
            }
        } else {
            queryWrapper.orderByDesc(Dish::getCreatedAt);
        }
        
        IPage<Dish> dishPage = new Page<>(page, size);
        dishMapper.selectPage(dishPage, queryWrapper);
        return dishPage.getRecords();
    }

    @Override
    public Dish getById(Long id) {
        return dishMapper.selectById(id);
    }

    @Override
    public boolean save(Dish dish) {
        return dishMapper.insert(dish) > 0;
    }

    @Override
    public boolean updateById(Dish dish) {
        return dishMapper.updateById(dish) > 0;
    }

    @Override
    public boolean removeById(Long id) {
        return dishMapper.deleteById(id) > 0;
    }

    @Override
    public List<Dish> getByRestaurantId(Long restaurantId) {
        LambdaQueryWrapper<Dish> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Dish::getRestaurantId, restaurantId);
        queryWrapper.eq(Dish::getStatus, 1);
        return dishMapper.selectList(queryWrapper);
    }

    @Override
    public List<Dish> getRecommendedByRestaurantId(Long restaurantId, Integer limit) {
        LambdaQueryWrapper<Dish> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Dish::getRestaurantId, restaurantId);
        queryWrapper.eq(Dish::getStatus, 1);
        queryWrapper.orderByDesc(Dish::getCreatedAt).last("LIMIT " + limit);
        return dishMapper.selectList(queryWrapper);
    }
}