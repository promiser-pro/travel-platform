package com.travel.controller;

import com.travel.entity.Comment;
import com.travel.entity.CommentStatistics;
import com.travel.service.CommentService;
import com.travel.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping
    public ResponseEntity<?> addComment(
            @RequestHeader("Authorization") String token,
            @RequestBody Map<String, Object> params) {
        try {
            Long userId = jwtUtils.getUserIdFromToken(token.replace("Bearer ", ""));
            Long scenicSpotId = Long.valueOf(params.get("scenicSpotId").toString());
            Long orderId = Long.valueOf(params.get("orderId").toString());
            String content = (String) params.get("content");
            Integer rating = Integer.valueOf(params.get("rating").toString());
            Integer serviceRating = params.get("serviceRating") != null ? 
                Integer.valueOf(params.get("serviceRating").toString()) : rating;
            Integer environmentRating = params.get("environmentRating") != null ? 
                Integer.valueOf(params.get("environmentRating").toString()) : rating;
            Integer valueRating = params.get("valueRating") != null ? 
                Integer.valueOf(params.get("valueRating").toString()) : rating;
            String imageUrls = (String) params.get("imageUrls");

            boolean success = commentService.addComment(
                userId, scenicSpotId, orderId, content, rating, 
                serviceRating, environmentRating, valueRating, imageUrls
            );

            Map<String, Object> result = new HashMap<>();
            if (success) {
                result.put("success", true);
                result.put("message", "评价提交成功，等待审核");
            } else {
                result.put("success", false);
                result.put("message", "评价提交失败，请检查订单状态");
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "评价提交失败：" + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @GetMapping("/scenic/{scenicSpotId}")
    public ResponseEntity<?> getCommentsByScenicSpotId(@PathVariable Long scenicSpotId) {
        try {
            List<Map<String, Object>> comments = commentService.getCommentsWithUserByScenicSpotId(scenicSpotId);
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("data", comments);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "获取评价失败：" + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @GetMapping("/statistics/{scenicSpotId}")
    public ResponseEntity<?> getStatistics(@PathVariable Long scenicSpotId) {
        try {
            CommentStatistics statistics = commentService.getStatistics(scenicSpotId);
            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("data", statistics);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "获取统计失败：" + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<?> replyComment(
            @RequestHeader("Authorization") String token,
            @PathVariable Long id,
            @RequestBody Map<String, String> params) {
        try {
            Long userId = jwtUtils.getUserIdFromToken(token.replace("Bearer ", ""));
            String replyContent = params.get("replyContent");

            boolean success = commentService.replyComment(id, userId, replyContent);

            Map<String, Object> result = new HashMap<>();
            if (success) {
                result.put("success", true);
                result.put("message", "回复成功");
            } else {
                result.put("success", false);
                result.put("message", "回复失败");
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "回复失败：" + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }

    @PutMapping("/{id}/audit")
    public ResponseEntity<?> auditComment(
            @PathVariable Long id,
            @RequestBody Map<String, String> params) {
        try {
            String status = params.get("status");
            boolean success = commentService.auditComment(id, status);

            Map<String, Object> result = new HashMap<>();
            if (success) {
                result.put("success", true);
                result.put("message", "审核成功");
            } else {
                result.put("success", false);
                result.put("message", "审核失败");
            }
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "审核失败：" + e.getMessage());
            return ResponseEntity.badRequest().body(result);
        }
    }
}
