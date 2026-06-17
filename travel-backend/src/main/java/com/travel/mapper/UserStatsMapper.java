package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.UserStats;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserStatsMapper extends BaseMapper<UserStats> {
    
    @Select("SELECT * FROM user_stats WHERE user_id = #{userId}")
    UserStats findByUserId(Long userId);
    
    @Select("SELECT * FROM user_stats ORDER BY province_count DESC LIMIT #{limit}")
    List<UserStats> findTopByProvinces(@Param("limit") int limit);
    
    @Select("SELECT * FROM user_stats ORDER BY city_count DESC LIMIT #{limit}")
    List<UserStats> findTopByCities(@Param("limit") int limit);
    
    @Select("SELECT * FROM user_stats ORDER BY spot_count DESC LIMIT #{limit}")
    List<UserStats> findTopBySpots(@Param("limit") int limit);
    
    default List<UserStats> findTopByOrderByField(String type, int limit) {
        switch (type) {
            case "provinces":
                return findTopByProvinces(limit);
            case "spots":
                return findTopBySpots(limit);
            case "cities":
            default:
                return findTopByCities(limit);
        }
    }
}
