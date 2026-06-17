package com.travel.controller;

import com.travel.entity.Booking;
import com.travel.entity.Inventory;
import com.travel.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/booking")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    private Long getCurrentUserId(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            userId = 1L;
        }
        return userId;
    }

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getUserBookings(HttpServletRequest request) {
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            List<Booking> bookings = bookingService.getUserBookings(userId);
            result.put("success", true);
            result.put("data", bookings);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取预订列表失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<Map<String, Object>> getBookingDetail(
            @PathVariable Long bookingId,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            Booking booking = bookingService.getBookingById(bookingId, userId);
            if (booking != null) {
                result.put("success", true);
                result.put("data", booking);
            } else {
                result.put("success", false);
                result.put("message", "预订不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取预订详情失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createBooking(
            @RequestBody Map<String, Object> params,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            String itemType = (String) params.get("itemType");
            Long itemId = Long.valueOf(params.get("itemId").toString());
            LocalDate visitDate = LocalDate.parse((String) params.get("visitDate"));
            Integer adultCount = params.get("adultCount") != null ? 
                Integer.valueOf(params.get("adultCount").toString()) : 1;
            Integer childCount = params.get("childCount") != null ? 
                Integer.valueOf(params.get("childCount").toString()) : 0;
            String contactName = (String) params.get("contactName");
            String contactPhone = (String) params.get("contactPhone");
            String contactEmail = (String) params.get("contactEmail");
            String remark = (String) params.get("remark");
            
            Booking booking = bookingService.createBooking(
                userId, itemType, itemId, visitDate, 
                adultCount, childCount, contactName, contactPhone, contactEmail, remark
            );
            
            result.put("success", true);
            result.put("data", booking);
            result.put("message", "预订成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/confirm/{bookingId}")
    public ResponseEntity<Map<String, Object>> confirmBooking(
            @PathVariable Long bookingId,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean confirmed = bookingService.confirmBooking(userId, bookingId);
            result.put("success", confirmed);
            result.put("message", confirmed ? "确认成功" : "确认失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "确认失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/cancel/{bookingId}")
    public ResponseEntity<Map<String, Object>> cancelBooking(
            @PathVariable Long bookingId,
            @RequestParam(required = false) String reason,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean cancelled = bookingService.cancelBooking(userId, bookingId, reason);
            result.put("success", cancelled);
            result.put("message", cancelled ? "取消成功" : "取消失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "取消失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/reschedule/{bookingId}")
    public ResponseEntity<Map<String, Object>> rescheduleBooking(
            @PathVariable Long bookingId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate newDate,
            HttpServletRequest request) {
        
        Long userId = getCurrentUserId(request);
        
        Map<String, Object> result = new HashMap<>();
        try {
            boolean rescheduled = bookingService.rescheduleBooking(userId, bookingId, newDate);
            result.put("success", rescheduled);
            result.put("message", rescheduled ? "改期成功" : "改期失败");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "改期失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @RequestParam String itemType,
            @RequestParam Long itemId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "1") Integer quantity) {
        
        Map<String, Object> result = new HashMap<>();
        try {
            Map<String, Object> availability = bookingService.checkAvailability(itemType, itemId, date, quantity);
            result.put("success", true);
            result.put("data", availability);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/available-dates")
    public ResponseEntity<Map<String, Object>> getAvailableDates(
            @RequestParam String itemType,
            @RequestParam Long itemId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        Map<String, Object> result = new HashMap<>();
        try {
            if (startDate == null) {
                startDate = LocalDate.now();
            }
            if (endDate == null) {
                endDate = startDate.plusMonths(3);
            }
            
            List<Inventory> inventories = bookingService.getAvailableDates(itemType, itemId, startDate, endDate);
            result.put("success", true);
            result.put("data", inventories);
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/inventory/init")
    public ResponseEntity<Map<String, Object>> initInventory(
            @RequestParam String itemType,
            @RequestParam Long itemId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam Integer totalStock,
            @RequestParam(required = false) java.math.BigDecimal price) {
        
        Map<String, Object> result = new HashMap<>();
        try {
            bookingService.initInventory(itemType, itemId, startDate, endDate, totalStock, price);
            result.put("success", true);
            result.put("message", "库存初始化成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "初始化失败: " + e.getMessage());
        }
        return ResponseEntity.ok(result);
    }
}
