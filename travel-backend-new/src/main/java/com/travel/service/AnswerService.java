package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Answer;

import java.util.List;

public interface AnswerService extends IService<Answer> {
    List<Answer> getAnswersByQaId(Long qaId, int page, int pageSize);
    Answer getAnswerById(Long id);
    boolean addAnswer(Answer answer);
    boolean deleteAnswer(Long id);
    boolean incrementLikes(Long id);
    boolean incrementComments(Long id);
    boolean acceptAnswer(Long id);
    long countAnswersByQaId(Long qaId);
}
