package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Customer;

import java.util.List;

public interface CustomerService extends IService<Customer> {
    List<Customer> findByCondition(Customer customer);
    Customer getById(Long id);
    boolean save(Customer customer);
    boolean update(Customer customer);
    boolean delete(Long id);
}
