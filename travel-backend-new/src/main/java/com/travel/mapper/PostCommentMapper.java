package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.PostComment;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 游记评论Mapper接口
 */
public interface PostCommentMapper extends BaseMapper<PostComment> {
    
    /**
     * 查询游记的评论列表（包含作者信息）
     */
    List<PostComment> selectCommentsByPostId(@Param("postId") Long postId);
    
    /**
     * 查询一级评论（不包含回复）
     */
    List<PostComment> selectParentComments(@Param("postId") Long postId);
    
    /**
     * 查询某条评论的回复
     */
    List<PostComment> selectRepliesByParentId(@Param("parentId") Long parentId);
    
    /**
     * 删除游记的所有评论
     */
    int deleteByPostId(@Param("postId") Long postId);
}
