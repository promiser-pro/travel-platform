package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.common.Result;
import com.travel.entity.PostComment;
import com.travel.mapper.PostCommentMapper;
import com.travel.mapper.PostMapper;
import com.travel.service.PostCommentService;
import com.travel.util.XssUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 游记评论服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PostCommentServiceImpl extends ServiceImpl<PostCommentMapper, PostComment> implements PostCommentService {

    private final PostCommentMapper commentMapper;
    private final PostMapper postMapper;

    @Override
    public Result<List<PostComment>> getCommentsByPostId(Long postId) {
        // 查询一级评论
        List<PostComment> comments = commentMapper.selectParentComments(postId);
        
        // 为每条评论查询回复
        for (PostComment comment : comments) {
            List<PostComment> replies = commentMapper.selectRepliesByParentId(comment.getId());
            comment.setReplies(replies);
        }
        
        return Result.success(comments);
    }

    @Override
    @Transactional
    public Result<PostComment> createComment(Long postId, PostComment comment, Long userId) {
        // XSS过滤
        comment.setContent(XssUtils.clean(comment.getContent()));
        
        comment.setPostId(postId);
        comment.setUserId(userId);
        save(comment);
        
        // 增加游记评论数
        postMapper.updateCommentsCount(postId, 1);
        
        return Result.success(comment, "评论成功");
    }

    @Override
    @Transactional
    public Result<Void> deleteComment(Long id, Long userId) {
        PostComment comment = getById(id);
        if (comment == null) {
            return Result.error("评论不存在");
        }
        
        if (!comment.getUserId().equals(userId)) {
            return Result.error("无权删除此评论");
        }
        
        removeById(id);
        
        // 减少游记评论数
        postMapper.updateCommentsCount(comment.getPostId(), -1);
        
        return Result.success(null, "删除成功");
    }
}
