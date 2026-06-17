package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Comment;
import com.travel.service.CommentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comment")
public class CommentController {

    private static final Logger log = LoggerFactory.getLogger(CommentController.class);

    @Autowired
    private CommentService commentService;

    @PostMapping("/add")
    public Result addComment(@RequestBody Comment comment) {
        try {
            boolean success = commentService.addComment(comment);
            return success ? Result.success() : Result.error("评论失败");
        } catch (Exception e) {
            log.error("[添加评论] 失败: {}", e.getMessage(), e);
            return Result.error("评论失败: " + e.getMessage());
        }
    }

    @GetMapping("/scenic-spot/{id}")
    public Result getCommentsByScenicSpotId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> comments = commentService.getCommentsByScenicSpotId(id, page, pageSize);
        long total = commentService.countCommentsByScenicSpotId(id);
        return Result.success(comments, total);
    }

    @GetMapping("/hotel/{id}")
    public Result getCommentsByHotelId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> comments = commentService.getCommentsByHotelId(id, page, pageSize);
        long total = commentService.countCommentsByHotelId(id);
        return Result.success(comments, total);
    }

    @GetMapping("/route/{id}")
    public Result getCommentsByRouteId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> comments = commentService.getCommentsByRouteId(id, page, pageSize);
        long total = commentService.countCommentsByRouteId(id);
        return Result.success(comments, total);
    }

    @GetMapping("/travel-note/{id}")
    public Result getCommentsByTravelNoteId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> comments = commentService.getCommentsByTravelNoteId(id, page, pageSize);
        long total = commentService.countCommentsByTravelNoteId(id);
        return Result.success(comments, total);
    }

    @GetMapping("/replies/{id}")
    public Result getRepliesByParentId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> replies = commentService.getRepliesByParentId(id, page, pageSize);
        return Result.success(replies);
    }

    @DeleteMapping("/delete/{id}")
    public Result deleteComment(@PathVariable Long id) {
        boolean success = commentService.deleteComment(id);
        return success ? Result.success() : Result.error("删除失败");
    }

    @GetMapping("/user/{id}")
    public Result getCommentsByUserId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Comment> comments = commentService.getCommentsByUserId(id, page, pageSize);
        long total = commentService.countCommentsByUserId(id);
        return Result.success(comments, total);
    }
}
