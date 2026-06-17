package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Comment;
import com.travel.entity.CommentStatistics;
import com.travel.entity.Order;
import com.travel.entity.User;
import com.travel.mapper.CommentMapper;
import com.travel.mapper.CommentStatisticsMapper;
import com.travel.mapper.UserMapper;
import com.travel.service.CommentService;
import com.travel.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class CommentServiceImpl extends ServiceImpl<CommentMapper, Comment> implements CommentService {

    @Autowired
    private OrderService orderService;

    @Autowired
    private CommentStatisticsMapper statisticsMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    public boolean addComment(Long userId, Long scenicSpotId, Long orderId, String content, Integer rating, Integer serviceRating, Integer environmentRating, Integer valueRating, String imageUrls) {
        Order order = orderService.getById(orderId);
        if (order == null || !order.getUserId().equals(userId) || !"已完成".equals(order.getStatus())) {
            return false;
        }

        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getOrderId, orderId);
        Comment existingComment = baseMapper.selectOne(wrapper);
        if (existingComment != null) {
            return false;
        }

        Comment comment = new Comment();
        comment.setUserId(userId);
        comment.setScenicSpotId(scenicSpotId);
        comment.setOrderId(orderId);
        comment.setContent(content);
        comment.setRating(rating);
        comment.setServiceRating(serviceRating != null ? serviceRating : rating);
        comment.setEnvironmentRating(environmentRating != null ? environmentRating : rating);
        comment.setValueRating(valueRating != null ? valueRating : rating);
        comment.setImageUrls(imageUrls);
        comment.setStatus("待审核");

        boolean result = save(comment);
        if (result) {
            updateStatistics(scenicSpotId);
        }
        return result;
    }

    @Override
    public List<Comment> findByScenicSpotId(Long scenicSpotId) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getScenicSpotId, scenicSpotId)
                .eq(Comment::getStatus, "已审核")
                .orderByDesc(Comment::getCreatedAt);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public boolean auditComment(Long commentId, String status) {
        Comment comment = getById(commentId);
        if (comment == null) {
            return false;
        }
        comment.setStatus(status);
        boolean result = updateById(comment);
        if (result && "已审核".equals(status)) {
            updateStatistics(comment.getScenicSpotId());
        }
        return result;
    }

    @Override
    public boolean replyComment(Long commentId, Long replyUserId, String replyContent) {
        Comment comment = getById(commentId);
        if (comment == null) {
            return false;
        }
        comment.setReplyContent(replyContent);
        comment.setReplyAt(new Date());
        comment.setReplyUserId(replyUserId);
        return updateById(comment);
    }

    @Override
    public CommentStatistics getStatistics(Long scenicSpotId) {
        LambdaQueryWrapper<CommentStatistics> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CommentStatistics::getScenicSpotId, scenicSpotId);
        CommentStatistics stats = statisticsMapper.selectOne(wrapper);
        
        if (stats == null) {
            stats = new CommentStatistics();
            stats.setScenicSpotId(scenicSpotId);
            stats.setTotalCount(0);
            stats.setAvgRating(BigDecimal.ZERO);
            stats.setAvgServiceRating(BigDecimal.ZERO);
            stats.setAvgEnvironmentRating(BigDecimal.ZERO);
            stats.setAvgValueRating(BigDecimal.ZERO);
            stats.setRating5Count(0);
            stats.setRating4Count(0);
            stats.setRating3Count(0);
            stats.setRating2Count(0);
            stats.setRating1Count(0);
        }
        return stats;
    }

    @Override
    public void updateStatistics(Long scenicSpotId) {
        LambdaQueryWrapper<Comment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Comment::getScenicSpotId, scenicSpotId)
                .eq(Comment::getStatus, "已审核");
        List<Comment> comments = baseMapper.selectList(wrapper);

        CommentStatistics stats = new CommentStatistics();
        stats.setScenicSpotId(scenicSpotId);
        stats.setTotalCount(comments.size());

        if (!comments.isEmpty()) {
            double avgRating = comments.stream().mapToInt(Comment::getRating).average().orElse(0);
            double avgService = comments.stream().mapToInt(c -> c.getServiceRating() != null ? c.getServiceRating() : c.getRating()).average().orElse(0);
            double avgEnv = comments.stream().mapToInt(c -> c.getEnvironmentRating() != null ? c.getEnvironmentRating() : c.getRating()).average().orElse(0);
            double avgValue = comments.stream().mapToInt(c -> c.getValueRating() != null ? c.getValueRating() : c.getRating()).average().orElse(0);

            stats.setAvgRating(BigDecimal.valueOf(avgRating).setScale(2, RoundingMode.HALF_UP));
            stats.setAvgServiceRating(BigDecimal.valueOf(avgService).setScale(2, RoundingMode.HALF_UP));
            stats.setAvgEnvironmentRating(BigDecimal.valueOf(avgEnv).setScale(2, RoundingMode.HALF_UP));
            stats.setAvgValueRating(BigDecimal.valueOf(avgValue).setScale(2, RoundingMode.HALF_UP));

            stats.setRating5Count((int) comments.stream().filter(c -> c.getRating() == 5).count());
            stats.setRating4Count((int) comments.stream().filter(c -> c.getRating() == 4).count());
            stats.setRating3Count((int) comments.stream().filter(c -> c.getRating() == 3).count());
            stats.setRating2Count((int) comments.stream().filter(c -> c.getRating() == 2).count());
            stats.setRating1Count((int) comments.stream().filter(c -> c.getRating() == 1).count());
        } else {
            stats.setAvgRating(BigDecimal.ZERO);
            stats.setAvgServiceRating(BigDecimal.ZERO);
            stats.setAvgEnvironmentRating(BigDecimal.ZERO);
            stats.setAvgValueRating(BigDecimal.ZERO);
            stats.setRating5Count(0);
            stats.setRating4Count(0);
            stats.setRating3Count(0);
            stats.setRating2Count(0);
            stats.setRating1Count(0);
        }

        LambdaQueryWrapper<CommentStatistics> existWrapper = new LambdaQueryWrapper<>();
        existWrapper.eq(CommentStatistics::getScenicSpotId, scenicSpotId);
        CommentStatistics existing = statisticsMapper.selectOne(existWrapper);

        if (existing != null) {
            stats.setId(existing.getId());
            statisticsMapper.updateById(stats);
        } else {
            statisticsMapper.insert(stats);
        }
    }

    @Override
    public Map<String, Object> getCommentWithUser(Long commentId) {
        Comment comment = getById(commentId);
        if (comment == null) {
            return null;
        }
        Map<String, Object> result = new HashMap<>();
        result.put("comment", comment);
        
        User user = userMapper.selectById(comment.getUserId());
        if (user != null) {
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUsername());
            userInfo.put("avatar", user.getAvatar());
            result.put("user", userInfo);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> getCommentsWithUserByScenicSpotId(Long scenicSpotId) {
        List<Comment> comments = findByScenicSpotId(scenicSpotId);
        List<Map<String, Object>> results = new ArrayList<>();
        
        for (Comment comment : comments) {
            Map<String, Object> item = new HashMap<>();
            item.put("comment", comment);
            
            User user = userMapper.selectById(comment.getUserId());
            if (user != null) {
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("id", user.getId());
                userInfo.put("username", user.getUsername());
                userInfo.put("avatar", user.getAvatar());
                item.put("user", userInfo);
            }
            results.add(item);
        }
        return results;
    }
}
