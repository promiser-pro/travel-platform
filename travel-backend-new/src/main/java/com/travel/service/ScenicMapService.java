package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.ScenicMap;

/**
 * 景区地图Service接口
 */
public interface ScenicMapService extends IService<ScenicMap> {

    /**
     * 根据景点ID获取地图信息
     * @param scenicId 景点ID
     * @return 地图信息
     */
    ScenicMap getByScenicId(Long scenicId);

}