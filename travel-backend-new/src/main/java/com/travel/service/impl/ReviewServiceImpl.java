package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Review;
import com.travel.entity.ReviewAudit;
import com.travel.entity.ReviewLike;
import com.travel.mapper.ReviewAuditMapper;
import com.travel.mapper.ReviewLikeMapper;
import com.travel.mapper.ReviewMapper;
import com.travel.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Map;

@Service
public class ReviewServiceImpl extends ServiceImpl<ReviewMapper, Review> implements ReviewService {
    @Autowired
    private ReviewLikeMapper reviewLikeMapper;
    
    @Autowired
    private ReviewAuditMapper reviewAuditMapper;

    @Override
    public List<Review> getByScenicSpotId(Long scenicSpotId, int page, int pageSize) {
        int offset = (page - 1) * pageSize;
        return baseMapper.selectByScenicSpotIdWithPagination(scenicSpotId, offset, pageSize);
    }

    @Override
    public List<Review> getReplies(Long reviewId) {
        return baseMapper.selectReplies(reviewId);
    }

    @Override
    public Map<String, Object> getAverageScores(Long scenicSpotId) {
        return baseMapper.selectAverageScores(scenicSpotId);
    }

    @Override
    public Review getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    @Transactional
    public boolean save(Review review) {
        boolean saved = baseMapper.insert(review) > 0;
        if (saved && review.getParentId() != null) {
            // 更新父评论的回复数
            Review parentReview = baseMapper.selectById(review.getParentId());
            if (parentReview != null) {
                parentReview.setReplyCount(parentReview.getReplyCount() + 1);
                baseMapper.updateById(parentReview);
            }
        }
        return saved;
    }

    @Override
    public void update(Review review) {
        baseMapper.updateById(review);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Review review = baseMapper.selectById(id);
        if (review != null && review.getParentId() != null) {
            // 更新父评论的回复数
            Review parentReview = baseMapper.selectById(review.getParentId());
            if (parentReview != null) {
                parentReview.setReplyCount(Math.max(0, parentReview.getReplyCount() - 1));
                baseMapper.updateById(parentReview);
            }
        }
        baseMapper.deleteById(id);
    }

    @Override
    @Transactional
    public boolean likeReview(Long reviewId, Long userId) {
        // 检查是否已经点赞
        if (isLiked(reviewId, userId)) {
            return false;
        }
        
        // 创建点赞记录
        ReviewLike reviewLike = new ReviewLike();
        reviewLike.setReviewId(reviewId);
        reviewLike.setUserId(userId);
        reviewLike.setCreatedAt(new Date());
        
        boolean liked = reviewLikeMapper.insert(reviewLike) > 0;
        if (liked) {
            // 更新评论的点赞数
            Review review = baseMapper.selectById(reviewId);
            if (review != null) {
                review.setLikeCount(review.getLikeCount() + 1);
                baseMapper.updateById(review);
            }
        }
        return liked;
    }

    @Override
    @Transactional
    public boolean unlikeReview(Long reviewId, Long userId) {
        // 检查是否已经点赞
        if (!isLiked(reviewId, userId)) {
            return false;
        }
        
        // 删除点赞记录
        int deleted = reviewLikeMapper.deleteByReviewIdAndUserId(reviewId, userId);
        if (deleted > 0) {
            // 更新评论的点赞数
            Review review = baseMapper.selectById(reviewId);
            if (review != null) {
                review.setLikeCount(Math.max(0, review.getLikeCount() - 1));
                baseMapper.updateById(review);
            }
        }
        return deleted > 0;
    }

    @Override
    public boolean isLiked(Long reviewId, Long userId) {
        return reviewLikeMapper.countByReviewIdAndUserId(reviewId, userId) > 0;
    }

    @Override
    public List<Review> getPendingReviews(int page, int pageSize) {
        int offset = (page - 1) * pageSize;
        return baseMapper.selectPendingReviews(offset, pageSize);
    }

    @Override
    @Transactional
    public void updateReviewStatus(Long reviewId, String status, Long adminId, String reason) {
        // 更新评论状态
        Review review = baseMapper.selectById(reviewId);
        if (review != null) {
            review.setStatus(status);
            baseMapper.updateById(review);
            
            // 创建审核记录
            ReviewAudit audit = new ReviewAudit();
            audit.setReviewId(reviewId);
            audit.setAdminId(adminId);
            audit.setStatus(status);
            audit.setReason(reason);
            audit.setCreatedAt(new Date());
            audit.setUpdatedAt(new Date());
            reviewAuditMapper.insert(audit);
        }
    }

    @Override
    @Transactional
    public void batchUpdateReviewStatus(List<Long> reviewIds, String status, Long adminId, String reason) {
        for (Long reviewId : reviewIds) {
            updateReviewStatus(reviewId, status, adminId, reason);
        }
    }

    @Override
    public Map<String, Object> getReviewStatistics() {
        return baseMapper.selectReviewStatistics();
    }

    @Override
    public Map<String, Object> getReviewTrends(int days) {
        return baseMapper.selectReviewTrends(days);
    }

    @Override
    public Map<String, Object> getReviewSentimentAnalysis() {
        return baseMapper.selectReviewSentimentAnalysis();
    }

    @Override
    public List<Review> getTopLikedReviews(int limit) {
        return baseMapper.selectTopLikedReviews(limit);
    }

    @Override
    public int countByScenicSpotId(Long scenicSpotId) {
        if (scenicSpotId == null) {
            return 0;
        }
        return Math.toIntExact(baseMapper.selectCount(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Review>()
                .eq("scenic_spot_id", scenicSpotId)
        ));
    }
}
