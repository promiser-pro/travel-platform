package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.util.Date;

@TableName("user_badge")
public class UserBadge {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String badgeCode;
    private String badgeName;
    private String badgeDescription;
    private String badgeIcon;
    private Integer badgeLevel;
    private Integer badgePoints;
    private Date earnedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getBadgeCode() { return badgeCode; }
    public void setBadgeCode(String badgeCode) { this.badgeCode = badgeCode; }
    public String getBadgeName() { return badgeName; }
    public void setBadgeName(String badgeName) { this.badgeName = badgeName; }
    public String getBadgeDescription() { return badgeDescription; }
    public void setBadgeDescription(String badgeDescription) { this.badgeDescription = badgeDescription; }
    public String getBadgeIcon() { return badgeIcon; }
    public void setBadgeIcon(String badgeIcon) { this.badgeIcon = badgeIcon; }
    public Integer getBadgeLevel() { return badgeLevel; }
    public void setBadgeLevel(Integer badgeLevel) { this.badgeLevel = badgeLevel; }
    public Integer getBadgePoints() { return badgePoints; }
    public void setBadgePoints(Integer badgePoints) { this.badgePoints = badgePoints; }
    public Date getEarnedAt() { return earnedAt; }
    public void setEarnedAt(Date earnedAt) { this.earnedAt = earnedAt; }
}
