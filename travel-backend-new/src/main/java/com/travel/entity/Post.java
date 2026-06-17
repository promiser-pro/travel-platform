package com.travel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 游记实体类
 */
@Data
@TableName("posts")
public class Post {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /**
     * 作者ID
     */
    private Long userId;
    
    /**
     * 标题
     */
    private String title;
    
    /**
     * 富文本内容（HTML）
     */
    private String content;
    
    /**
     * 图片URL数组（JSON格式）
     */
    private String images;
    
    /**
     * 关联的景点ID数组（JSON格式）
     */
    private String locationIds;
    
    /**
     * 点赞数
     */
    private Integer likes;
    
    /**
     * 评论数
     */
    private Integer commentsCount;
    
    /**
     * 浏览次数
     */
    private Integer viewCount;
    
    /**
     * 状态：0-待审核，1-已发布，2-已拒绝
     */
    private Integer status;
    
    /**
     * 发布时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    // 非数据库字段
    @TableField(exist = false)
    private String authorName;
    
    @TableField(exist = false)
    private String authorAvatar;
    
    @TableField(exist = false)
    private Boolean isLiked;
    
    @TableField(exist = false)
    private List<String> imageList;
    
    @TableField(exist = false)
    private List<Long> locationIdList;
}
