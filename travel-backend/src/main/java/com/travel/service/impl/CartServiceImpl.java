package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.travel.entity.Cart;
import com.travel.entity.Hotel;
import com.travel.entity.Restaurant;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.CartMapper;
import com.travel.mapper.HotelMapper;
import com.travel.mapper.RestaurantMapper;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartMapper cartMapper;

    @Autowired
    private ScenicSpotMapper scenicSpotMapper;

    @Autowired
    private HotelMapper hotelMapper;

    @Autowired
    private RestaurantMapper restaurantMapper;

    @Override
    public List<Cart> getCartList(Long userId) {
        return cartMapper.findByUserId(userId);
    }

    @Override
    @Transactional
    public Cart addToCart(Long userId, String itemType, Long itemId, Integer quantity, String visitDate, String specs) {
        Cart existingItem = cartMapper.findByUserAndItem(userId, itemType, itemId);
        
        if (existingItem != null) {
            int newQuantity = existingItem.getQuantity() + quantity;
            existingItem.setQuantity(newQuantity);
            existingItem.calculateSubtotal();
            existingItem.setUpdatedAt(LocalDateTime.now());
            if (visitDate != null) {
                existingItem.setVisitDate(LocalDateTime.parse(visitDate + "T00:00:00"));
            }
            cartMapper.updateById(existingItem);
            return existingItem;
        }
        
        Cart cart = new Cart();
        cart.setUserId(userId);
        cart.setItemType(itemType);
        cart.setItemId(itemId);
        cart.setQuantity(quantity);
        cart.setSelected(true);
        cart.setCreatedAt(LocalDateTime.now());
        cart.setUpdatedAt(LocalDateTime.now());
        
        if (visitDate != null) {
            cart.setVisitDate(LocalDateTime.parse(visitDate + "T00:00:00"));
        }
        if (specs != null) {
            cart.setSpecs(specs);
        }
        
        switch (itemType) {
            case "scenic":
                ScenicSpot spot = scenicSpotMapper.selectById(itemId);
                if (spot != null) {
                    cart.setItemName(spot.getName());
                    cart.setItemImage(spot.getImageUrl());
                    cart.setPrice(spot.getPrice());
                }
                break;
            case "hotel":
                Hotel hotel = hotelMapper.selectById(itemId);
                if (hotel != null) {
                    cart.setItemName(hotel.getName());
                    String hotelImages = hotel.getImages();
                    if (hotelImages != null && !hotelImages.isEmpty()) {
                        cart.setItemImage(hotelImages.split(",")[0].trim());
                    }
                    cart.setPrice(hotel.getMinPrice());
                }
                break;
            case "restaurant":
                Restaurant restaurant = restaurantMapper.selectById(itemId);
                if (restaurant != null) {
                    cart.setItemName(restaurant.getName());
                    String restImages = restaurant.getImages();
                    if (restImages != null && !restImages.isEmpty()) {
                        cart.setItemImage(restImages.split(",")[0].trim());
                    }
                    cart.setPrice(restaurant.getAveragePrice());
                }
                break;
            default:
                throw new IllegalArgumentException("Unknown item type: " + itemType);
        }
        
        cart.calculateSubtotal();
        cartMapper.insert(cart);
        
        return cart;
    }

    @Override
    @Transactional
    public Cart updateQuantity(Long userId, Long cartId, Integer quantity) {
        Cart cart = cartMapper.selectById(cartId);
        if (cart == null || !cart.getUserId().equals(userId)) {
            return null;
        }
        
        if (quantity <= 0) {
            cartMapper.deleteById(cartId);
            return null;
        }
        
        cart.setQuantity(quantity);
        cart.calculateSubtotal();
        cart.setUpdatedAt(LocalDateTime.now());
        cartMapper.updateById(cart);
        
        return cart;
    }

    @Override
    @Transactional
    public boolean removeFromCart(Long userId, Long cartId) {
        Cart cart = cartMapper.selectById(cartId);
        if (cart == null || !cart.getUserId().equals(userId)) {
            return false;
        }
        return cartMapper.deleteById(cartId) > 0;
    }

    @Override
    @Transactional
    public boolean removeSelected(Long userId) {
        QueryWrapper<Cart> wrapper = new QueryWrapper<>();
        wrapper.eq("user_id", userId).eq("selected", true);
        return cartMapper.delete(wrapper) >= 0;
    }

    @Override
    @Transactional
    public boolean updateSelected(Long userId, Long cartId, Boolean selected) {
        Cart cart = cartMapper.selectById(cartId);
        if (cart == null || !cart.getUserId().equals(userId)) {
            return false;
        }
        return cartMapper.updateSelected(cartId, selected) > 0;
    }

    @Override
    @Transactional
    public boolean updateAllSelected(Long userId, Boolean selected) {
        return cartMapper.updateAllSelected(userId, selected) >= 0;
    }

    @Override
    public Map<String, Object> getCartSummary(Long userId) {
        List<Cart> items = cartMapper.findByUserId(userId);
        
        int totalCount = 0;
        int selectedCount = 0;
        BigDecimal totalPrice = BigDecimal.ZERO;
        BigDecimal selectedPrice = BigDecimal.ZERO;
        
        for (Cart item : items) {
            totalCount += item.getQuantity();
            if (item.getSelected()) {
                selectedCount += item.getQuantity();
                if (item.getSubtotal() != null) {
                    selectedPrice = selectedPrice.add(item.getSubtotal());
                }
            }
            if (item.getSubtotal() != null) {
                totalPrice = totalPrice.add(item.getSubtotal());
            }
        }
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalCount", totalCount);
        summary.put("selectedCount", selectedCount);
        summary.put("totalPrice", totalPrice);
        summary.put("selectedPrice", selectedPrice);
        summary.put("itemCount", items.size());
        
        return summary;
    }

    @Override
    public int getCartCount(Long userId) {
        Integer count = cartMapper.sumQuantityByUserId(userId);
        return count != null ? count : 0;
    }

    @Override
    public List<Cart> getSelectedItems(Long userId) {
        return cartMapper.findSelectedByUserId(userId);
    }

    @Override
    public BigDecimal calculateSelectedTotal(Long userId) {
        List<Cart> selectedItems = getSelectedItems(userId);
        BigDecimal total = BigDecimal.ZERO;
        for (Cart item : selectedItems) {
            if (item.getSubtotal() != null) {
                total = total.add(item.getSubtotal());
            }
        }
        return total;
    }

    @Override
    public boolean checkStock(String itemType, Long itemId, Integer quantity) {
        switch (itemType) {
            case "scenic":
                ScenicSpot spot = scenicSpotMapper.selectById(itemId);
                return spot != null && (spot.getStock() == null || spot.getStock() >= quantity);
            case "hotel":
                Hotel hotel = hotelMapper.selectById(itemId);
                return hotel != null;
            case "restaurant":
                Restaurant restaurant = restaurantMapper.selectById(itemId);
                return restaurant != null;
            default:
                return false;
        }
    }
}
