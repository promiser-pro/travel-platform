package com.travel.recommendation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.util.Date;

@TableName("user_similarity")
public class UserSimilarity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userIdA;
    private Long userIdB;
    private BigDecimal similarity;
    private Date updatedAt;

    public UserSimilarity() {}

    public UserSimilarity(Long userIdA, Long userIdB, BigDecimal similarity) {
        this.userIdA = userIdA;
        this.userIdB = userIdB;
        this.similarity = similarity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserIdA() { return userIdA; }
    public void setUserIdA(Long userIdA) { this.userIdA = userIdA; }
    public Long getUserIdB() { return userIdB; }
    public void setUserIdB(Long userIdB) { this.userIdB = userIdB; }
    public BigDecimal getSimilarity() { return similarity; }
    public void setSimilarity(BigDecimal similarity) { this.similarity = similarity; }
    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }
}
