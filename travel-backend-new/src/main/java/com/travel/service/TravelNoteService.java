package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.TravelNote;

import java.util.List;

public interface TravelNoteService extends IService<TravelNote> {
    List<TravelNote> getTravelNotesByCondition(String region, String tag, int page, int pageSize);
    long countTravelNotesByCondition(String region, String tag);
    TravelNote getTravelNoteById(Long id);
    boolean incrementViews(Long id);
    boolean incrementLikes(Long id);
    boolean incrementComments(Long id);
    List<TravelNote> getRecommendedTravelNotes(int limit);
    List<TravelNote> getHotTravelNotes(int limit);
}
