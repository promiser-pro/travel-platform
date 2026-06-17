package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Comment;
import com.travel.mapper.CommentMapper;
import com.travel.service.CommentService;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class CommentServiceImpl extends ServiceImpl<CommentMapper, Comment> implements CommentService {

    @Override
    public List<Comment> getCommentsByScenicSpotId(Long scenicSpotId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("scenic_spot_id", scenicSpotId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public List<Comment> getCommentsByHotelId(Long hotelId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("hotel_id", hotelId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public List<Comment> getCommentsByRouteId(Long routeId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("route_id", routeId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public List<Comment> getCommentsByTravelNoteId(Long travelNoteId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("travel_note_id", travelNoteId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public List<Comment> getRepliesByParentId(Long parentId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("parent_id", parentId);
        wrapper.eq("status", "approved");
        wrapper.orderByAsc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public boolean addComment(Comment comment) {
        comment.setStatus("approved");
        comment.setCreatedAt(new Date());
        comment.setUpdatedAt(new Date());
        return save(comment);
    }

    @Override
    public boolean deleteComment(Long id) {
        return removeById(id);
    }

    @Override
    public long countCommentsByScenicSpotId(Long scenicSpotId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("scenic_spot_id", scenicSpotId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }

    @Override
    public long countCommentsByHotelId(Long hotelId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("hotel_id", hotelId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }

    @Override
    public long countCommentsByRouteId(Long routeId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("route_id", routeId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }

    @Override
    public long countCommentsByTravelNoteId(Long travelNoteId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("travel_note_id", travelNoteId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }

    @Override
    public List<Comment> getCommentsByUserId(Long userId, int page, int pageSize) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public long countCommentsByUserId(Long userId) {
        QueryWrapper<Comment> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId);
        wrapper.eq("parent_id", 0);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }
}
