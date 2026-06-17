package com.travel.controller;

import com.travel.entity.Employee;
import com.travel.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    @Autowired
    private EmployeeService employeeService;

    @GetMapping
    public List<Employee> findByCondition(Employee employee) {
        return employeeService.findByCondition(employee);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<Employee> getByRestaurantId(@PathVariable Long restaurantId) {
        return employeeService.getByRestaurantId(restaurantId);
    }

    @GetMapping("/{id}")
    public Employee getById(@PathVariable Long id) {
        return employeeService.getById(id);
    }

    @PostMapping
    public boolean save(@RequestBody Employee employee) {
        return employeeService.save(employee);
    }

    @PutMapping
    public boolean update(@RequestBody Employee employee) {
        return employeeService.update(employee);
    }

    @DeleteMapping("/{id}")
    public boolean delete(@PathVariable Long id) {
        return employeeService.delete(id);
    }
}
