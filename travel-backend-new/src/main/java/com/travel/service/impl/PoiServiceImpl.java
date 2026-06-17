package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Poi;
import com.travel.mapper.PoiMapper;
import com.travel.service.PoiService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 兴趣点Service实现类
 */
@Service
public class PoiServiceImpl extends ServiceImpl<PoiMapper, Poi> implements PoiService {

    @Override
    public List<Poi> getByScenicId(Long scenicId) {
        QueryWrapper<Poi> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("scenic_id", scenicId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<Poi> getByScenicIdAndType(Long scenicId, Integer type) {
        QueryWrapper<Poi> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("scenic_id", scenicId);
        queryWrapper.eq("type", type);
        return baseMapper.selectList(queryWrapper);
    }

}