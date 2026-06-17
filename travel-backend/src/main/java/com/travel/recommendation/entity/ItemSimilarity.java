package com.travel.recommendation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.math.BigDecimal;
import java.util.Date;

@TableName("item_similarity")
public class ItemSimilarity {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long itemIdA;
    private Long itemIdB;
    private String itemType;
    private BigDecimal similarity;
    private Date updatedAt;

    public ItemSimilarity() {}

    public ItemSimilarity(Long itemIdA, Long itemIdB, String itemType, BigDecimal similarity) {
        this.itemIdA = itemIdA;
        this.itemIdB = itemIdB;
        this.itemType = itemType;
        this.similarity = similarity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getItemIdA() { return itemIdA; }
    public void setItemIdA(Long itemIdA) { this.itemIdA = itemIdA; }
    public Long getItemIdB() { return itemIdB; }
    public void setItemIdB(Long itemIdB) { this.itemIdB = itemIdB; }
    public String getItemType() { return itemType; }
    public void setItemType(String itemType) { this.itemType = itemType; }
    public BigDecimal getSimilarity() { return similarity; }
    public void setSimilarity(BigDecimal similarity) { this.similarity = similarity; }
    public Date getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Date updatedAt) { this.updatedAt = updatedAt; }
}
