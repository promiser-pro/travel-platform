package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.TraveledCity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TraveledCityMapper extends BaseMapper<TraveledCity> {
    
    @Select("SELECT tc.* FROM traveled_city tc WHERE tc.user_id = #{userId} ORDER BY tc.travel_count DESC")
    List<TraveledCity> findByUserId(Long userId);
    
    @Select("SELECT DISTINCT city_name FROM traveled_city WHERE user_id = #{userId}")
    List<String> findCityNamesByUserId(Long userId);
}
