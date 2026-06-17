package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.travel.entity.Menu;
import com.travel.entity.MenuDish;
import com.travel.mapper.MenuMapper;
import com.travel.mapper.MenuDishMapper;
import com.travel.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class MenuServiceImpl implements MenuService {

    @Autowired
    private MenuMapper menuMapper;
    @Autowired
    private MenuDishMapper menuDishMapper;

    @Override
    public List<Menu> findByCondition(String name, Double minPrice, Double maxPrice, Integer page, Integer size) {
        LambdaQueryWrapper<Menu> queryWrapper = new LambdaQueryWrapper<>();
        
        if (name != null && !name.isEmpty()) {
            queryWrapper.like(Menu::getName, name);
        }
        if (minPrice != null) {
            queryWrapper.ge(Menu::getPrice, BigDecimal.valueOf(minPrice));
        }
        if (maxPrice != null) {
            queryWrapper.le(Menu::getPrice, BigDecimal.valueOf(maxPrice));
        }
        
        queryWrapper.orderByDesc(Menu::getCreatedAt);
        
        Page<Menu> menuPage = new Page<>(page, size);
        menuMapper.selectPage(menuPage, queryWrapper);
        return menuPage.getRecords();
    }

    @Override
    public Menu getById(Long id) {
        return menuMapper.selectById(id);
    }

    @Override
    public boolean save(Menu menu) {
        return menuMapper.insert(menu) > 0;
    }

    @Override
    public boolean updateById(Menu menu) {
        return menuMapper.updateById(menu) > 0;
    }

    @Override
    public boolean removeById(Long id) {
        // 先删除菜单与菜品的关联关系
        LambdaQueryWrapper<MenuDish> menuDishWrapper = new LambdaQueryWrapper<>();
        menuDishWrapper.eq(MenuDish::getMenuId, id);
        menuDishMapper.delete(menuDishWrapper);
        
        // 再删除菜单本身
        return menuMapper.deleteById(id) > 0;
    }

    @Override
    public List<Menu> getByRestaurantId(Long restaurantId) {
        LambdaQueryWrapper<Menu> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Menu::getRestaurantId, restaurantId);
        queryWrapper.eq(Menu::getStatus, 1);
        return menuMapper.selectList(queryWrapper);
    }

    @Override
    public boolean addDishToMenu(Long menuId, Long dishId, Integer quantity) {
        // 检查是否已存在关联
        LambdaQueryWrapper<MenuDish> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(MenuDish::getMenuId, menuId);
        queryWrapper.eq(MenuDish::getDishId, dishId);
        MenuDish existing = menuDishMapper.selectOne(queryWrapper);
        
        if (existing != null) {
            // 更新数量
            existing.setQuantity(quantity);
            return menuDishMapper.updateById(existing) > 0;
        } else {
            // 创建新关联
            MenuDish menuDish = new MenuDish();
            menuDish.setMenuId(menuId);
            menuDish.setDishId(dishId);
            menuDish.setQuantity(quantity);
            return menuDishMapper.insert(menuDish) > 0;
        }
    }

    @Override
    public boolean removeDishFromMenu(Long menuId, Long dishId) {
        LambdaQueryWrapper<MenuDish> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(MenuDish::getMenuId, menuId);
        queryWrapper.eq(MenuDish::getDishId, dishId);
        return menuDishMapper.delete(queryWrapper) > 0;
    }

    @Override
    public List<MenuDish> getMenuDishes(Long menuId) {
        LambdaQueryWrapper<MenuDish> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(MenuDish::getMenuId, menuId);
        return menuDishMapper.selectList(queryWrapper);
    }
}