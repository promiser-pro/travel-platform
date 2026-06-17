package com.travel.service;

import com.travel.entity.Product;

import java.util.List;
import java.util.Map;

public interface ProductService {
    /**
     * 获取产品列表
     * @param type 产品类型
     * @param page 页码
     * @param limit 每页数量
     * @return 产品列表和总数
     */
    Map<String, Object> getProducts(String type, int page, int limit);

    /**
     * 根据 slug 获取产品详情
     * @param slug 产品 slug
     * @return 产品详情
     */
    Map<String, Object> getProductBySlug(String slug);

    /**
     * 获取景点详情（包含详情信息）
     * @param slug 景点 slug
     * @return 景点详情
     */
    Map<String, Object> getAttractionBySlug(String slug);

    /**
     * 获取周边推荐
     * @param slug 景点 slug
     * @param type 推荐类型：hotel, restaurant
     * @param limit 限制数量
     * @return 周边推荐列表
     */
    List<Map<String, Object>> getNearbyRecommendations(String slug, String type, int limit);

    /**
     * 获取相关线路
     * @param slug 景点 slug
     * @param limit 限制数量
     * @return 相关线路列表
     */
    List<Map<String, Object>> getRelatedTours(String slug, int limit);

    /**
     * 获取相关推荐产品
     * @param id 产品 ID
     * @return 相关推荐产品列表
     */
    List<Product> getRelatedProducts(Long id);

    /**
     * 获取热门产品
     * @param type 产品类型
     * @param limit 限制数量
     * @return 热门产品列表
     */
    List<Product> getHotProducts(String type, int limit);

    /**
     * 获取相关游记
     * @param slug 景点 slug
     * @param limit 限制数量
     * @return 相关游记列表
     */
    List<Map<String, Object>> getRelatedPosts(String slug, int limit);

    /**
     * 获取热门景点（按地区）
     * @param type 产品类型
     * @param region 地区（domestic 或 international）
     * @param limit 限制数量
     * @return 热门景点列表
     */
    List<Product> getHotAttractionsByRegion(String type, String region, int limit);

    /**
     * 获取热门产品（支持 region 参数）
     * @param type 产品类型
     * @param region 地区（domestic 或 international）
     * @param limit 限制数量
     * @return 热门产品列表
     */
    List<Product> getHotProductsByRegion(String type, String region, int limit);
}
