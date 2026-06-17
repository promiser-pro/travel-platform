package com.travel.service;

import com.travel.entity.Booking;
import com.travel.entity.Inventory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface BookingService {
    
    List<Booking> getUserBookings(Long userId);
    
    Booking getBookingById(Long bookingId, Long userId);
    
    Booking createBooking(Long userId, String itemType, Long itemId, LocalDate visitDate, 
                          Integer adultCount, Integer childCount, String contactName, 
                          String contactPhone, String contactEmail, String remark);
    
    boolean confirmBooking(Long userId, Long bookingId);
    
    boolean cancelBooking(Long userId, Long bookingId, String reason);
    
    boolean rescheduleBooking(Long userId, Long bookingId, LocalDate newDate);
    
    List<Inventory> getAvailableDates(String itemType, Long itemId, LocalDate startDate, LocalDate endDate);
    
    Map<String, Object> checkAvailability(String itemType, Long itemId, LocalDate date, int quantity);
    
    Inventory getInventory(String itemType, Long itemId, LocalDate date);
    
    void initInventory(String itemType, Long itemId, LocalDate startDate, LocalDate endDate, 
                       Integer totalStock, BigDecimal price);
}
