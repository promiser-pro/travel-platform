package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@TableName("inventory")
public class Inventory {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    @TableField("itemType")
    private String itemType;
    
    private Long itemId;
    
    private LocalDate date;
    
    private Integer totalStock;
    
    private Integer bookedCount;
    
    private Integer availableStock;
    
    private BigDecimal price;
    
    @TableField("createdAt")
    private LocalDateTime createdAt;
    
    @TableField("updatedAt")
    private LocalDateTime updatedAt;

    public Inventory() {
        this.bookedCount = 0;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getItemType() {
        return itemType;
    }

    public void setItemType(String itemType) {
        this.itemType = itemType;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public Integer getTotalStock() {
        return totalStock;
    }

    public void setTotalStock(Integer totalStock) {
        this.totalStock = totalStock;
        updateAvailableStock();
    }

    public Integer getBookedCount() {
        return bookedCount;
    }

    public void setBookedCount(Integer bookedCount) {
        this.bookedCount = bookedCount;
        updateAvailableStock();
    }

    public Integer getAvailableStock() {
        return availableStock;
    }

    public void setAvailableStock(Integer availableStock) {
        this.availableStock = availableStock;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    private void updateAvailableStock() {
        if (this.totalStock != null && this.bookedCount != null) {
            this.availableStock = Math.max(0, this.totalStock - this.bookedCount);
        }
    }
    
    public boolean hasStock(int quantity) {
        return this.availableStock != null && this.availableStock >= quantity;
    }
    
    public void book(int quantity) {
        if (hasStock(quantity)) {
            this.bookedCount = (this.bookedCount != null ? this.bookedCount : 0) + quantity;
            updateAvailableStock();
        }
    }
    
    public void release(int quantity) {
        this.bookedCount = Math.max(0, (this.bookedCount != null ? this.bookedCount : 0) - quantity);
        updateAvailableStock();
    }
}
