package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.util.Date;

@TableName("comment_statistics")
public class CommentStatistics {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long scenicSpotId;
    private Integer totalCount;
    private BigDecimal avgRating;
    private BigDecimal avgServiceRating;
    private BigDecimal avgEnvironmentRating;
    private BigDecimal avgValueRating;
    private Integer rating5Count;
    private Integer rating4Count;
    private Integer rating3Count;
    private Integer rating2Count;
    private Integer rating1Count;
    private Date updatedAt;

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

    public Integer getTotalCount() {
        return totalCount;
    }

    public void setTotalCount(Integer totalCount) {
        this.totalCount = totalCount;
    }

    public BigDecimal getAvgRating() {
        return avgRating;
    }

    public void setAvgRating(BigDecimal avgRating) {
        this.avgRating = avgRating;
    }

    public BigDecimal getAvgServiceRating() {
        return avgServiceRating;
    }

    public void setAvgServiceRating(BigDecimal avgServiceRating) {
        this.avgServiceRating = avgServiceRating;
    }

    public BigDecimal getAvgEnvironmentRating() {
        return avgEnvironmentRating;
    }

    public void setAvgEnvironmentRating(BigDecimal avgEnvironmentRating) {
        this.avgEnvironmentRating = avgEnvironmentRating;
    }

    public BigDecimal getAvgValueRating() {
        return avgValueRating;
    }

    public void setAvgValueRating(BigDecimal avgValueRating) {
        this.avgValueRating = avgValueRating;
    }

    public Integer getRating5Count() {
        return rating5Count;
    }

    public void setRating5Count(Integer rating5Count) {
        this.rating5Count = rating5Count;
    }

    public Integer getRating4Count() {
        return rating4Count;
    }

    public void setRating4Count(Integer rating4Count) {
        this.rating4Count = rating4Count;
    }

    public Integer getRating3Count() {
        return rating3Count;
    }

    public void setRating3Count(Integer rating3Count) {
        this.rating3Count = rating3Count;
    }

    public Integer getRating2Count() {
        return rating2Count;
    }

    public void setRating2Count(Integer rating2Count) {
        this.rating2Count = rating2Count;
    }

    public Integer getRating1Count() {
        return rating1Count;
    }

    public void setRating1Count(Integer rating1Count) {
        this.rating1Count = rating1Count;
    }

    public Date getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Date updatedAt) {
        this.updatedAt = updatedAt;
    }
}
