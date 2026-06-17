package com.travel.recommendation.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.recommendation.entity.UserSimilarity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserSimilarityMapper extends BaseMapper<UserSimilarity> {

    @Select("SELECT * FROM user_similarity WHERE user_id_a = #{userId} OR user_id_b = #{userId} ORDER BY similarity DESC LIMIT #{limit}")
    List<UserSimilarity> selectTopSimilarUsers(@Param("userId") Long userId, @Param("limit") int limit);

    @Select("SELECT similarity FROM user_similarity WHERE (user_id_a = #{userIdA} AND user_id_b = #{userIdB}) OR (user_id_a = #{userIdB} AND user_id_b = #{userIdA})")
    Double getSimilarity(@Param("userIdA") Long userIdA, @Param("userIdB") Long userIdB);
}
