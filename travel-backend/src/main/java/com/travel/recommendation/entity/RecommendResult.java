package com.travel.recommendation.entity;

import java.math.BigDecimal;

public class RecommendResult {
    private Long itemId;
    private String itemType;
    private BigDecimal score;
    private String source;
    private Object item;
    private FallbackItem fallbackItem;

    public RecommendResult() {}

    public RecommendResult(Long itemId, String itemType, BigDecimal score, String source) {
        this.itemId = itemId;
        this.itemType = itemType;
        this.score = score;
        this.source = source;
    }

    public Long getItemId() { return itemId; }
    public void setItemId(Long itemId) { this.itemId = itemId; }
    public String getItemType() { return itemType; }
    public void setItemType(String itemType) { this.itemType = itemType; }
    public BigDecimal getScore() { return score; }
    public void setScore(BigDecimal score) { this.score = score; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public Object getItem() { return item; }
    public void setItem(Object item) { this.item = item; }
    public FallbackItem getFallbackItem() { return fallbackItem; }
    public void setFallbackItem(FallbackItem fallbackItem) { this.fallbackItem = fallbackItem; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long itemId;
        private String itemType;
        private BigDecimal score;
        private String source;
        private Object item;
        private FallbackItem fallbackItem;

        public Builder itemId(Long itemId) { this.itemId = itemId; return this; }
        public Builder itemType(String itemType) { this.itemType = itemType; return this; }
        public Builder score(BigDecimal score) { this.score = score; return this; }
        public Builder source(String source) { this.source = source; return this; }
        public Builder item(Object item) { this.item = item; return this; }
        public Builder fallbackItem(FallbackItem fallbackItem) { this.fallbackItem = fallbackItem; return this; }

        public RecommendResult build() {
            RecommendResult result = new RecommendResult();
            result.itemId = this.itemId;
            result.itemType = this.itemType;
            result.score = this.score;
            result.source = this.source;
            result.item = this.item;
            result.fallbackItem = this.fallbackItem;
            return result;
        }
    }

    public static class FallbackItem {
        private Long id;
        private String name;
        private String region;
        private String type;
        private String imageUrl;
        private Double rating;
        private Integer viewCount;
        private String description;

        public FallbackItem() {}

        public FallbackItem(Long id, String name, String region, String type, String imageUrl, Double rating, Integer viewCount, String description) {
            this.id = id;
            this.name = name;
            this.region = region;
            this.type = type;
            this.imageUrl = imageUrl;
            this.rating = rating;
            this.viewCount = viewCount;
            this.description = description;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getRegion() { return region; }
        public void setRegion(String region) { this.region = region; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public Double getRating() { return rating; }
        public void setRating(Double rating) { this.rating = rating; }
        public Integer getViewCount() { return viewCount; }
        public void setViewCount(Integer viewCount) { this.viewCount = viewCount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}
