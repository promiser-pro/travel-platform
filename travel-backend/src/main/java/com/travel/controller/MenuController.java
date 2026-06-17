package com.travel.controller;

import com.travel.entity.Menu;
import com.travel.entity.MenuDish;
import com.travel.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menus")
public class MenuController {
    @Autowired
    private MenuService menuService;

    @GetMapping
    public List<Menu> findByCondition(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        return menuService.findByCondition(name, minPrice, maxPrice, page, size);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<Menu> getByRestaurantId(@PathVariable Long restaurantId) {
        return menuService.getByRestaurantId(restaurantId);
    }

    @GetMapping("/{id}")
    public Menu getById(@PathVariable Long id) {
        return menuService.getById(id);
    }

    @PostMapping
    public boolean save(@RequestBody Menu menu) {
        return menuService.save(menu);
    }

    @PutMapping
    public boolean update(@RequestBody Menu menu) {
        return menuService.updateById(menu);
    }

    @DeleteMapping("/{id}")
    public boolean delete(@PathVariable Long id) {
        return menuService.removeById(id);
    }

    @PostMapping("/{menuId}/dishes/{dishId}")
    public boolean addDishToMenu(@PathVariable Long menuId, @PathVariable Long dishId, @RequestParam Integer quantity) {
        return menuService.addDishToMenu(menuId, dishId, quantity);
    }

    @DeleteMapping("/{menuId}/dishes/{dishId}")
    public boolean removeDishFromMenu(@PathVariable Long menuId, @PathVariable Long dishId) {
        return menuService.removeDishFromMenu(menuId, dishId);
    }

    @GetMapping("/{menuId}/dishes")
    public List<MenuDish> getMenuDishes(@PathVariable Long menuId) {
        return menuService.getMenuDishes(menuId);
    }
}
