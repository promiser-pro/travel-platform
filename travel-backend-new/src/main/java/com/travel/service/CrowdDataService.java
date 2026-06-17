package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.CrowdData;

/**
 * 人流数据Service接口
 */
public interface CrowdDataService extends IService<CrowdData> {

    /**
     * 根据景点ID获取最新的人流数据
     * @param scenicId 景点ID
     * @return 人流数据
     */
    CrowdData getLatestByScenicId(Long scenicId);

    /**
     * 模拟更新人流数据
     * @param scenicId 景点ID
     * @return 更新后的人流数据
     */
    CrowdData updateCrowdData(Long scenicId);

}