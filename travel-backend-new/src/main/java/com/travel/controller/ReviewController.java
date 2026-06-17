package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Review;
import com.travel.service.ReviewService;
import com.travel.util.XssUtils;
import com.travel.util.RateLimiter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ReviewController {
    @Autowired
    private ReviewService reviewService;

    @GetMapping("/scenic-spot/{scenicSpotId}")
    public Result getByScenicSpotId(@PathVariable Long scenicSpotId, 
                                   @RequestParam(defaultValue = "1") int page, 
                                   @RequestParam(defaultValue = "10") int pageSize) {
        try {
            List<Review> reviews = reviewService.getByScenicSpotId(scenicSpotId, page, pageSize);
            return Result.success(reviews);
        } catch (Exception e) {
            return Result.error("获取评论列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/{reviewId}/replies")
    public Result getReplies(@PathVariable Long reviewId) {
        try {
            List<Review> replies = reviewService.getReplies(reviewId);
            return Result.success(replies);
        } catch (Exception e) {
            return Result.error("获取回复列表失败: " + e.getMessage());
        }
    }

    @GetMapping("/average-scores/{scenicSpotId}")
    public Result getAverageScores(@PathVariable Long scenicSpotId) {
        try {
            Map<String, Object> scores = reviewService.getAverageScores(scenicSpotId);
            return Result.success(scores);
        } catch (Exception e) {
            return Result.error("获取平均评分失败: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public Result getById(@PathVariable Long id) {
        try {
            Review review = reviewService.getById(id);
            if (review != null) {
                return Result.success(review);
            } else {
                return Result.error("评论不存在");
            }
        } catch (Exception e) {
            return Result.error("获取评论详情失败: " + e.getMessage());
        }
    }

    @PostMapping
    public Result save(@RequestBody Review review, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            // 数据验证
            if (review.getScenicSpotId() == null) {
                return Result.error("景点ID不能为空");
            }
            if (review.getContent() == null || review.getContent().trim().isEmpty()) {
                return Result.error("评论内容不能为空");
            }
            if (review.getScoreOverall() == null || review.getScoreOverall().doubleValue() < 1 || review.getScoreOverall().doubleValue() > 5) {
                return Result.error("评分必须在1-5之间");
            }
            
            // 处理游客评论
            if (review.getUserId() == null) {
                review.setUserId(0L); // 游客用户ID为0
            }
            
            // 速率限制 - 检查用户是否超过评论频率限制
            RateLimiter rateLimiter = RateLimiter.getInstance();
            String rateLimitKey = userId != null ? userId.toString() : review.getUserId().toString();
            
            if (!rateLimiter.allowRequest(rateLimitKey, "review")) {
                long remainingTime = rateLimiter.getBlockRemainingTime(rateLimitKey, "review");
                if (remainingTime > 0) {
                    long minutes = remainingTime / 60000;
                    return Result.error("评论过于频繁，请" + minutes + "分钟后再试");
                } else {
                    int remainingRequests = rateLimiter.getRemainingRequests(rateLimitKey, "review");
                    return Result.error("评论过于频繁，您还可以发布" + remainingRequests + "条评论");
                }
            }
            
            // XSS防护 - 清理评论内容
            String cleanedContent = XssUtils.cleanCommentContent(review.getContent());
            review.setContent(cleanedContent);
            
            // 清理用户名（防止XSS攻击）
            if (review.getUsername() != null) {
                review.setUsername(XssUtils.cleanCommentContent(review.getUsername()));
            } else {
                review.setUsername("游客"); // 游客默认用户名
            }
            
            // 检查是否包含XSS攻击
            if (XssUtils.containsXss(review.getContent())) {
                return Result.error("评论内容包含非法字符，请重新输入");
            }
            
            // 设置创建时间
            review.setCreatedAt(new Date());
            review.setUpdatedAt(new Date());
            
            reviewService.save(review);
            return Result.success(review);
        } catch (Exception e) {
            return Result.error("评论提交失败: " + e.getMessage());
        }
    }

    @PutMapping
    public Result update(@RequestBody Review review, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            if (review.getId() == null) {
                return Result.error("评论ID不能为空");
            }
            
            // 权限验证 - 检查用户是否登录
            if (userId == null) {
                return Result.error("请先登录");
            }
            
            // 获取原评论
            Review existingReview = reviewService.getById(review.getId());
            if (existingReview == null) {
                return Result.error("评论不存在");
            }
            
            // 权限验证 - 检查用户是否有权限修改该评论
            if (!existingReview.getUserId().equals(userId)) {
                return Result.error("您没有权限修改此评论");
            }
            
            // XSS防护 - 清理评论内容
            if (review.getContent() != null) {
                String cleanedContent = XssUtils.cleanCommentContent(review.getContent());
                review.setContent(cleanedContent);
                
                // 检查是否包含XSS攻击
                if (XssUtils.containsXss(review.getContent())) {
                    return Result.error("评论内容包含非法字符，请重新输入");
                }
            }
            
            // 清理用户名（防止XSS攻击）
            if (review.getUsername() != null) {
                review.setUsername(XssUtils.cleanCommentContent(review.getUsername()));
            }
            
            // 保留原评论的用户ID和景点ID
            review.setUserId(existingReview.getUserId());
            review.setScenicSpotId(existingReview.getScenicSpotId());
            review.setCreatedAt(existingReview.getCreatedAt());
            review.setUpdatedAt(new Date());
            
            reviewService.update(review);
            return Result.success(review);
        } catch (Exception e) {
            return Result.error("评论更新失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result delete(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            // 权限验证 - 检查用户是否登录
            if (userId == null) {
                return Result.error("请先登录");
            }
            
            // 获取原评论
            Review existingReview = reviewService.getById(id);
            if (existingReview == null) {
                return Result.error("评论不存在");
            }
            
            // 权限验证 - 检查用户是否有权限删除该评论
            if (!existingReview.getUserId().equals(userId)) {
                return Result.error("您没有权限删除此评论");
            }
            
            reviewService.delete(id);
            return Result.success("评论删除成功");
        } catch (Exception e) {
            return Result.error("评论删除失败: " + e.getMessage());
        }
    }

    // 评论点赞相关接口
    @PostMapping("/{reviewId}/like")
    public Result likeReview(@PathVariable Long reviewId, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            if (userId == null) {
                return Result.error("请先登录");
            }
            
            boolean liked = reviewService.likeReview(reviewId, userId);
            if (liked) {
                return Result.success("点赞成功");
            } else {
                return Result.error("已经点赞过了");
            }
        } catch (Exception e) {
            return Result.error("点赞失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/{reviewId}/like")
    public Result unlikeReview(@PathVariable Long reviewId, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            if (userId == null) {
                return Result.error("请先登录");
            }
            
            boolean unliked = reviewService.unlikeReview(reviewId, userId);
            if (unliked) {
                return Result.success("取消点赞成功");
            } else {
                return Result.error("尚未点赞");
            }
        } catch (Exception e) {
            return Result.error("取消点赞失败: " + e.getMessage());
        }
    }

    @GetMapping("/{reviewId}/like/status")
    public Result getLikeStatus(@PathVariable Long reviewId, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            if (userId == null) {
                return Result.success(Map.of("isLiked", false));
            }
            
            boolean isLiked = reviewService.isLiked(reviewId, userId);
            return Result.success(Map.of("isLiked", isLiked));
        } catch (Exception e) {
            return Result.error("获取点赞状态失败: " + e.getMessage());
        }
    }

    // 评论审核相关接口
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/pending")
    public Result getPendingReviews(@RequestParam(defaultValue = "1") int page, 
                                  @RequestParam(defaultValue = "10") int pageSize) {
        try {
            List<Review> reviews = reviewService.getPendingReviews(page, pageSize);
            return Result.success(reviews);
        } catch (Exception e) {
            return Result.error("获取待审核评论失败: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/{reviewId}/status")
    public Result updateReviewStatus(@PathVariable Long reviewId, 
                                   @RequestParam String status, 
                                   @RequestParam(required = false) String reason) {
        try {
            reviewService.updateReviewStatus(reviewId, status, null, reason);
            return Result.success("评论状态更新成功");
        } catch (Exception e) {
            return Result.error("更新评论状态失败: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/batch/status")
    public Result batchUpdateReviewStatus(@RequestParam List<Long> reviewIds, 
                                        @RequestParam String status, 
                                        @RequestParam(required = false) String reason) {
        try {
            reviewService.batchUpdateReviewStatus(reviewIds, status, null, reason);
            return Result.success("批量更新评论状态成功");
        } catch (Exception e) {
            return Result.error("批量更新评论状态失败: " + e.getMessage());
        }
    }

    // 评论统计相关接口
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/statistics")
    public Result getReviewStatistics() {
        try {
            Map<String, Object> statistics = reviewService.getReviewStatistics();
            return Result.success(statistics);
        } catch (Exception e) {
            return Result.error("获取评论统计失败: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/trends")
    public Result getReviewTrends(@RequestParam(defaultValue = "30") int days) {
        try {
            Map<String, Object> trends = reviewService.getReviewTrends(days);
            return Result.success(trends);
        } catch (Exception e) {
            return Result.error("获取评论趋势失败: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/sentiment")
    public Result getReviewSentimentAnalysis() {
        try {
            Map<String, Object> sentiment = reviewService.getReviewSentimentAnalysis();
            return Result.success(sentiment);
        } catch (Exception e) {
            return Result.error("获取评论情感分析失败: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/top")
    public Result getTopLikedReviews(@RequestParam(defaultValue = "10") int limit) {
        try {
            List<Review> reviews = reviewService.getTopLikedReviews(limit);
            return Result.success(reviews);
        } catch (Exception e) {
            return Result.error("获取热门评论失败: " + e.getMessage());
        }
    }
}
