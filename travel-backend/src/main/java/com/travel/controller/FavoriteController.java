package com.travel.controller;

import com.travel.entity.Favorite;
import com.travel.service.FavoriteService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorite")
public class FavoriteController {

    @Autowired
    private FavoriteService favoriteService;

    @PostMapping("/add")
    public Favorite addFavorite(@RequestBody Map<String, Object> params, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        Long scenicSpotId = params.containsKey("scenicSpotId") ? Long.valueOf(params.get("scenicSpotId").toString()) : null;
        Long routeId = params.containsKey("routeId") ? Long.valueOf(params.get("routeId").toString()) : null;
        Long hotelId = params.containsKey("hotelId") ? Long.valueOf(params.get("hotelId").toString()) : null;
        Long foodId = params.containsKey("foodId") ? Long.valueOf(params.get("foodId").toString()) : null;
        return favoriteService.addFavorite(userId, scenicSpotId, routeId, hotelId, foodId);
    }

    @DeleteMapping("/remove/{id}")
    public boolean removeFavorite(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return favoriteService.removeFavorite(id, userId);
    }

    @GetMapping("/list")
    public List<Favorite> getFavorites(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return favoriteService.getFavoritesByUserId(userId);
    }

    @GetMapping("/check")
    public boolean checkFavorite(@RequestParam(required = false) Long scenicSpotId,
                               @RequestParam(required = false) Long routeId,
                               @RequestParam(required = false) Long hotelId,
                               @RequestParam(required = false) Long foodId,
                               HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return favoriteService.isFavorited(userId, scenicSpotId, routeId, hotelId, foodId);
    }
}
