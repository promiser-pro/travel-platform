package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Comment;

import java.util.List;

public interface CommentService extends IService<Comment> {
    List<Comment> getCommentsByScenicSpotId(Long scenicSpotId, int page, int pageSize);
    List<Comment> getCommentsByHotelId(Long hotelId, int page, int pageSize);
    List<Comment> getCommentsByRouteId(Long routeId, int page, int pageSize);
    List<Comment> getCommentsByTravelNoteId(Long travelNoteId, int page, int pageSize);
    List<Comment> getCommentsByUserId(Long userId, int page, int pageSize);
    List<Comment> getRepliesByParentId(Long parentId, int page, int pageSize);
    boolean addComment(Comment comment);
    boolean deleteComment(Long id);
    long countCommentsByScenicSpotId(Long scenicSpotId);
    long countCommentsByHotelId(Long hotelId);
    long countCommentsByRouteId(Long routeId);
    long countCommentsByTravelNoteId(Long travelNoteId);
    long countCommentsByUserId(Long userId);
}
