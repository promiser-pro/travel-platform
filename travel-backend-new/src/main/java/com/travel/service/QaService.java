package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Qa;

import java.util.List;

public interface QaService extends IService<Qa> {
    List<Qa> getQasByCondition(String keyword, int page, int pageSize);
    long countQasByCondition(String keyword);
    Qa getQaById(Long id);
    boolean incrementViews(Long id);
    boolean incrementAnswers(Long id);
    boolean acceptAnswer(Long qaId, Long answerId);
    List<Qa> getRecommendedQas(int limit);
    List<Qa> getHotQas(int limit);
    List<Qa> getUnansweredQas(int limit);
}
