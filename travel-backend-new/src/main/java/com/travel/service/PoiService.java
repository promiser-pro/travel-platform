package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Poi;

import java.util.List;

/**
 * 兴趣点Service接口
 */
public interface PoiService extends IService<Poi> {

    /**
     * 根据景点ID获取POI列表
     * @param scenicId 景点ID
     * @return POI列表
     */
    List<Poi> getByScenicId(Long scenicId);

    /**
     * 根据景点ID和POI类型获取POI列表
     * @param scenicId 景点ID
     * @param type POI类型
     * @return POI列表
     */
    List<Poi> getByScenicIdAndType(Long scenicId, Integer type);

}