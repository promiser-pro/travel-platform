package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("user_footprint")
public class UserFootprint {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String attractionName;
    private String attractionSlug;
    private String province;
    private String city;
    private Double latitude;
    private Double longitude;
    private LocalDateTime visitDate;
    private Integer travelMiles;
    private String notes;
    private Integer rating;
    private String photos;
    private LocalDateTime createdAt;
}
