package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Route;
import com.travel.entity.dto.RouteRecommendationDTO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface RouteMapper extends BaseMapper<Route> {
    
    @Select("<script>" +
            "SELECT r.* FROM route r " +
            "INNER JOIN route_scenic_spot rss ON r.id = rss.route_id " +
            "WHERE rss.scenic_spot_id = #{scenicSpotId} " +
            "ORDER BY r.rating DESC, r.view_count DESC " +
            "LIMIT #{limit}" +
            "</script>")
    List<Route> findRoutesByScenicSpotId(@Param("scenicSpotId") Long scenicSpotId, @Param("limit") Integer limit);
    
    @Select("<script>" +
            "SELECT DISTINCT r.* FROM route r " +
            "WHERE r.region = #{region} " +
            "AND r.id NOT IN (SELECT route_id FROM route_scenic_spot WHERE scenic_spot_id = #{scenicSpotId}) " +
            "ORDER BY r.rating DESC, r.view_count DESC " +
            "LIMIT #{limit}" +
            "</script>")
    List<Route> findRelatedRoutesByRegion(@Param("scenicSpotId") Long scenicSpotId, @Param("region") String region, @Param("limit") Integer limit);
    
    @Select("<script>" +
            "SELECT DISTINCT r.* FROM route r " +
            "WHERE r.type = #{type} " +
            "AND r.id NOT IN (SELECT route_id FROM route_scenic_spot WHERE scenic_spot_id = #{scenicSpotId}) " +
            "ORDER BY r.rating DESC, r.view_count DESC " +
            "LIMIT #{limit}" +
            "</script>")
    List<Route> findRelatedRoutesByType(@Param("scenicSpotId") Long scenicSpotId, @Param("type") String type, @Param("limit") Integer limit);
}
