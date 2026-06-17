package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Hotel;
import com.travel.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hotel")
public class HotelController {

    @Autowired
    private HotelService hotelService;

    @GetMapping("/list")
    public Result list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Hotel> hotels = hotelService.findByCondition(keyword, region, type, sort, page, size);
        long total = hotelService.countByCondition(keyword, region, type);
        return Result.success(hotels, total);
    }

    @GetMapping("/detail/{id}")
    public Result detail(@PathVariable Long id) {
        return Result.success(hotelService.getById(id));
    }

    @GetMapping("/recommended")
    public Result getRecommended(@RequestParam(defaultValue = "5") Integer limit) {
        return Result.success(hotelService.getRecommendedByRating(limit));
    }

    @PostMapping("/increment-review/{id}")
    public Result incrementReviewCount(@PathVariable Long id) {
        hotelService.incrementReviewCount(id);
        return Result.success();
    }

    @GetMapping("/search")
    public Result search(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return Result.success(hotelService.search(keyword, page, size));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public Result add(@RequestBody Hotel hotel) {
        return hotelService.save(hotel) ? Result.success() : Result.error("添加失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public Result update(@RequestBody Hotel hotel) {
        return hotelService.updateById(hotel) ? Result.success() : Result.error("更新失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public Result delete(@PathVariable Long id) {
        return hotelService.removeById(id) ? Result.success() : Result.error("删除失败");
    }
}