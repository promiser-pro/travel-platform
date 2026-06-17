package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.extension.handlers.JacksonTypeHandler;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

@Data
@TableName(value = "travel_routes", autoResultMap = true)
public class TravelRoute {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String name;
    
    private String slug;
    
    @com.baomidou.mybatisplus.annotation.TableField(typeHandler = JacksonTypeHandler.class)
    private List<Long> attractionIds;
    
    private Long primaryAttractionId;
    
    private Integer durationDays;
    
    private Integer durationNights;
    
    private String difficultyLevel;
    
    private BigDecimal priceAdult;
    
    private BigDecimal priceChild;
    
    private String priceInclude;
    
    private String priceExclude;
    
    private String shortDescription;
    
    private String fullDescription;
    
    @com.baomidou.mybatisplus.annotation.TableField(typeHandler = JacksonTypeHandler.class)
    private List<String> highlights;
    
    @com.baomidou.mybatisplus.annotation.TableField(typeHandler = JacksonTypeHandler.class)
    private Object itinerary;
    
    @com.baomidou.mybatisplus.annotation.TableField(typeHandler = JacksonTypeHandler.class)
    private List<String> targetAudience;
    
    private String suitableFor;
    
    private String bestSeason;
    
    private String bestTime;
    
    private String coverImage;
    
    @com.baomidou.mybatisplus.annotation.TableField(typeHandler = JacksonTypeHandler.class)
    private List<String> images;
    
    private String videoUrl;
    
    private BigDecimal rating;
    
    private Integer reviewCount;
    
    private Integer soldCount;
    
    private String status;
    
    private Boolean isFeatured;
    
    private Integer displayOrder;
    
    private Date createdAt;
    
    private Date updatedAt;
}
