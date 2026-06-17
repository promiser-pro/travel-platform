package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.common.Result;
import com.travel.entity.PostComment;

import java.util.List;

/**
 * 游记评论服务接口
 */
public interface PostCommentService extends IService<PostComment> {
    
    /**
     * 获取游记的评论列表
     */
    Result<List<PostComment>> getCommentsByPostId(Long postId);
    
    /**
     * 发表评论
     */
    Result<PostComment> createComment(Long postId, PostComment comment, Long userId);
    
    /**
     * 删除评论
     */
    Result<Void> deleteComment(Long id, Long userId);
}
