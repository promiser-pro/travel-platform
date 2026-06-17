package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Hotel;

import java.util.List;

public interface HotelService extends IService<Hotel> {
    List<Hotel> findByCondition(String keyword, String region, String type, String sort, Integer page, Integer size);
    long countByCondition(String keyword, String region, String type);
    List<Hotel> search(String keyword, Integer page, Integer size);
    List<Hotel> getRecommendedByRating(Integer limit);
    void incrementReviewCount(Long id);
}