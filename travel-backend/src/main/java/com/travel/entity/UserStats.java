package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.util.Date;

@TableName("user_stats")
public class UserStats {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Integer userLevel;
    private Integer currentExp;
    private Integer nextLevelExp;
    private Integer totalMiles;
    private Integer provinceCount;
    private Integer cityCount;
    private Integer spotCount;
    private Integer badgeCount;
    private Date updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Integer getUserLevel() { return userLevel; }
    public void setUserLevel(Integer userLevel) { this.userLevel = userLevel; }
    public Integer getCurrentExp() { return currentExp; }
    public void setCurrentExp(Integer currentExp) { this.currentExp = currentExp; }
    public Integer getNextLevelExp() { return nextLevelExp; }
    public void setNextLevelExp(Integer nextLevelExp) { this.nextLevelExp = nextLevelExp; }
    public Integer getTotalMiles() { return totalMiles; }
    public void setTotalMiles(Integer totalMiles) { this.totalMiles = totalMiles; }
    public Integer getProvinceCount() { return provinceCount; }
    public void setProvinceCount(Integer provinceCount) { this.provinceCount = provinceCount; }
    public Integer getCityCount() { return cityCount; }
    public void setCityCount(Integer cityCount) { this.cityCount = cityCount; }
    public Integer getSpotCount() { return spotCount; }
    public void setSpotCount(Integer spotCount) { this.spotCount = spotCount; }
    public Integer getBadgeCount() { return badgeCount; }
    public void setBadgeCount(Integer badgeCount) { this.badgeCount = badgeCount; }
    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }
}
