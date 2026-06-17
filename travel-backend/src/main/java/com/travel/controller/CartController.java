package com.travel.controller;

import com.travel.entity.Cart;
import com.travel.service.CartService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    private Long getCurrentUserId(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            userId = 1L;
        }
        return userId;
    }

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getCartList(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<Cart> items = cartService.getCartList(userId);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", true);
            result.put("data", items);
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取购物车失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addToCart(
            @RequestBody Map<String, Object> params,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            String itemType = (String) params.get("itemType");
            Long itemId = Long.valueOf(params.get("itemId").toString());
            Integer quantity = params.get("quantity") != null ? 
                Integer.valueOf(params.get("quantity").toString()) : 1;
            String visitDate = (String) params.get("visitDate");
            String specs = (String) params.get("specs");
            
            if (!cartService.checkStock(itemType, itemId, quantity)) {
                result.put("success", false);
                result.put("message", "库存不足");
                return ResponseEntity.ok(result);
            }
            
            Cart cart = cartService.addToCart(userId, itemType, itemId, quantity, visitDate, specs);
            
            result.put("success", true);
            result.put("data", cart);
            result.put("message", "添加成功");
            result.put("cartCount", cartService.getCartCount(userId));
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "添加失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/quantity/{cartId}")
    public ResponseEntity<Map<String, Object>> updateQuantity(
            @PathVariable Long cartId,
            @RequestParam Integer quantity,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            Cart cart = cartService.updateQuantity(userId, cartId, quantity);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", true);
            result.put("data", cart);
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{cartId}")
    public ResponseEntity<Map<String, Object>> removeFromCart(
            @PathVariable Long cartId,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean removed = cartService.removeFromCart(userId, cartId);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", removed);
            result.put("message", removed ? "删除成功" : "删除失败");
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/selected")
    public ResponseEntity<Map<String, Object>> removeSelected(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean removed = cartService.removeSelected(userId);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", removed);
            result.put("message", removed ? "删除成功" : "删除失败");
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/select/{cartId}")
    public ResponseEntity<Map<String, Object>> updateSelected(
            @PathVariable Long cartId,
            @RequestParam Boolean selected,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean updated = cartService.updateSelected(userId, cartId, selected);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", updated);
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/select-all")
    public ResponseEntity<Map<String, Object>> updateAllSelected(
            @RequestParam Boolean selected,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean updated = cartService.updateAllSelected(userId, selected);
            Map<String, Object> summary = cartService.getCartSummary(userId);
            
            result.put("success", updated);
            result.put("summary", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getCartCount(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            int count = cartService.getCartCount(userId);
            result.put("success", true);
            result.put("count", count);
        } catch (Exception e) {
            result.put("success", false);
            result.put("count", 0);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getCartSummary(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            Map<String, Object> summary = cartService.getCartSummary(userId);
            result.put("success", true);
            result.put("data", summary);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取统计失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/selected-items")
    public ResponseEntity<Map<String, Object>> getSelectedItems(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<Cart> items = cartService.getSelectedItems(userId);
            java.math.BigDecimal total = cartService.calculateSelectedTotal(userId);
            
            result.put("success", true);
            result.put("data", items);
            result.put("totalPrice", total);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }
}
