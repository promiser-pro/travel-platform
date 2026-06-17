package com.travel.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 游记评论实体类
 */
@Data
@TableName("post_comments")
public class PostComment {
    
    @TableId(type = IdType.AUTO)
    private Long id;
    
    /**
     * 游记ID
     */
    private Long postId;
    
    /**
     * 评论者ID
     */
    private Long userId;
    
    /**
     * 评论内容
     */
    private String content;
    
    /**
     * 父评论ID（支持二级回复）
     */
    private Long parentId;
    
    /**
     * 评论时间
     */
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    // 非数据库字段
    @TableField(exist = false)
    private String authorName;
    
    @TableField(exist = false)
    private String authorAvatar;
    
    @TableField(exist = false)
    private List<PostComment> replies;
}
