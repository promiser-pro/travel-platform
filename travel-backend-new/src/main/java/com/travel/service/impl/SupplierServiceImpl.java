package com.travel.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Supplier;
import com.travel.mapper.SupplierMapper;
import com.travel.service.SupplierService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplierServiceImpl extends ServiceImpl<SupplierMapper, Supplier> implements SupplierService {

    @Override
    public List<Supplier> findByCondition(String keyword, String status, Integer page, Integer size) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Supplier> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("contact_name", keyword);
        }
        
        if (status != null && !status.isEmpty()) {
            queryWrapper.eq("status", status);
        }
        
        return baseMapper.selectPage(
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size),
                queryWrapper
        ).getRecords();
    }

    @Override
    public long countByCondition(String keyword, String status) {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Supplier> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            queryWrapper.like("name", keyword).or().like("contact_name", keyword);
        }
        
        if (status != null && !status.isEmpty()) {
            queryWrapper.eq("status", status);
        }
        
        return baseMapper.selectCount(queryWrapper);
    }

    @Override
    public List<Supplier> getActiveSuppliers() {
        com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<Supplier> queryWrapper = new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<>();
        queryWrapper.eq("status", "active");
        return baseMapper.selectList(queryWrapper);
    }
}