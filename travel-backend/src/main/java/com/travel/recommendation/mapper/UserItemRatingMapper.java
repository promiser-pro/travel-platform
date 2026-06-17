package com.travel.recommendation.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.recommendation.entity.UserItemRating;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserItemRatingMapper extends BaseMapper<UserItemRating> {

    @Select("SELECT * FROM user_item_rating WHERE user_id = #{userId} ORDER BY rating DESC")
    List<UserItemRating> selectByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM user_item_rating WHERE user_id = #{userId} AND item_id = #{itemId} AND item_type = #{itemType}")
    UserItemRating selectByUserAndItem(@Param("userId") Long userId, @Param("itemId") Long itemId, @Param("itemType") String itemType);

    @Select("SELECT COUNT(*) FROM user_item_rating WHERE user_id = #{userId}")
    int countByUserId(@Param("userId") Long userId);

    @Select("SELECT DISTINCT user_id FROM user_item_rating")
    List<Long> selectAllUserIds();

    @Select("SELECT DISTINCT item_id FROM user_item_rating WHERE item_type = #{itemType}")
    List<Long> selectAllItemIds(@Param("itemType") String itemType);

    @Select("SELECT * FROM user_item_rating WHERE item_id = #{itemId} AND item_type = #{itemType}")
    List<UserItemRating> selectByItemId(@Param("itemId") Long itemId, @Param("itemType") String itemType);

    @Select("SELECT * FROM user_item_rating WHERE user_id IN (SELECT user_id FROM user_item_rating WHERE item_id = #{itemId} AND item_type = #{itemType})")
    List<UserItemRating> selectByUsersWhoRatedItem(@Param("itemId") Long itemId, @Param("itemType") String itemType);
}
