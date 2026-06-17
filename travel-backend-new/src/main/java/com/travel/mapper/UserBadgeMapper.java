package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.UserBadge;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface UserBadgeMapper extends BaseMapper<UserBadge> {
    
    @Select("SELECT * FROM user_badge WHERE user_id = #{userId} ORDER BY earned_at DESC")
    List<UserBadge> findByUserId(Long userId);
    
    @Select("SELECT * FROM user_badge WHERE user_id = #{userId} AND badge_code = #{badgeCode}")
    UserBadge findByUserAndCode(Long userId, String badgeCode);
    
    @Select("SELECT COUNT(*) FROM user_badge WHERE user_id = #{userId}")
    Integer countByUserId(Long userId);
    
    @Select("SELECT SUM(badge_points) FROM user_badge WHERE user_id = #{userId}")
    Integer sumPointsByUserId(Long userId);
}
