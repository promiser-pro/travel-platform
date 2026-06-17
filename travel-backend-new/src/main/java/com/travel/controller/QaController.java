package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Qa;
import com.travel.service.QaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/qa")
public class QaController {

    @Autowired
    private QaService qaService;

    @PostMapping("/create")
    public Result createQa(@RequestBody Qa qa) {
        boolean success = qaService.save(qa);
        return success ? Result.success() : Result.error("创建失败");
    }

    @GetMapping("/list")
    public Result getQas(@RequestParam(required = false) String keyword, @RequestParam int page, @RequestParam int pageSize) {
        List<Qa> qas = qaService.getQasByCondition(keyword, page, pageSize);
        long total = qaService.countQasByCondition(keyword);
        return Result.success(qas, total);
    }

    @GetMapping("/get/{id}")
    public Result getQaById(@PathVariable Long id) {
        Qa qa = qaService.getQaById(id);
        qaService.incrementViews(id);
        return Result.success(qa);
    }

    @PostMapping("/accept/{qaId}/{answerId}")
    public Result acceptAnswer(@PathVariable Long qaId, @PathVariable Long answerId) {
        boolean success = qaService.acceptAnswer(qaId, answerId);
        return success ? Result.success() : Result.error("操作失败");
    }

    @GetMapping("/recommended")
    public Result getRecommendedQas(@RequestParam int limit) {
        List<Qa> qas = qaService.getRecommendedQas(limit);
        return Result.success(qas);
    }

    @GetMapping("/hot")
    public Result getHotQas(@RequestParam int limit) {
        List<Qa> qas = qaService.getHotQas(limit);
        return Result.success(qas);
    }

    @GetMapping("/unanswered")
    public Result getUnansweredQas(@RequestParam int limit) {
        List<Qa> qas = qaService.getUnansweredQas(limit);
        return Result.success(qas);
    }
}
