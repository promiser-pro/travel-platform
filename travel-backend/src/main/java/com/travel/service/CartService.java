package com.travel.service;

import com.travel.entity.Cart;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface CartService {
    
    List<Cart> getCartList(Long userId);
    
    Cart addToCart(Long userId, String itemType, Long itemId, Integer quantity, String visitDate, String specs);
    
    Cart updateQuantity(Long userId, Long cartId, Integer quantity);
    
    boolean removeFromCart(Long userId, Long cartId);
    
    boolean removeSelected(Long userId);
    
    boolean updateSelected(Long userId, Long cartId, Boolean selected);
    
    boolean updateAllSelected(Long userId, Boolean selected);
    
    Map<String, Object> getCartSummary(Long userId);
    
    int getCartCount(Long userId);
    
    List<Cart> getSelectedItems(Long userId);
    
    BigDecimal calculateSelectedTotal(Long userId);
    
    boolean checkStock(String itemType, Long itemId, Integer quantity);
}
