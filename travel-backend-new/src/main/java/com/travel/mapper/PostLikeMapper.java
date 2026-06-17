package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.PostLike;
import org.apache.ibatis.annotations.Param;

/**
 * 游记点赞记录Mapper接口
 */
public interface PostLikeMapper extends BaseMapper<PostLike> {
    
    /**
     * 检查用户是否已点赞
     */
    int checkUserLiked(@Param("postId") Long postId, @Param("userId") Long userId);
    
    /**
     * 删除点赞记录
     */
    int deleteByPostIdAndUserId(@Param("postId") Long postId, @Param("userId") Long userId);
    
    /**
     * 删除游记的所有点赞记录
     */
    int deleteByPostId(@Param("postId") Long postId);
}
