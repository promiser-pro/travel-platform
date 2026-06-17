package com.travel.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class Product {
    private Long id;
    private String type; // attraction, hotel, restaurant
    private String name;
    private String slug;
    
    @JsonProperty("cover_image")
    private String coverImage;
    
    private String city;
    private String country; // 所属国家
    private String region; // 国内/国外标识：domestic 或 international
    private Double rating;
    
    @JsonProperty("review_count")
    private Integer reviewCount;
    
    @JsonProperty("price_start")
    private Double priceStart;
    
    private List<String> tags;
    private Integer status; // 1=上架 0=下架
    private Integer stock; // 库存数量
    
    @JsonProperty("sold_count")
    private Integer soldCount; // 已售数量
    
    private Integer version; // 版本号，用于乐观锁
    
    @JsonProperty("created_at")
    private LocalDateTime createdAt;
    
    @JsonProperty("updated_at")
    private LocalDateTime updatedAt;
}
