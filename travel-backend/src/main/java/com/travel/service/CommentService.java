package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Comment;
import com.travel.entity.CommentStatistics;

import java.util.List;
import java.util.Map;

public interface CommentService extends IService<Comment> {
    boolean addComment(Long userId, Long scenicSpotId, Long orderId, String content, Integer rating, Integer serviceRating, Integer environmentRating, Integer valueRating, String imageUrls);
    List<Comment> findByScenicSpotId(Long scenicSpotId);
    boolean auditComment(Long commentId, String status);
    boolean replyComment(Long commentId, Long replyUserId, String replyContent);
    CommentStatistics getStatistics(Long scenicSpotId);
    void updateStatistics(Long scenicSpotId);
    Map<String, Object> getCommentWithUser(Long commentId);
    List<Map<String, Object>> getCommentsWithUserByScenicSpotId(Long scenicSpotId);
}
