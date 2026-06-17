package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("traveled_city")
public class TraveledCity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String cityName;
    private Double latitude;
    private Double longitude;
    private Integer travelCount;
    private String lastTravelDate;
    private String province;
}
