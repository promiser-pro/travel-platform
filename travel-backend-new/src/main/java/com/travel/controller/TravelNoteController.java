package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.TravelNote;
import com.travel.service.TravelNoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/travel-note")
public class TravelNoteController {

    @Autowired
    private TravelNoteService travelNoteService;

    @PostMapping("/create")
    public Result createTravelNote(@RequestBody TravelNote travelNote) {
        boolean success = travelNoteService.save(travelNote);
        return success ? Result.success() : Result.error("创建失败");
    }

    @GetMapping("/list")
    public Result getTravelNotes(@RequestParam(required = false) String region, @RequestParam(required = false) String tag, @RequestParam int page, @RequestParam int pageSize) {
        List<TravelNote> travelNotes = travelNoteService.getTravelNotesByCondition(region, tag, page, pageSize);
        long total = travelNoteService.countTravelNotesByCondition(region, tag);
        return Result.success(travelNotes, total);
    }

    @GetMapping("/get/{id}")
    public Result getTravelNoteById(@PathVariable Long id) {
        TravelNote travelNote = travelNoteService.getTravelNoteById(id);
        travelNoteService.incrementViews(id);
        return Result.success(travelNote);
    }

    @PostMapping("/like/{id}")
    public Result likeTravelNote(@PathVariable Long id) {
        boolean success = travelNoteService.incrementLikes(id);
        return success ? Result.success() : Result.error("操作失败");
    }

    @GetMapping("/recommended")
    public Result getRecommendedTravelNotes(@RequestParam int limit) {
        List<TravelNote> travelNotes = travelNoteService.getRecommendedTravelNotes(limit);
        return Result.success(travelNotes);
    }

    @GetMapping("/hot")
    public Result getHotTravelNotes(@RequestParam int limit) {
        List<TravelNote> travelNotes = travelNoteService.getHotTravelNotes(limit);
        return Result.success(travelNotes);
    }
}
