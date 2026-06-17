package com.travel.mapper;

import com.travel.entity.AttractionDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface AttractionDetailMapper {
    /**
     * 根据产品 ID 获取景点详情
     * @param productId 产品 ID
     * @return 景点详情
     */
    AttractionDetail getAttractionDetailByProductId(@Param("productId") Long productId);
}
