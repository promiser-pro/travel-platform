package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.RestaurantDetail;
import com.travel.mapper.RestaurantDetailMapper;
import com.travel.service.RestaurantDetailService;
import com.travel.validator.RestaurantValidator;
import com.travel.validator.RestaurantValidator.ValidationResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RestaurantDetailServiceImpl extends ServiceImpl<RestaurantDetailMapper, RestaurantDetail> 
        implements RestaurantDetailService {

    @Autowired
    private RestaurantValidator validator;

    @Override
    public RestaurantDetail getByProductId(Long productId) {
        QueryWrapper<RestaurantDetail> wrapper = new QueryWrapper<>();
        wrapper.eq("product_id", productId);
        return baseMapper.selectOne(wrapper);
    }

    @Override
    public ValidationResult validateAndSave(RestaurantDetail restaurant) {
        ValidationResult result = validator.validate(restaurant);
        if (result.isValid()) {
            save(restaurant);
        }
        return result;
    }

    @Override
    public ValidationResult validateAndUpdate(RestaurantDetail restaurant) {
        ValidationResult result = validator.validate(restaurant);
        if (result.isValid()) {
            updateById(restaurant);
        }
        return result;
    }

    @Override
    public List<RestaurantDetail> findByCuisineType(String cuisineType) {
        QueryWrapper<RestaurantDetail> wrapper = new QueryWrapper<>();
        wrapper.eq("cuisine_type", cuisineType);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<RestaurantDetail> findByCity(String city) {
        return baseMapper.selectByCity(city);
    }

    @Override
    public List<RestaurantDetail> findNearby(Double latitude, Double longitude, Double radiusKm) {
        BigDecimal lat = BigDecimal.valueOf(latitude);
        BigDecimal lng = BigDecimal.valueOf(longitude);
        BigDecimal radius = BigDecimal.valueOf(radiusKm / 111.0);
        
        QueryWrapper<RestaurantDetail> wrapper = new QueryWrapper<>();
        wrapper.between("latitude", 
                lat.subtract(radius), 
                lat.add(radius));
        wrapper.between("longitude", 
                lng.subtract(radius), 
                lng.add(radius));
        
        return baseMapper.selectList(wrapper);
    }
}
