package com.travel.controller;

import com.travel.entity.ApiResponse;
import com.travel.entity.ScenicSpot;
import com.travel.service.ScenicSpotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ScenicSpotService scenicSpotService;

    @GetMapping
    public ApiResponse<Map<String, Object>> getProducts(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String type) {
        
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> products = new ArrayList<>();
        
        List<ScenicSpot> spots = scenicSpotService.list();
        
        for (ScenicSpot spot : spots) {
            Map<String, Object> product = convertToProduct(spot);
            if (type == null || type.isEmpty() || type.equals(product.get("type"))) {
                products.add(product);
            }
        }
        
        int start = (page - 1) * size;
        int end = Math.min(start + size, products.size());
        List<Map<String, Object>> pagedProducts = start < products.size() 
            ? products.subList(start, end) 
            : new ArrayList<>();
        
        result.put("products", pagedProducts);
        result.put("total", products.size());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) products.size() / size));
        
        return ApiResponse.success(result);
    }

    @GetMapping("/hot")
    public ApiResponse<List<Map<String, Object>>> getHotProducts(
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "6") Integer limit) {
        
        List<Map<String, Object>> hotProducts = new ArrayList<>();
        List<ScenicSpot> spots = scenicSpotService.getRecommendedByViewCount(limit * 2);
        
        for (ScenicSpot spot : spots) {
            Map<String, Object> product = convertToProduct(spot);
            if (type == null || type.isEmpty() || type.equals(product.get("type"))) {
                hotProducts.add(product);
                if (hotProducts.size() >= limit) break;
            }
        }
        
        if (hotProducts.isEmpty()) {
            hotProducts = getDefaultHotProducts(type, limit);
        }
        
        return ApiResponse.success(hotProducts);
    }

    @GetMapping("/domestic-attractions")
    public ApiResponse<List<Map<String, Object>>> getDomesticAttractions(
            @RequestParam(defaultValue = "6") Integer limit) {
        
        List<Map<String, Object>> attractions = new ArrayList<>();
        List<ScenicSpot> spots = scenicSpotService.getRecommendedByViewCount(limit);
        
        for (ScenicSpot spot : spots) {
            Map<String, Object> product = convertToProduct(spot);
            product.put("type", "attraction");
            attractions.add(product);
        }
        
        if (attractions.isEmpty()) {
            attractions = getDefaultDomesticAttractions(limit);
        }
        
        return ApiResponse.success(attractions);
    }

    @GetMapping("/personalized")
    public ApiResponse<List<Map<String, Object>>> getPersonalizedRecommendations(
            @RequestParam(defaultValue = "8") Integer limit,
            @RequestParam(required = false) Long userId) {
        
        List<Map<String, Object>> recommendations = new ArrayList<>();
        List<ScenicSpot> spots = scenicSpotService.getRecommendedByViewCount(limit);
        
        for (ScenicSpot spot : spots) {
            Map<String, Object> product = convertToProduct(spot);
            product.put("recommendReason", generateRecommendReason(spot));
            recommendations.add(product);
        }
        
        if (recommendations.isEmpty()) {
            recommendations = getDefaultPersonalized(limit);
        }
        
        return ApiResponse.success(recommendations);
    }

    private Map<String, Object> convertToProduct(ScenicSpot spot) {
        Map<String, Object> product = new HashMap<>();
        product.put("id", spot.getId());
        product.put("name", spot.getName());
        product.put("slug", spot.getProjectId() != null ? spot.getProjectId() : "spot-" + spot.getId());
        product.put("type", "attraction");
        product.put("coverImage", spot.getImageUrl());
        product.put("cover_image", spot.getImageUrl());
        product.put("price", spot.getPrice());
        product.put("priceStart", spot.getPrice());
        product.put("price_start", spot.getPrice());
        product.put("rating", spot.getRating() != null ? spot.getRating() : new BigDecimal("4.5"));
        product.put("reviewCount", spot.getViewCount() != null ? spot.getViewCount() : 0);
        product.put("review_count", spot.getViewCount() != null ? spot.getViewCount() : 0);
        product.put("province", spot.getRegion());
        product.put("city", spot.getRegion());
        product.put("longitude", spot.getLongitude());
        product.put("latitude", spot.getLatitude());
        product.put("popularity", spot.getViewCount() != null ? spot.getViewCount() : 100);
        product.put("description", spot.getDescription());
        product.put("attractionType", spot.getType() != null ? spot.getType() : "nature");
        return product;
    }

    private String generateRecommendReason(ScenicSpot spot) {
        if (spot.getViewCount() != null && spot.getViewCount() > 100) {
            return "热门景点，超过100人浏览";
        } else if (spot.getRating() != null && spot.getRating().compareTo(new BigDecimal("4.5")) >= 0) {
            return "高评分景点，评分超过4.5";
        }
        return "精选推荐景点";
    }

    private List<Map<String, Object>> getDefaultHotProducts(String type, int limit) {
        List<Map<String, Object>> defaults = new ArrayList<>();
        String[][] defaultData = {
            {"故宫博物院", "beijing-palace-museum", "attraction", "北京市", "116.397", "39.916", "60", "4.8"},
            {"西湖风景区", "hangzhou-west-lake", "attraction", "浙江省", "120.153", "30.287", "0", "4.7"},
            {"张家界国家森林公园", "zhangjiajie-forest-park", "attraction", "湖南省", "110.479", "29.327", "225", "4.6"},
            {"九寨沟风景区", "jiuzhaigou-valley", "attraction", "四川省", "103.918", "33.268", "169", "4.8"},
            {"黄山风景区", "huangshan-mountain", "attraction", "安徽省", "118.169", "30.139", "190", "4.7"},
            {"桂林漓江", "guilin-li-river", "attraction", "广西省", "110.290", "25.274", "210", "4.6"}
        };
        
        for (int i = 0; i < Math.min(limit, defaultData.length); i++) {
            String[] data = defaultData[i];
            Map<String, Object> product = new HashMap<>();
            product.put("id", (long) (i + 1));
            product.put("name", data[0]);
            product.put("slug", data[1]);
            product.put("type", data[2]);
            product.put("province", data[3]);
            product.put("longitude", Double.parseDouble(data[4]));
            product.put("latitude", Double.parseDouble(data[5]));
            product.put("price", new BigDecimal(data[6]));
            product.put("priceStart", new BigDecimal(data[6]));
            product.put("rating", new BigDecimal(data[7]));
            product.put("reviewCount", 1000 + i * 100);
            product.put("popularity", 200 - i * 10);
            defaults.add(product);
        }
        return defaults;
    }

    private List<Map<String, Object>> getDefaultDomesticAttractions(int limit) {
        return getDefaultHotProducts("attraction", limit);
    }

    private List<Map<String, Object>> getDefaultPersonalized(int limit) {
        List<Map<String, Object>> defaults = getDefaultHotProducts(null, limit);
        String[] reasons = {
            "根据您的浏览历史推荐",
            "热门景点推荐",
            "高评分景点推荐",
            "当季热门推荐",
            "用户好评推荐",
            "精选景点推荐",
            "人气景点推荐",
            "必游景点推荐"
        };
        for (int i = 0; i < defaults.size(); i++) {
            defaults.get(i).put("recommendReason", reasons[i % reasons.length]);
        }
        return defaults;
    }
}
