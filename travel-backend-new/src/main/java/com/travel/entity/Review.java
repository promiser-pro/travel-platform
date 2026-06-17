package com.travel.entity;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.util.Date;

@TableName("review")
public class Review {
    @TableId
    private Long id;
    private Long scenicSpotId;
    private Long userId;
    private String username;
    private BigDecimal scoreOverall;
    private BigDecimal scoreScenery;
    private BigDecimal scoreFun;
    private BigDecimal scoreValue;
    private String content;
    private String images;
    private Date createdAt;
    private Date updatedAt;
    private Integer likeCount;
    private Integer replyCount;
    private Long parentId;
    private String status;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getScenicSpotId() {
        return scenicSpotId;
    }

    public void setScenicSpotId(Long scenicSpotId) {
        this.scenicSpotId = scenicSpotId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public BigDecimal getScoreOverall() {
        return scoreOverall;
    }

    public void setScoreOverall(BigDecimal scoreOverall) {
        this.scoreOverall = scoreOverall;
    }

    public BigDecimal getScoreScenery() {
        return scoreScenery;
    }

    public void setScoreScenery(BigDecimal scoreScenery) {
        this.scoreScenery = scoreScenery;
    }

    public BigDecimal getScoreFun() {
        return scoreFun;
    }

    public void setScoreFun(BigDecimal scoreFun) {
        this.scoreFun = scoreFun;
    }

    public BigDecimal getScoreValue() {
        return scoreValue;
    }

    public void setScoreValue(BigDecimal scoreValue) {
        this.scoreValue = scoreValue;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getImages() {
        return images;
    }

    public void setImages(String images) {
        this.images = images;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Date updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Integer getLikeCount() {
        return likeCount;
    }

    public void setLikeCount(Integer likeCount) {
        this.likeCount = likeCount;
    }

    public Integer getReplyCount() {
        return replyCount;
    }

    public void setReplyCount(Integer replyCount) {
        this.replyCount = replyCount;
    }

    public Long getParentId() {
        return parentId;
    }

    public void setParentId(Long parentId) {
        this.parentId = parentId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
