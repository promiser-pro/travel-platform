package com.travel.controller;

import com.travel.entity.Answer;
import com.travel.service.AnswerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.travel.common.Result;

@RestController
@RequestMapping("/api/answer")
public class AnswerController {

    @Autowired
    private AnswerService answerService;

    @PostMapping("/add")
    public Result addAnswer(@RequestBody Answer answer) {
        boolean success = answerService.addAnswer(answer);
        return success ? Result.success() : Result.error("回答失败");
    }

    @GetMapping("/qa/{id}")
    public Result getAnswersByQaId(@PathVariable Long id, @RequestParam int page, @RequestParam int pageSize) {
        List<Answer> answers = answerService.getAnswersByQaId(id, page, pageSize);
        long total = answerService.countAnswersByQaId(id);
        return Result.success(answers, total);
    }

    @PostMapping("/like/{id}")
    public Result likeAnswer(@PathVariable Long id) {
        boolean success = answerService.incrementLikes(id);
        return success ? Result.success() : Result.error("操作失败");
    }

    @PostMapping("/accept/{id}")
    public Result acceptAnswer(@PathVariable Long id) {
        boolean success = answerService.acceptAnswer(id);
        return success ? Result.success() : Result.error("操作失败");
    }

    @DeleteMapping("/delete/{id}")
    public Result deleteAnswer(@PathVariable Long id) {
        boolean success = answerService.deleteAnswer(id);
        return success ? Result.success() : Result.error("删除失败");
    }
}
