package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.UserFootprint;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface UserFootprintMapper extends BaseMapper<UserFootprint> {
    
    @Select("SELECT * FROM user_footprint WHERE user_id = #{userId} ORDER BY visit_date DESC")
    List<UserFootprint> findByUserId(Long userId);
    
    @Select("SELECT COUNT(DISTINCT city) FROM user_footprint WHERE user_id = #{userId}")
    Integer countDistinctCities(Long userId);
    
    @Select("SELECT COUNT(DISTINCT province) FROM user_footprint WHERE user_id = #{userId}")
    Integer countDistinctProvinces(Long userId);
    
    @Select("SELECT SUM(travel_miles) FROM user_footprint WHERE user_id = #{userId}")
    Integer sumTravelMiles(Long userId);
    
    @Select("SELECT * FROM user_footprint WHERE user_id = #{userId} AND attraction_slug = #{slug}")
    UserFootprint findByUserAndSlug(Long userId, String slug);
    
    @Select("SELECT DISTINCT province FROM user_footprint WHERE user_id = #{userId}")
    List<String> findProvincesByUserId(Long userId);
    
    @Select("SELECT DISTINCT city FROM user_footprint WHERE user_id = #{userId}")
    List<String> findCitiesByUserId(Long userId);
}
