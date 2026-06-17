package com.travel.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.travel.entity.Employee;

import java.util.List;

public interface EmployeeService extends IService<Employee> {
    List<Employee> findByCondition(Employee employee);
    List<Employee> getByRestaurantId(Long restaurantId);
    Employee getById(Long id);
    boolean save(Employee employee);
    boolean update(Employee employee);
    boolean delete(Long id);
}
