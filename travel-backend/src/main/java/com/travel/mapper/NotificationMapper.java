package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Notification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface NotificationMapper extends BaseMapper<Notification> {
    
    @Select("SELECT * FROM notification WHERE user_id = #{userId} ORDER BY created_at DESC LIMIT #{limit} OFFSET #{offset}")
    List<Notification> findByUserId(@Param("userId") Long userId, @Param("limit") int limit, @Param("offset") int offset);
    
    @Select("SELECT * FROM notification WHERE user_id = #{userId} AND type = #{type} ORDER BY created_at DESC")
    List<Notification> findByUserIdAndType(@Param("userId") Long userId, @Param("type") String type);
    
    @Select("SELECT * FROM notification WHERE user_id = #{userId} AND is_read = false ORDER BY created_at DESC")
    List<Notification> findUnreadByUserId(@Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM notification WHERE user_id = #{userId} AND is_read = false")
    int countUnreadByUserId(@Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM notification WHERE user_id = #{userId}")
    int countByUserId(@Param("userId") Long userId);
    
    @Update("UPDATE notification SET is_read = true, read_at = NOW() WHERE id = #{id}")
    int markAsRead(@Param("id") Long id);
    
    @Update("UPDATE notification SET is_read = true, read_at = NOW() WHERE user_id = #{userId} AND is_read = false")
    int markAllAsRead(@Param("userId") Long userId);
    
    @Update("UPDATE notification SET is_read = true, read_at = NOW() WHERE user_id = #{userId} AND type = #{type} AND is_read = false")
    int markTypeAsRead(@Param("userId") Long userId, @Param("type") String type);
}
