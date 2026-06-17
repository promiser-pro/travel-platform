package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.ScenicMap;
import com.travel.mapper.ScenicMapMapper;
import com.travel.service.ScenicMapService;
import org.springframework.stereotype.Service;

/**
 * 景区地图Service实现类
 */
@Service
public class ScenicMapServiceImpl extends ServiceImpl<ScenicMapMapper, ScenicMap> implements ScenicMapService {

    @Override
    public ScenicMap getByScenicId(Long scenicId) {
        QueryWrapper<ScenicMap> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("scenic_id", scenicId);
        return baseMapper.selectOne(queryWrapper);
    }

}