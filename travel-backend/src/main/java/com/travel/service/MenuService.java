package com.travel.service;

import com.travel.entity.Menu;
import com.travel.entity.MenuDish;

import java.util.List;

public interface MenuService {
    List<Menu> findByCondition(String name, Double minPrice, Double maxPrice, Integer page, Integer size);
    Menu getById(Long id);
    boolean save(Menu menu);
    boolean updateById(Menu menu);
    boolean removeById(Long id);
    List<Menu> getByRestaurantId(Long restaurantId);
    boolean addDishToMenu(Long menuId, Long dishId, Integer quantity);
    boolean removeDishFromMenu(Long menuId, Long dishId);
    List<MenuDish> getMenuDishes(Long menuId);
}