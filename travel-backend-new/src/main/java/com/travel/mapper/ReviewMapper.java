package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Review;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

public interface ReviewMapper extends BaseMapper<Review> {
    List<Review> selectByScenicSpotId(Long scenicSpotId);
    List<Review> selectByScenicSpotIdWithPagination(@Param("scenicSpotId") Long scenicSpotId, @Param("offset") int offset, @Param("limit") int limit);
    List<Review> selectReplies(Long reviewId);
    Map<String, Object> selectAverageScores(Long scenicSpotId);
    List<Review> selectPendingReviews(int offset, int limit);
    Map<String, Object> selectReviewStatistics();
    Map<String, Object> selectReviewTrends(int days);
    Map<String, Object> selectReviewSentimentAnalysis();
    List<Review> selectTopLikedReviews(int limit);
}
