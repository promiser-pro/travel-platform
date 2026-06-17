package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Post;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 游记Mapper接口
 */
public interface PostMapper extends BaseMapper<Post> {
    
    /**
     * 分页查询已发布的游记列表
     */
    Page<Post> selectPublishedPosts(Page<Post> page, 
                                     @Param("sortBy") String sortBy);
    
    /**
     * 根据ID查询游记详情（包含作者信息）
     */
    Post selectPostDetail(@Param("id") Long id);
    
    /**
     * 增加浏览次数
     */
    @Update("UPDATE posts SET view_count = view_count + 1 WHERE id = #{id}")
    int incrementViewCount(@Param("id") Long id);
    
    /**
     * 更新点赞数
     */
    @Update("UPDATE posts SET likes = likes + #{delta} WHERE id = #{id}")
    int updateLikes(@Param("id") Long id, @Param("delta") int delta);
    
    /**
     * 更新评论数
     */
    @Update("UPDATE posts SET comments_count = comments_count + #{delta} WHERE id = #{id}")
    int updateCommentsCount(@Param("id") Long id, @Param("delta") int delta);
    
    /**
     * 查询用户的游记列表
     */
    List<Post> selectUserPosts(@Param("userId") Long userId);
    
    /**
     * 查询待审核的游记列表（管理员）
     */
    Page<Post> selectPendingPosts(Page<Post> page);
    
    /**
     * 审核游记
     */
    @Update("UPDATE posts SET status = #{status} WHERE id = #{id}")
    int auditPost(@Param("id") Long id, @Param("status") Integer status);
}
