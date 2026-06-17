package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.TravelNote;
import com.travel.mapper.TravelNoteMapper;
import com.travel.service.NoteProcessingService;
import com.travel.service.TravelNoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TravelNoteServiceImpl extends ServiceImpl<TravelNoteMapper, TravelNote> implements TravelNoteService {

    @Autowired
    private NoteProcessingService noteProcessingService;

    @Override
    public List<TravelNote> getTravelNotesByCondition(String region, String tag, int page, int pageSize) {
        QueryWrapper<TravelNote> wrapper = new QueryWrapper<>();
        if (region != null && !region.isEmpty()) {
            wrapper.like("tags", region);
        }
        if (tag != null && !tag.isEmpty()) {
            wrapper.like("tags", tag);
        }
        wrapper.eq("status", "published");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public long countTravelNotesByCondition(String region, String tag) {
        QueryWrapper<TravelNote> wrapper = new QueryWrapper<>();
        if (region != null && !region.isEmpty()) {
            wrapper.like("tags", region);
        }
        if (tag != null && !tag.isEmpty()) {
            wrapper.like("tags", tag);
        }
        wrapper.eq("status", "published");
        return count(wrapper);
    }

    @Override
    public TravelNote getTravelNoteById(Long id) {
        return getById(id);
    }

    @Override
    public boolean incrementViews(Long id) {
        TravelNote travelNote = getById(id);
        if (travelNote != null) {
            travelNote.setViews(travelNote.getViews() + 1);
            return updateById(travelNote);
        }
        return false;
    }

    @Override
    public boolean incrementLikes(Long id) {
        TravelNote travelNote = getById(id);
        if (travelNote != null) {
            travelNote.setLikes(travelNote.getLikes() + 1);
            return updateById(travelNote);
        }
        return false;
    }

    @Override
    public boolean incrementComments(Long id) {
        TravelNote travelNote = getById(id);
        if (travelNote != null) {
            travelNote.setComments(travelNote.getComments() + 1);
            return updateById(travelNote);
        }
        return false;
    }

    @Override
    public List<TravelNote> getRecommendedTravelNotes(int limit) {
        QueryWrapper<TravelNote> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "published");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + limit));
    }

    @Override
    public List<TravelNote> getHotTravelNotes(int limit) {
        QueryWrapper<TravelNote> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "published");
        wrapper.orderByDesc("views");
        return list(wrapper.last("LIMIT " + limit));
    }

    @Override
    public boolean save(TravelNote travelNote) {
        boolean result = super.save(travelNote);
        if (result) {
            // 处理新笔记，补全餐饮和酒店实体信息
            noteProcessingService.processNewNote(travelNote);
        }
        return result;
    }
}
