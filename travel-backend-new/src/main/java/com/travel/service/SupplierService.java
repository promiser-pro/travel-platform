package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Supplier;

import java.util.List;

public interface SupplierService extends IService<Supplier> {
    List<Supplier> findByCondition(String keyword, String status, Integer page, Integer size);
    long countByCondition(String keyword, String status);
    List<Supplier> getActiveSuppliers();
}