package com.travel.service;

import com.travel.entity.TicketType;

import java.util.List;

public interface TicketTypeService {
    List<TicketType> getByScenicSpotId(Long scenicSpotId);
    TicketType getById(Long id);
    boolean save(TicketType ticketType);
    void update(TicketType ticketType);
    void delete(Long id);
    
    // 库存管理
    boolean checkStock(Long ticketTypeId, Integer quantity);
    boolean reduceStock(Long ticketTypeId, Integer quantity);
    boolean increaseStock(Long ticketTypeId, Integer quantity);
}
