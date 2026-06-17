package com.travel.recommendation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.util.Date;

@TableName("recommend_log")
public class RecommendLog {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String source;
    private Integer itemCount;
    private Integer responseTime;
    private Date createdAt;

    public RecommendLog() {}

    public RecommendLog(Long userId, String source, Integer itemCount, Integer responseTime) {
        this.userId = userId;
        this.source = source;
        this.itemCount = itemCount;
        this.responseTime = responseTime;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public Integer getItemCount() { return itemCount; }
    public void setItemCount(Integer itemCount) { this.itemCount = itemCount; }
    public Integer getResponseTime() { return responseTime; }
    public void setResponseTime(Integer responseTime) { this.responseTime = responseTime; }
    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
