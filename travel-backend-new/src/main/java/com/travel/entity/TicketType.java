package com.travel.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Date;

@Data
@TableName("ticket_type")
public class TicketType {
    @TableId
    private Long id;
    private Long scenicSpotId;
    private String name;
    private BigDecimal originalPrice;
    private BigDecimal price;
    private Integer stock;
    private String notes;
    private Date createdAt;
    private Date updatedAt;
}
