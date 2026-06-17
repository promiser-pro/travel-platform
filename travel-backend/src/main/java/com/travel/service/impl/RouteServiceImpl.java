package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Route;
import com.travel.mapper.RouteMapper;
import com.travel.service.RouteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RouteServiceImpl implements RouteService {

    @Autowired
    private RouteMapper routeMapper;
    
    @Autowired
    private com.travel.service.ViewCountService viewCountService;

    @Override
    public List<Route> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size) {
        LambdaQueryWrapper<Route> queryWrapper = new LambdaQueryWrapper<>();
        
        if (minPrice != null) {
            queryWrapper.ge(Route::getPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Route::getPrice, BigDecimal.valueOf(maxPrice));
        }
        
        if (sort != null) {
            switch (sort) {
                case "price_asc":
                    queryWrapper.orderByAsc(Route::getPrice);
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc(Route::getPrice);
                    break;
                case "rating":
                    queryWrapper.orderByDesc(Route::getRating);
                    break;
                case "view":
                    queryWrapper.orderByDesc(Route::getViewCount);
                    break;
                default:
                    queryWrapper.orderByDesc(Route::getCreatedAt);
            }
        } else {
            queryWrapper.orderByDesc(Route::getCreatedAt);
        }
        
        IPage<Route> routePage = new Page<>(page, size);
        routeMapper.selectPage(routePage, queryWrapper);
        return routePage.getRecords();
    }

    @Override
    public Route getById(Long id) {
        return routeMapper.selectById(id);
    }

    @Override
    public boolean save(Route route) {
        return routeMapper.insert(route) > 0;
    }

    @Override
    public boolean updateById(Route route) {
        return routeMapper.updateById(route) > 0;
    }

    @Override
    public boolean removeById(Long id) {
        return routeMapper.deleteById(id) > 0;
    }

    @Override
    public void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress) {
        // 使用ViewCountService处理浏览量增加
        viewCountService.incrementViewCount("route", projectId, userId, userAgent, ipAddress);
        
        // 同时更新数据库中的浏览量
        com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<Route> updateWrapper = new com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<>();
        updateWrapper.eq("project_id", projectId).setSql("view_count = view_count + 1");
        routeMapper.update(null, updateWrapper);
    }

    @Override
    public List<Route> getRecommendedByViewCount(Integer limit) {
        LambdaQueryWrapper<Route> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.orderByDesc(Route::getViewCount).last("LIMIT " + limit);
        return routeMapper.selectList(queryWrapper);
    }

    @Override
    public List<Route> search(String keyword, Integer page, Integer size) {
        LambdaQueryWrapper<Route> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(Route::getName, keyword).or().like(Route::getDescription, keyword);
        
        IPage<Route> routePage = new Page<>(page, size);
        routeMapper.selectPage(routePage, queryWrapper);
        return routePage.getRecords();
    }
}