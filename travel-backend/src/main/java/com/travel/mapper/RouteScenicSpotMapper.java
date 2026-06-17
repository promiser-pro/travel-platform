package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.RouteScenicSpot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface RouteScenicSpotMapper extends BaseMapper<RouteScenicSpot> {
    
    @Select("SELECT route_id FROM route_scenic_spot WHERE scenic_spot_id = #{scenicSpotId}")
    List<Long> findRouteIdsByScenicSpotId(@Param("scenicSpotId") Long scenicSpotId);
    
    @Select("SELECT scenic_spot_id FROM route_scenic_spot WHERE route_id = #{routeId} ORDER BY day_index, visit_order")
    List<Long> findScenicSpotIdsByRouteId(@Param("routeId") Long routeId);
}
