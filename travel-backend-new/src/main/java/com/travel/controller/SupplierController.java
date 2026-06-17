package com.travel.controller;

import com.travel.common.Result;
import com.travel.entity.Supplier;
import com.travel.service.SupplierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/supplier")
public class SupplierController {

    @Autowired
    private SupplierService supplierService;

    @GetMapping("/list")
    public Result list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        List<Supplier> suppliers = supplierService.findByCondition(keyword, status, page, size);
        long total = supplierService.countByCondition(keyword, status);
        return Result.success(suppliers, total);
    }

    @GetMapping("/active")
    public Result getActiveSuppliers() {
        return Result.success(supplierService.getActiveSuppliers());
    }

    @GetMapping("/detail/{id}")
    public Result detail(@PathVariable Long id) {
        return Result.success(supplierService.getById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/add")
    public Result add(@RequestBody Supplier supplier) {
        return supplierService.save(supplier) ? Result.success() : Result.error("添加失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/update")
    public Result update(@RequestBody Supplier supplier) {
        return supplierService.updateById(supplier) ? Result.success() : Result.error("更新失败");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/delete/{id}")
    public Result delete(@PathVariable Long id) {
        return supplierService.removeById(id) ? Result.success() : Result.error("删除失败");
    }
}