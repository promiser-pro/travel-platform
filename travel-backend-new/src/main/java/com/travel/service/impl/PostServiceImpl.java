package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.common.Result;
import com.travel.entity.Post;
import com.travel.entity.PostLike;
import com.travel.mapper.PostLikeMapper;
import com.travel.mapper.PostMapper;
import com.travel.service.PostService;
import com.travel.util.XssUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 游记服务实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PostServiceImpl extends ServiceImpl<PostMapper, Post> implements PostService {

    private final PostMapper postMapper;
    private final PostLikeMapper postLikeMapper;

    @Override
    public Result<Page<Post>> getPostList(Integer page, Integer size, String sortBy) {
        Page<Post> pageParam = new Page<>(page, size);
        Page<Post> posts = postMapper.selectPublishedPosts(pageParam, sortBy);
        return Result.success(posts);
    }

    @Override
    public Result<Post> getPostDetail(Long id, Long userId) {
        Post post = postMapper.selectPostDetail(id);
        if (post == null) {
            return Result.error("游记不存在");
        }
        
        // 增加浏览次数
        postMapper.incrementViewCount(id);
        
        // 检查当前用户是否已点赞
        if (userId != null) {
            int liked = postLikeMapper.checkUserLiked(id, userId);
            post.setIsLiked(liked > 0);
        }
        
        return Result.success(post);
    }

    @Override
    @Transactional
    public Result<Post> createPost(Post post, Long userId) {
        // XSS过滤
        post.setTitle(XssUtils.clean(post.getTitle()));
        post.setContent(XssUtils.clean(post.getContent()));
        
        post.setUserId(userId);
        post.setStatus(0); // 待审核
        post.setLikes(0);
        post.setCommentsCount(0);
        post.setViewCount(0);
        
        save(post);
        return Result.success(post, "发布成功，等待审核");
    }

    @Override
    @Transactional
    public Result<Post> updatePost(Long id, Post post, Long userId) {
        Post existingPost = getById(id);
        if (existingPost == null) {
            return Result.error("游记不存在");
        }
        
        if (!existingPost.getUserId().equals(userId)) {
            return Result.error("无权编辑此游记");
        }
        
        // 只能编辑待审核或已拒绝的游记
        if (existingPost.getStatus() == 1) {
            return Result.error("已发布的游记不能编辑");
        }
        
        // XSS过滤
        post.setTitle(XssUtils.clean(post.getTitle()));
        post.setContent(XssUtils.clean(post.getContent()));
        
        post.setId(id);
        post.setStatus(0); // 重新提交审核
        updateById(post);
        
        return Result.success(post, "更新成功，等待审核");
    }

    @Override
    @Transactional
    public Result<Void> deletePost(Long id, Long userId) {
        Post post = getById(id);
        if (post == null) {
            return Result.error("游记不存在");
        }
        
        if (!post.getUserId().equals(userId)) {
            return Result.error("无权删除此游记");
        }
        
        removeById(id);
        return Result.success(null, "删除成功");
    }

    @Override
    @Transactional
    public Result<Boolean> toggleLike(Long postId, Long userId) {
        // 检查是否已点赞
        int liked = postLikeMapper.checkUserLiked(postId, userId);
        
        if (liked > 0) {
            // 取消点赞
            postLikeMapper.deleteByPostIdAndUserId(postId, userId);
            postMapper.updateLikes(postId, -1);
            return Result.success(false, "取消点赞成功");
        } else {
            // 点赞
            PostLike like = new PostLike();
            like.setPostId(postId);
            like.setUserId(userId);
            postLikeMapper.insert(like);
            postMapper.updateLikes(postId, 1);
            return Result.success(true, "点赞成功");
        }
    }

    @Override
    public Result<List<Post>> getUserPosts(Long userId) {
        List<Post> posts = postMapper.selectUserPosts(userId);
        return Result.success(posts);
    }

    @Override
    public Result<Page<Post>> getPendingPosts(Integer page, Integer size) {
        Page<Post> pageParam = new Page<>(page, size);
        Page<Post> posts = postMapper.selectPendingPosts(pageParam);
        return Result.success(posts);
    }

    @Override
    public Result<Void> auditPost(Long id, Integer status) {
        Post post = getById(id);
        if (post == null) {
            return Result.error("游记不存在");
        }
        
        postMapper.auditPost(id, status);
        return Result.success(null, status == 1 ? "审核通过" : "审核拒绝");
    }
}
