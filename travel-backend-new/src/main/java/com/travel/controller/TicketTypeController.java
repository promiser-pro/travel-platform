package com.travel.controller;

import com.travel.entity.TicketType;
import com.travel.service.TicketTypeService;
import com.travel.common.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ticket-types")
public class TicketTypeController {
    @Autowired
    private TicketTypeService ticketTypeService;

    @GetMapping("/scenic-spot/{scenicSpotId}")
    public List<TicketType> getByScenicSpotId(@PathVariable Long scenicSpotId) {
        return ticketTypeService.getByScenicSpotId(scenicSpotId);
    }

    @GetMapping("/{id}")
    public TicketType getById(@PathVariable Long id) {
        return ticketTypeService.getById(id);
    }

    @PostMapping
    public void save(@RequestBody TicketType ticketType) {
        ticketTypeService.save(ticketType);
    }

    @PutMapping
    public void update(@RequestBody TicketType ticketType) {
        ticketTypeService.update(ticketType);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        ticketTypeService.delete(id);
    }

    // 库存管理接口
    @PostMapping("/check-stock")
    public Result checkStock(@RequestParam Long ticketTypeId, @RequestParam Integer quantity) {
        boolean result = ticketTypeService.checkStock(ticketTypeId, quantity);
        return Result.success(result);
    }

    @PostMapping("/reduce-stock")
    public Result reduceStock(@RequestParam Long ticketTypeId, @RequestParam Integer quantity) {
        boolean result = ticketTypeService.reduceStock(ticketTypeId, quantity);
        return result ? Result.success() : Result.error("库存不足");
    }

    @PostMapping("/increase-stock")
    public Result increaseStock(@RequestParam Long ticketTypeId, @RequestParam Integer quantity) {
        boolean result = ticketTypeService.increaseStock(ticketTypeId, quantity);
        return result ? Result.success() : Result.error("操作失败");
    }
}
