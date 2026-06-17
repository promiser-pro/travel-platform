package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.UserTravelStats;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserTravelStatsMapper extends BaseMapper<UserTravelStats> {
    
    @Select("SELECT * FROM user_travel_stats WHERE user_id = #{userId}")
    UserTravelStats findByUserId(Long userId);
}
