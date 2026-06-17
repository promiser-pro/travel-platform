package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Qa;
import com.travel.mapper.QaMapper;
import com.travel.service.QaService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QaServiceImpl extends ServiceImpl<QaMapper, Qa> implements QaService {

    @Override
    public List<Qa> getQasByCondition(String keyword, int page, int pageSize) {
        QueryWrapper<Qa> wrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like("title", keyword).or().like("content", keyword);
        }
        wrapper.eq("status", "published");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public long countQasByCondition(String keyword) {
        QueryWrapper<Qa> wrapper = new QueryWrapper<>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like("title", keyword).or().like("content", keyword);
        }
        wrapper.eq("status", "published");
        return count(wrapper);
    }

    @Override
    public Qa getQaById(Long id) {
        return getById(id);
    }

    @Override
    public boolean incrementViews(Long id) {
        Qa qa = getById(id);
        if (qa != null) {
            qa.setViews(qa.getViews() + 1);
            return updateById(qa);
        }
        return false;
    }

    @Override
    public boolean incrementAnswers(Long id) {
        Qa qa = getById(id);
        if (qa != null) {
            qa.setAnswers(qa.getAnswers() + 1);
            return updateById(qa);
        }
        return false;
    }

    @Override
    public boolean acceptAnswer(Long qaId, Long answerId) {
        Qa qa = getById(qaId);
        if (qa != null) {
            qa.setAcceptedAnswerId(answerId);
            return updateById(qa);
        }
        return false;
    }

    @Override
    public List<Qa> getRecommendedQas(int limit) {
        QueryWrapper<Qa> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "published");
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + limit));
    }

    @Override
    public List<Qa> getHotQas(int limit) {
        QueryWrapper<Qa> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "published");
        wrapper.orderByDesc("views");
        return list(wrapper.last("LIMIT " + limit));
    }

    @Override
    public List<Qa> getUnansweredQas(int limit) {
        QueryWrapper<Qa> wrapper = new QueryWrapper<>();
        wrapper.eq("status", "published");
        wrapper.eq("answers", 0);
        wrapper.orderByDesc("created_at");
        return list(wrapper.last("LIMIT " + limit));
    }
}
