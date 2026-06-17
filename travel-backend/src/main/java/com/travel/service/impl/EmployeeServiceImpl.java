package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.travel.entity.Employee;
import com.travel.mapper.EmployeeMapper;
import com.travel.service.EmployeeService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeServiceImpl extends ServiceImpl<EmployeeMapper, Employee> implements EmployeeService {
    @Override
    public List<Employee> findByCondition(Employee employee) {
        QueryWrapper<Employee> queryWrapper = new QueryWrapper<>();
        if (employee.getName() != null && !employee.getName().isEmpty()) {
            queryWrapper.like("name", employee.getName());
        }
        if (employee.getPhone() != null && !employee.getPhone().isEmpty()) {
            queryWrapper.like("phone", employee.getPhone());
        }
        if (employee.getPosition() != null && !employee.getPosition().isEmpty()) {
            queryWrapper.eq("position", employee.getPosition());
        }
        if (employee.getStatus() != null) {
            queryWrapper.eq("status", employee.getStatus());
        }
        if (employee.getRestaurantId() != null) {
            queryWrapper.eq("restaurant_id", employee.getRestaurantId());
        }
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public List<Employee> getByRestaurantId(Long restaurantId) {
        QueryWrapper<Employee> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("restaurant_id", restaurantId);
        return baseMapper.selectList(queryWrapper);
    }

    @Override
    public Employee getById(Long id) {
        return baseMapper.selectById(id);
    }

    @Override
    public boolean save(Employee employee) {
        return baseMapper.insert(employee) > 0;
    }

    @Override
    public boolean update(Employee employee) {
        return baseMapper.updateById(employee) > 0;
    }

    @Override
    public boolean delete(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
}
