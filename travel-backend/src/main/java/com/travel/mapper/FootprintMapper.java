package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Footprint;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface FootprintMapper extends BaseMapper<Footprint> {
    
    @Select("SELECT DISTINCT province FROM footprint WHERE user_id = #{userId}")
    List<String> findVisitedProvinces(Long userId);
    
    @Select("SELECT COUNT(*) FROM footprint WHERE user_id = #{userId}")
    int countByUserId(Long userId);
    
    @Select("SELECT COUNT(DISTINCT province) FROM footprint WHERE user_id = #{userId}")
    int countProvincesByUserId(Long userId);
    
    @Select("SELECT COUNT(DISTINCT city) FROM footprint WHERE user_id = #{userId}")
    int countCitiesByUserId(Long userId);
}
