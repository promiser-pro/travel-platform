package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.DiningTable;
import com.travel.mapper.DiningTableMapper;
import com.travel.service.DiningTableService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DiningTableServiceImpl extends ServiceImpl<DiningTableMapper, DiningTable> implements DiningTableService {
    @Override
    public List<DiningTable> findByCondition(DiningTable diningTable) {
        QueryWrapper<DiningTable> queryWrapper = new QueryWrapper<>();
        if (diningTable.getTableNumber() != null) {
            queryWrapper.eq("table_number", diningTable.getTableNumber());
        }
        if (diningTable.getCapacity() != null) {
            queryWrapper.eq("capacity", diningTable.getCapacity());
        }
        if (diningTable.getStatus() != null) {
            queryWrapper.eq("status", diningTable.getStatus());
        }
        if (diningTable.getRestaurantId() != null) {
            queryWrapper.eq("restaurant_id", diningTable.getRestaurantId());
        }
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<DiningTable> getByRestaurantId(Long restaurantId) {
        QueryWrapper<DiningTable> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("restaurant_id", restaurantId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<DiningTable> getAvailableTables(Long restaurantId) {
        QueryWrapper<DiningTable> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("restaurant_id", restaurantId);
        queryWrapper.eq("status", "available");
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public DiningTable getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(DiningTable diningTable) {
        return baseMapper.insert(diningTable) > 0;
    }

    @Override
    public boolean update(DiningTable diningTable) {
        return baseMapper.updateById(diningTable) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
}
