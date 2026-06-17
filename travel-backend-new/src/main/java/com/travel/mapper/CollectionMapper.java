package com.travel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.travel.entity.Collection;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface CollectionMapper extends BaseMapper<Collection> {
    List<Collection> selectByUserId(Long userId);
    int deleteByUserIdAndTarget(Long userId, Long scenicSpotId, Long hotelId, Long routeId);
    int countByUserId(Long userId);
    Collection selectByUserIdAndTarget(Long userId, Long scenicSpotId, Long hotelId, Long routeId);
}
