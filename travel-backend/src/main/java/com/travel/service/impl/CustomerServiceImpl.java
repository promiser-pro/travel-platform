package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Customer;
import com.travel.mapper.CustomerMapper;
import com.travel.service.CustomerService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerServiceImpl extends ServiceImpl<CustomerMapper, Customer> implements CustomerService {
    @Override
    public List<Customer> findByCondition(Customer customer) {
        QueryWrapper<Customer> queryWrapper = new QueryWrapper<>();
        if (customer.getName() != null && !customer.getName().isEmpty()) {
            queryWrapper.like("name", customer.getName());
        }
        if (customer.getPhone() != null && !customer.getPhone().isEmpty()) {
            queryWrapper.like("phone", customer.getPhone());
        }
        if (customer.getMemberLevel() != null) {
            queryWrapper.eq("member_level", customer.getMemberLevel());
        }
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public Customer getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(Customer customer) {
        return baseMapper.insert(customer) > 0;
    }

    @Override
    public boolean update(Customer customer) {
        return baseMapper.updateById(customer) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
}
