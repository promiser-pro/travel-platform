package com.travel.recommendation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.util.Date;

@TableName("user_item_rating")
public class UserItemRating {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long itemId;
    private String itemType;
    private BigDecimal rating;
    private Integer behaviorCount;
    private Date lastBehaviorTime;
    private Date updatedAt;

    public UserItemRating() {}

    public UserItemRating(Long userId, Long itemId, String itemType, BigDecimal rating) {
        this.userId = userId;
        this.itemId = itemId;
        this.itemType = itemType;
        this.rating = rating;
        this.behaviorCount = 1;
        this.lastBehaviorTime = new Date();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getItemId() { return itemId; }
    public void setItemId(Long itemId) { this.itemId = itemId; }
    public String getItemType() { return itemType; }
    public void setItemType(String itemType) { this.itemType = itemType; }
    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public Integer getBehaviorCount() { return behaviorCount; }
    public void setBehaviorCount(Integer behaviorCount) { this.behaviorCount = behaviorCount; }
    public Date getLastBehaviorTime() { return lastBehaviorTime; }
    public void setLastBehaviorTime(Date lastBehaviorTime) { this.lastBehaviorTime = lastBehaviorTime; }
    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }
}
