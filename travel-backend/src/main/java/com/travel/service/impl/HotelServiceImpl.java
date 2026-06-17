package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Hotel;
import com.travel.mapper.HotelMapper;
import com.travel.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class HotelServiceImpl implements HotelService {

    @Autowired
    private HotelMapper hotelMapper;
    
    @Autowired
    private com.travel.service.ViewCountService viewCountService;

    @Override
    public List<Hotel> findByCondition(String region, String type, Double minPrice, Double maxPrice, String sort, Integer page, Integer size) {
        LambdaQueryWrapper<Hotel> queryWrapper = new LambdaQueryWrapper<>();
        
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq(Hotel::getRegion, region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq(Hotel::getType, type);
        }
        if (minPrice != null) {
            queryWrapper.ge(Hotel::getMinPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Hotel::getMaxPrice, BigDecimal.valueOf(maxPrice));
        }
        
        if (sort != null) {
            switch (sort) {
                case "price_asc":
                    queryWrapper.orderByAsc(Hotel::getMinPrice);
                    break;
                case "price_desc":
                    queryWrapper.orderByDesc(Hotel::getMaxPrice);
                    break;
                case "rating":
                    queryWrapper.orderByDesc(Hotel::getRating);
                    break;
                case "review":
                    queryWrapper.orderByDesc(Hotel::getReviewCount);
                    break;
                default:
                    queryWrapper.orderByDesc(Hotel::getCreatedAt);
            }
        } else {
            queryWrapper.orderByDesc(Hotel::getCreatedAt);
        }
        
        IPage<Hotel> hotelPage = new Page<>(page, size);
        hotelMapper.selectPage(hotelPage, queryWrapper);
        return hotelPage.getRecords();
    }

    @Override
    public Hotel getById(Long id) {
        return hotelMapper.selectById(id);
    }

    @Override
    public boolean save(Hotel hotel) {
        return hotelMapper.insert(hotel) > 0;
    }

    @Override
    public boolean updateById(Hotel hotel) {
        return hotelMapper.updateById(hotel) > 0;
    }

    @Override
    public boolean removeById(Long id) {
        return hotelMapper.deleteById(id) > 0;
    }

    @Override
    public void incrementViewCount(String projectId, String userId, String userAgent, String ipAddress) {
        // 使用ViewCountService处理浏览量增加
        viewCountService.incrementViewCount("hotel", projectId, userId, userAgent, ipAddress);
        
        // 由于数据库表结构中没有view_count字段，这里改为增加review_count
        com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<Hotel> updateWrapper = new com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper<>();
        updateWrapper.eq("project_id", projectId).setSql("review_count = review_count + 1");
        hotelMapper.update(null, updateWrapper);
    }

    @Override
    public List<Hotel> getRecommendedByViewCount(Integer limit) {
        LambdaQueryWrapper<Hotel> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.orderByDesc(Hotel::getReviewCount).last("LIMIT " + limit);
        return hotelMapper.selectList(queryWrapper);
    }

    @Override
    public List<Hotel> search(String keyword, Integer page, Integer size) {
        LambdaQueryWrapper<Hotel> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(Hotel::getName, keyword).or().like(Hotel::getDescription, keyword);
        
        IPage<Hotel> hotelPage = new Page<>(page, size);
        hotelMapper.selectPage(hotelPage, queryWrapper);
        return hotelPage.getRecords();
    }

    @Override
    public long countByCondition(String region, String type, Double minPrice, Double maxPrice) {
        LambdaQueryWrapper<Hotel> queryWrapper = new LambdaQueryWrapper<>();
        
        if (region != null && !region.isEmpty()) {
            queryWrapper.eq(Hotel::getRegion, region);
        }
        if (type != null && !type.isEmpty()) {
            queryWrapper.eq(Hotel::getType, type);
        }
        if (minPrice != null) {
            queryWrapper.ge(Hotel::getMinPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Hotel::getMaxPrice, BigDecimal.valueOf(maxPrice));
        }
        
        return hotelMapper.selectCount(queryWrapper);
    }
}