package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Answer;
import com.travel.mapper.AnswerMapper;
import com.travel.service.AnswerService;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class AnswerServiceImpl extends ServiceImpl<AnswerMapper, Answer> implements AnswerService {

    @Override
    public List<Answer> getAnswersByQaId(Long qaId, int page, int pageSize) {
        QueryWrapper<Answer> wrapper = new QueryWrapper<>();
        wrapper.eq("qa_id", qaId);
        wrapper.eq("status", "approved");
        wrapper.orderByDesc("is_accepted").orderByDesc("likes").orderByAsc("created_at");
        return list(wrapper.last("LIMIT " + (page - 1) * pageSize + "," + pageSize));
    }

    @Override
    public Answer getAnswerById(Long id) {
        return getById(id);
    }

    @Override
    public boolean addAnswer(Answer answer) {
        answer.setLikes(0);
        answer.setComments(0);
        answer.setIsAccepted(false);
        answer.setStatus("approved");
        answer.setCreatedAt(new Date());
        answer.setUpdatedAt(new Date());
        return save(answer);
    }

    @Override
    public boolean deleteAnswer(Long id) {
        return removeById(id);
    }

    @Override
    public boolean incrementLikes(Long id) {
        Answer answer = getById(id);
        if (answer != null) {
            answer.setLikes(answer.getLikes() + 1);
            return updateById(answer);
        }
        return false;
    }

    @Override
    public boolean incrementComments(Long id) {
        Answer answer = getById(id);
        if (answer != null) {
            answer.setComments(answer.getComments() + 1);
            return updateById(answer);
        }
        return false;
    }

    @Override
    public boolean acceptAnswer(Long id) {
        Answer answer = getById(id);
        if (answer != null) {
            answer.setIsAccepted(true);
            return updateById(answer);
        }
        return false;
    }

    @Override
    public long countAnswersByQaId(Long qaId) {
        QueryWrapper<Answer> wrapper = new QueryWrapper<>();
        wrapper.eq("qa_id", qaId);
        wrapper.eq("status", "approved");
        return count(wrapper);
    }
}
