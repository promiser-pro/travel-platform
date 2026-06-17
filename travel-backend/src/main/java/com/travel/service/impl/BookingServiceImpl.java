package com.travel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.travel.entity.Booking;
import com.travel.entity.Hotel;
import com.travel.entity.Inventory;
import com.travel.entity.Restaurant;
import com.travel.entity.ScenicSpot;
import com.travel.mapper.BookingMapper;
import com.travel.mapper.HotelMapper;
import com.travel.mapper.InventoryMapper;
import com.travel.mapper.RestaurantMapper;
import com.travel.mapper.ScenicSpotMapper;
import com.travel.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingMapper bookingMapper;
    
    @Autowired
    private InventoryMapper inventoryMapper;
    
    @Autowired
    private ScenicSpotMapper scenicSpotMapper;
    
    @Autowired
    private HotelMapper hotelMapper;
    
    @Autowired
    private RestaurantMapper restaurantMapper;

    @Override
    public List<Booking> getUserBookings(Long userId) {
        return bookingMapper.findByUserId(userId);
    }

    @Override
    public Booking getBookingById(Long bookingId, Long userId) {
        Booking booking = bookingMapper.selectById(bookingId);
        if (booking != null && booking.getUserId().equals(userId)) {
            return booking;
        }
        return null;
    }

    @Override
    @Transactional
    public Booking createBooking(Long userId, String itemType, Long itemId, LocalDate visitDate,
                                  Integer adultCount, Integer childCount, String contactName,
                                  String contactPhone, String contactEmail, String remark) {
        int totalPeople = (adultCount != null ? adultCount : 1) + (childCount != null ? childCount : 0);
        
        Map<String, Object> availability = checkAvailability(itemType, itemId, visitDate, totalPeople);
        if (!(Boolean) availability.get("available")) {
            throw new RuntimeException((String) availability.get("message"));
        }
        
        Inventory inventory = inventoryMapper.findByItemAndDate(itemType, itemId, visitDate);
        
        Booking booking = new Booking();
        booking.setBookingNo(generateBookingNo());
        booking.setUserId(userId);
        booking.setItemType(itemType);
        booking.setItemId(itemId);
        booking.setVisitDate(visitDate);
        booking.setAdultCount(adultCount != null ? adultCount : 1);
        booking.setChildCount(childCount != null ? childCount : 0);
        booking.setContactName(contactName);
        booking.setContactPhone(contactPhone);
        booking.setContactEmail(contactEmail);
        booking.setRemark(remark);
        booking.setStatus("pending");
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        
        BigDecimal price = getItemPrice(itemType, itemId);
        if (inventory != null && inventory.getPrice() != null) {
            price = inventory.getPrice();
        }
        booking.setUnitPrice(price);
        booking.calculateTotalPrice();
        
        String itemName = getItemName(itemType, itemId);
        booking.setItemName(itemName);
        
        bookingMapper.insert(booking);
        
        if (inventory != null) {
            inventory.book(totalPeople);
            inventory.setUpdatedAt(LocalDateTime.now());
            inventoryMapper.updateById(inventory);
        }
        
        return booking;
    }

    @Override
    @Transactional
    public boolean confirmBooking(Long userId, Long bookingId) {
        Booking booking = getBookingById(bookingId, userId);
        if (booking == null) {
            return false;
        }
        
        if (!"pending".equals(booking.getStatus())) {
            return false;
        }
        
        booking.setStatus("confirmed");
        booking.setConfirmedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        bookingMapper.updateById(booking);
        
        return true;
    }

    @Override
    @Transactional
    public boolean cancelBooking(Long userId, Long bookingId, String reason) {
        Booking booking = getBookingById(bookingId, userId);
        if (booking == null) {
            return false;
        }
        
        if ("cancelled".equals(booking.getStatus()) || "completed".equals(booking.getStatus())) {
            return false;
        }
        
        int totalPeople = booking.getAdultCount() + booking.getChildCount();
        Inventory inventory = inventoryMapper.findByItemAndDate(booking.getItemType(), booking.getItemId(), booking.getVisitDate());
        if (inventory != null) {
            inventory.release(totalPeople);
            inventory.setUpdatedAt(LocalDateTime.now());
            inventoryMapper.updateById(inventory);
        }
        
        booking.setStatus("cancelled");
        booking.setCancelReason(reason);
        booking.setCancelledAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        bookingMapper.updateById(booking);
        
        return true;
    }

    @Override
    @Transactional
    public boolean rescheduleBooking(Long userId, Long bookingId, LocalDate newDate) {
        Booking booking = getBookingById(bookingId, userId);
        if (booking == null) {
            return false;
        }
        
        if (!"pending".equals(booking.getStatus()) && !"confirmed".equals(booking.getStatus())) {
            return false;
        }
        
        int totalPeople = booking.getAdultCount() + booking.getChildCount();
        
        Map<String, Object> availability = checkAvailability(booking.getItemType(), booking.getItemId(), newDate, totalPeople);
        if (!(Boolean) availability.get("available")) {
            throw new RuntimeException((String) availability.get("message"));
        }
        
        Inventory oldInventory = inventoryMapper.findByItemAndDate(booking.getItemType(), booking.getItemId(), booking.getVisitDate());
        if (oldInventory != null) {
            oldInventory.release(totalPeople);
            oldInventory.setUpdatedAt(LocalDateTime.now());
            inventoryMapper.updateById(oldInventory);
        }
        
        Inventory newInventory = inventoryMapper.findByItemAndDate(booking.getItemType(), booking.getItemId(), newDate);
        if (newInventory != null) {
            newInventory.book(totalPeople);
            newInventory.setUpdatedAt(LocalDateTime.now());
            inventoryMapper.updateById(newInventory);
            
            if (newInventory.getPrice() != null) {
                booking.setUnitPrice(newInventory.getPrice());
                booking.calculateTotalPrice();
            }
        }
        
        booking.setVisitDate(newDate);
        booking.setUpdatedAt(LocalDateTime.now());
        bookingMapper.updateById(booking);
        
        return true;
    }

    @Override
    public List<Inventory> getAvailableDates(String itemType, Long itemId, LocalDate startDate, LocalDate endDate) {
        return inventoryMapper.findByItemAndDateRange(itemType, itemId, startDate, endDate);
    }

    @Override
    public Map<String, Object> checkAvailability(String itemType, Long itemId, LocalDate date, int quantity) {
        Map<String, Object> result = new HashMap<>();
        
        if (date.isBefore(LocalDate.now())) {
            result.put("available", false);
            result.put("message", "不能选择过去的日期");
            return result;
        }
        
        Inventory inventory = inventoryMapper.findByItemAndDate(itemType, itemId, date);
        
        if (inventory == null) {
            Integer defaultStock = getDefaultStock(itemType, itemId);
            if (defaultStock != null && defaultStock > 0) {
                result.put("available", true);
                result.put("availableStock", defaultStock);
                result.put("message", "可预订");
            } else {
                result.put("available", false);
                result.put("message", "该日期暂不可预订");
            }
        } else {
            if (inventory.hasStock(quantity)) {
                result.put("available", true);
                result.put("availableStock", inventory.getAvailableStock());
                result.put("price", inventory.getPrice());
                result.put("message", "可预订");
            } else {
                result.put("available", false);
                result.put("availableStock", inventory.getAvailableStock());
                result.put("message", "库存不足，剩余" + inventory.getAvailableStock() + "份");
            }
        }
        
        return result;
    }

    @Override
    public Inventory getInventory(String itemType, Long itemId, LocalDate date) {
        return inventoryMapper.findByItemAndDate(itemType, itemId, date);
    }

    @Override
    @Transactional
    public void initInventory(String itemType, Long itemId, LocalDate startDate, LocalDate endDate,
                              Integer totalStock, BigDecimal price) {
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            Inventory existing = inventoryMapper.findByItemAndDate(itemType, itemId, current);
            if (existing == null) {
                Inventory inventory = new Inventory();
                inventory.setItemType(itemType);
                inventory.setItemId(itemId);
                inventory.setDate(current);
                inventory.setTotalStock(totalStock);
                inventory.setBookedCount(0);
                inventory.setPrice(price);
                inventory.setCreatedAt(LocalDateTime.now());
                inventory.setUpdatedAt(LocalDateTime.now());
                inventoryMapper.insert(inventory);
            }
            current = current.plusDays(1);
        }
    }
    
    private String generateBookingNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String random = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "BK" + dateStr + random;
    }
    
    private BigDecimal getItemPrice(String itemType, Long itemId) {
        switch (itemType) {
            case "scenic":
                ScenicSpot spot = scenicSpotMapper.selectById(itemId);
                return spot != null ? spot.getPrice() : BigDecimal.ZERO;
            case "hotel":
                Hotel hotel = hotelMapper.selectById(itemId);
                return hotel != null ? hotel.getMinPrice() : BigDecimal.ZERO;
            case "restaurant":
                Restaurant restaurant = restaurantMapper.selectById(itemId);
                return restaurant != null ? restaurant.getAveragePrice() : BigDecimal.ZERO;
            default:
                return BigDecimal.ZERO;
        }
    }
    
    private String getItemName(String itemType, Long itemId) {
        switch (itemType) {
            case "scenic":
                ScenicSpot spot = scenicSpotMapper.selectById(itemId);
                return spot != null ? spot.getName() : "";
            case "hotel":
                Hotel hotel = hotelMapper.selectById(itemId);
                return hotel != null ? hotel.getName() : "";
            case "restaurant":
                Restaurant restaurant = restaurantMapper.selectById(itemId);
                return restaurant != null ? restaurant.getName() : "";
            default:
                return "";
        }
    }
    
    private Integer getDefaultStock(String itemType, Long itemId) {
        switch (itemType) {
            case "scenic":
                ScenicSpot spot = scenicSpotMapper.selectById(itemId);
                return spot != null ? spot.getStock() : null;
            case "hotel":
                return 100;
            case "restaurant":
                return 50;
            default:
                return null;
        }
    }
}
