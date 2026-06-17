package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 景区地图实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("scenic_map")
public class ScenicMap implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 景点ID
     */
    private Long scenicId;

    /**
     * 地图名称
     */
    private String name;

    /**
     * 地图图片URL
     */
    private String mapUrl;

    /**
     * 地图中心点经度
     */
    private Double centerLng;

    /**
     * 地图中心点纬度
     */
    private Double centerLat;

    /**
     * 地图缩放级别
     */
    private Integer zoom;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

    /**
     * 更新时间
     */
    private LocalDateTime updateTime;

}