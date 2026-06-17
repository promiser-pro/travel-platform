package com.travel.service;

import com.travel.entity.Review;
import com.travel.entity.ReviewLike;

import java.util.List;
import java.util.Map;

public interface ReviewService {
    List<Review> getByScenicSpotId(Long scenicSpotId, int page, int pageSize);
    List<Review> getReplies(Long reviewId);
    Map<String, Object> getAverageScores(Long scenicSpotId);
    Review getById(Long id);
    boolean save(Review review);
    void update(Review review);
    void delete(Long id);
    boolean likeReview(Long reviewId, Long userId);
    boolean unlikeReview(Long reviewId, Long userId);
    boolean isLiked(Long reviewId, Long userId);
    List<Review> getPendingReviews(int page, int pageSize);
    void updateReviewStatus(Long reviewId, String status, Long adminId, String reason);
    void batchUpdateReviewStatus(List<Long> reviewIds, String status, Long adminId, String reason);
    Map<String, Object> getReviewStatistics();
    Map<String, Object> getReviewTrends(int days);
    Map<String, Object> getReviewSentimentAnalysis();
    List<Review> getTopLikedReviews(int limit);
    int countByScenicSpotId(Long scenicSpotId);
}
