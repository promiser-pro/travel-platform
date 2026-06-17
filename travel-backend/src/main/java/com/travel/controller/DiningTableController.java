package com.travel.controller;

import com.travel.entity.DiningTable;
import com.travel.service.DiningTableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tables")
public class DiningTableController {
    @Autowired
    private DiningTableService diningTableService;

    @GetMapping
    public List<DiningTable> findByCondition(DiningTable diningTable) {
        return diningTableService.findByCondition(diningTable);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<DiningTable> getByRestaurantId(@PathVariable Long restaurantId) {
        return diningTableService.getByRestaurantId(restaurantId);
    }

    @GetMapping("/restaurant/{restaurantId}/available")
    public List<DiningTable> getAvailableTables(@PathVariable Long restaurantId) {
        return diningTableService.getAvailableTables(restaurantId);
    }

    @GetMapping("/{id}")
    public DiningTable getById(@PathVariable Long id) {
        return diningTableService.getById(id);
    }

    @PostMapping
    public boolean save(@RequestBody DiningTable diningTable) {
        return diningTableService.save(diningTable);
    }

    @PutMapping
    public boolean update(@RequestBody DiningTable diningTable) {
        return diningTableService.update(diningTable);
    }

    @DeleteMapping("/{id}")
    public boolean delete(@PathVariable Long id) {
        return diningTableService.delete(id);
    }
}
