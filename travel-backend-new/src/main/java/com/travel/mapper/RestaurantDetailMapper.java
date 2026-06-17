package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.RestaurantDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface RestaurantDetailMapper extends BaseMapper<RestaurantDetail> {

    @Select("SELECT rd.* FROM restaurant_details rd " +
            "JOIN products p ON rd.product_id = p.id " +
            "WHERE p.city = #{city}")
    List<RestaurantDetail> selectByCity(@Param("city") String city);

    @Select("SELECT rd.* FROM restaurant_details rd " +
            "WHERE rd.cuisine_type = #{cuisineType}")
    List<RestaurantDetail> selectByCuisineType(@Param("cuisineType") String cuisineType);

    @Select("SELECT rd.* FROM restaurant_details rd " +
            "WHERE rd.product_id = #{productId}")
    RestaurantDetail selectByProductId(@Param("productId") Long productId);

    @Select("SELECT rd.* FROM restaurant_details rd " +
            "WHERE rd.product_id = #{productId}")
    RestaurantDetail getRestaurantDetailByProductId(@Param("productId") Long productId);

    @Select("SELECT DISTINCT cuisine_type FROM restaurant_details " +
            "WHERE cuisine_type IS NOT NULL ORDER BY cuisine_type")
    List<String> selectAllCuisineTypes();
}
