package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.CrowdData;
import com.travel.mapper.CrowdDataMapper;
import com.travel.service.CrowdDataService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

/**
 * 人流数据Service实现类
 */
@Service
public class CrowdDataServiceImpl extends ServiceImpl<CrowdDataMapper, CrowdData> implements CrowdDataService {

    private final Random random = new Random();

    @Override
    public CrowdData getLatestByScenicId(Long scenicId) {
        QueryWrapper<CrowdData> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("scenic_id", scenicId);
        queryWrapper.orderByDesc("data_time");
        queryWrapper.last("LIMIT 1");
        return baseMapper.selectOne(queryWrapper);
    }

    @Override
    public CrowdData updateCrowdData(Long scenicId) {
        // 模拟人流数据更新
        CrowdData latestData = getLatestByScenicId(scenicId);
        
        CrowdData crowdData = new CrowdData();
        crowdData.setScenicId(scenicId);
        crowdData.setDataTime(LocalDateTime.now());
        
        if (latestData != null) {
            // 在现有基础上随机波动
            int currentCount = latestData.getCurrentCount();
            int maxCapacity = latestData.getMaxCapacity();
            // 随机波动范围为当前人数的±20%
            int fluctuation = (int) (currentCount * 0.2 * random.nextDouble());
            if (random.nextBoolean()) {
                currentCount += fluctuation;
            } else {
                currentCount -= fluctuation;
            }
            // 确保人数在合理范围内
            currentCount = Math.max(0, Math.min(currentCount, maxCapacity * 2));
            crowdData.setCurrentCount(currentCount);
            crowdData.setMaxCapacity(maxCapacity);
        } else {
            // 如果没有历史数据，生成默认数据
            int maxCapacity = 1000;
            int currentCount = random.nextInt(maxCapacity);
            crowdData.setCurrentCount(currentCount);
            crowdData.setMaxCapacity(maxCapacity);
        }
        
        // 计算拥挤度
        int crowdLevel = calculateCrowdLevel(crowdData.getCurrentCount(), crowdData.getMaxCapacity());
        crowdData.setCrowdLevel(crowdLevel);
        
        // 保存新数据
        baseMapper.insert(crowdData);
        
        return crowdData;
    }

    /**
     * 计算拥挤度
     * @param currentCount 当前人数
     * @param maxCapacity 最大容量
     * @return 拥挤度级别
     */
    private int calculateCrowdLevel(int currentCount, int maxCapacity) {
        double ratio = (double) currentCount / maxCapacity;
        if (ratio < 0.3) {
            return 1; // 空闲
        } else if (ratio < 0.6) {
            return 2; // 正常
        } else if (ratio < 0.8) {
            return 3; // 拥挤
        } else {
            return 4; // 非常拥挤
        }
    }

}