package com.travel.mapper;

import com.travel.entity.HotelDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface HotelDetailMapper {
    /**
     * 根据产品 ID 获取酒店详情
     * @param productId 产品 ID
     * @return 酒店详情
     */
    HotelDetail getHotelDetailByProductId(@Param("productId") Long productId);
}
