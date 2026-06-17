package com.travel.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.common.Result;
import com.travel.entity.Post;

import java.util.List;

/**
 * 游记服务接口
 */
public interface PostService extends IService<Post> {
    
    /**
     * 获取游记列表
     */
    Result<Page<Post>> getPostList(Integer page, Integer size, String sortBy);
    
    /**
     * 获取游记详情
     */
    Result<Post> getPostDetail(Long id, Long userId);
    
    /**
     * 发布游记
     */
    Result<Post> createPost(Post post, Long userId);
    
    /**
     * 编辑游记
     */
    Result<Post> updatePost(Long id, Post post, Long userId);
    
    /**
     * 删除游记
     */
    Result<Void> deletePost(Long id, Long userId);
    
    /**
     * 点赞/取消点赞
     */
    Result<Boolean> toggleLike(Long postId, Long userId);
    
    /**
     * 获取用户的游记列表
     */
    Result<List<Post>> getUserPosts(Long userId);
    
    /**
     * 获取待审核的游记列表（管理员）
     */
    Result<Page<Post>> getPendingPosts(Integer page, Integer size);
    
    /**
     * 审核游记
     */
    Result<Void> auditPost(Long id, Integer status);
}
