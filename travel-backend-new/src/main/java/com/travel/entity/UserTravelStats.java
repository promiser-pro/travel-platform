package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("user_travel_stats")
public class UserTravelStats {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Integer totalCities;
    private Integer totalProvinces;
    private Integer totalAttractions;
    private Integer totalMiles;
    private Integer totalDays;
    private Integer userLevel;
    private Integer currentExp;
    private Integer nextLevelExp;
    private String title;
    private LocalDateTime updatedAt;
}
