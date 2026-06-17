package com.travel.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.common.Result;
import com.travel.entity.Post;
import com.travel.entity.PostComment;
import com.travel.service.PostCommentService;
import com.travel.service.PostService;
import com.travel.util.UserContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 游记控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final PostCommentService commentService;

    /**
     * 获取游记列表
     */
    @GetMapping
    public Result<Page<Post>> getPostList(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "latest") String sortBy) {
        return postService.getPostList(page, size, sortBy);
    }

    /**
     * 获取游记详情
     */
    @GetMapping("/{id}")
    public Result<Post> getPostDetail(@PathVariable Long id) {
        Long userId = UserContext.getUser();
        return postService.getPostDetail(id, userId);
    }

    /**
     * 发布游记
     */
    @PostMapping
    public Result<Post> createPost(@RequestBody Post post) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return postService.createPost(post, userId);
    }

    /**
     * 编辑游记
     */
    @PutMapping("/{id}")
    public Result<Post> updatePost(@PathVariable Long id, @RequestBody Post post) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return postService.updatePost(id, post, userId);
    }

    /**
     * 删除游记
     */
    @DeleteMapping("/{id}")
    public Result<Void> deletePost(@PathVariable Long id) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return postService.deletePost(id, userId);
    }

    /**
     * 点赞/取消点赞
     */
    @PostMapping("/{id}/like")
    public Result<Boolean> toggleLike(@PathVariable Long id) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return postService.toggleLike(id, userId);
    }

    /**
     * 获取评论列表
     */
    @GetMapping("/{id}/comments")
    public Result<List<PostComment>> getComments(@PathVariable Long id) {
        return commentService.getCommentsByPostId(id);
    }

    /**
     * 发表评论
     */
    @PostMapping("/{id}/comments")
    public Result<PostComment> createComment(@PathVariable Long id, @RequestBody PostComment comment) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return commentService.createComment(id, comment, userId);
    }

    /**
     * 删除评论
     */
    @DeleteMapping("/comments/{commentId}")
    public Result<Void> deleteComment(@PathVariable Long commentId) {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return commentService.deleteComment(commentId, userId);
    }

    /**
     * 获取当前用户的游记列表
     */
    @GetMapping("/user/my-posts")
    public Result<List<Post>> getMyPosts() {
        Long userId = UserContext.getUser();
        if (userId == null) {
            return Result.error("请先登录");
        }
        return postService.getUserPosts(userId);
    }

    /**
     * 获取待审核的游记列表（管理员）
     */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/pending")
    public Result<Page<Post>> getPendingPosts(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return postService.getPendingPosts(page, size);
    }

    /**
     * 审核游记（管理员）
     */
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/{id}/audit")
    public Result<Void> auditPost(@PathVariable Long id, @RequestParam Integer status) {
        return postService.auditPost(id, status);
    }
}
