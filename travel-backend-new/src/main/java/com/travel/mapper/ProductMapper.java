package com.travel.mapper;

import com.travel.entity.Product;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ProductMapper {
    /**
     * 获取产品列表
     * @param type 产品类型
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 产品列表
     */
    List<Product> getProducts(@Param("type") String type, @Param("offset") int offset, @Param("limit") int limit);

    /**
     * 获取产品总数
     * @param type 产品类型
     * @return 产品总数
     */
    int getProductCount(@Param("type") String type);

    /**
     * 根据 slug 获取产品
     * @param slug 产品 slug
     * @return 产品
     */
    Product getProductBySlug(@Param("slug") String slug);

    /**
     * 根据 ID 获取产品
     * @param id 产品 ID
     * @return 产品
     */
    Product getProductById(@Param("id") Long id);

    /**
     * 获取相关推荐产品
     * @param id 产品 ID
     * @param type 产品类型
     * @param limit 限制数量
     * @return 相关推荐产品列表
     */
    List<Product> getRelatedProducts(@Param("id") Long id, @Param("type") String type, @Param("limit") int limit);

    /**
     * 获取附近酒店
     * @param city 城市
     * @param limit 限制数量
     * @return 酒店列表
     */
    List<Product> getNearbyHotels(@Param("city") String city, @Param("limit") int limit);

    /**
     * 获取附近餐饮
     * @param city 城市
     * @param limit 限制数量
     * @return 餐饮列表
     */
    List<Product> getNearbyRestaurants(@Param("city") String city, @Param("limit") int limit);

    /**
     * 获取相关线路
     * @param city 城市
     * @param limit 限制数量
     * @return 线路列表
     */
    List<Product> getRelatedTours(@Param("city") String city, @Param("limit") int limit);

    /**
     * 扣减库存
     * @param id 产品ID
     * @param quantity 数量
     * @param version 版本号
     * @return 影响行数
     */
    int deductStock(@Param("id") Long id, @Param("quantity") Integer quantity, @Param("version") Integer version);

    /**
     * 恢复库存
     * @param id 产品ID
     * @param quantity 数量
     * @return 影响行数
     */
    int restoreStock(@Param("id") Long id, @Param("quantity") Integer quantity);

    /**
     * 增加销量
     * @param id 产品ID
     * @param quantity 数量
     * @return 影响行数
     */
    int increaseSoldCount(@Param("id") Long id, @Param("quantity") Integer quantity);

    /**
     * 获取热门产品
     * @param type 产品类型
     * @param limit 限制数量
     * @return 热门产品列表
     */
    List<Product> getHotProducts(@Param("type") String type, @Param("limit") int limit);

    /**
     * 获取热门景点（按地区）
     * @param type 产品类型
     * @param region 地区（domestic 或 international）
     * @param limit 限制数量
     * @return 热门景点列表
     */
    List<Product> getHotAttractionsByRegion(@Param("type") String type, @Param("region") String region, @Param("limit") int limit);

    /**
     * 获取热门产品（支持 region 参数）
     * @param type 产品类型
     * @param region 地区（domestic 或 international）
     * @param limit 限制数量
     * @return 热门产品列表
     */
    List<Product> getHotProductsByRegion(@Param("type") String type, @Param("region") String region, @Param("limit") int limit);
}
