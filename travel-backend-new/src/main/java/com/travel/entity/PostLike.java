package com.travel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 游记点赞记录实体类
 */
@Data
@TableName("post_likes")
public class PostLike {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /**
     * 游记ID
     */
    private Long postId;
    
    /**
     * 用户ID
     */
    private Long userId;
    
    /**
     * 点赞时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
