package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.ReviewLike;

public interface ReviewLikeMapper extends BaseMapper<ReviewLike> {
    int countByReviewIdAndUserId(Long reviewId, Long userId);
    int deleteByReviewIdAndUserId(Long reviewId, Long userId);
}