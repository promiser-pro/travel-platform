package com.travel.entity.dto;

import java.util.List;

public class ScenicSpotDetailWithRoutesDTO {
    private Long id;
    private String projectId;
    private String name;
    private String description;
    private java.math.BigDecimal price;
    private String address;
    private String region;
    private String type;
    private String imageUrl;
    private Integer stock;
    private java.math.BigDecimal rating;
    private Integer viewCount;
    private java.util.Date createdAt;
    private java.util.Date updatedAt;
    private List<RouteRecommendationDTO> recommendedRoutes;
    private String marketPositioning;
    private String targetDemographics;
    private String valueProposition;

    public ScenicSpotDetailWithRoutesDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProjectId() {
        return projectId;
    }

    public void setProjectId(String projectId) {
        this.projectId = projectId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public java.math.BigDecimal getPrice() {
        return price;
    }

    public void setPrice(java.math.BigDecimal price) {
        this.price = price;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public java.math.BigDecimal getRating() {
        return rating;
    }

    public void setRating(java.math.BigDecimal rating) {
        this.rating = rating;
    }

    public Integer getViewCount() {
        return viewCount;
    }

    public void setViewCount(Integer viewCount) {
        this.viewCount = viewCount;
    }

    public java.util.Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(java.util.Date createdAt) {
        this.createdAt = createdAt;
    }

    public java.util.Date getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(java.util.Date updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<RouteRecommendationDTO> getRecommendedRoutes() {
        return recommendedRoutes;
    }

    public void setRecommendedRoutes(List<RouteRecommendationDTO> recommendedRoutes) {
        this.recommendedRoutes = recommendedRoutes;
    }

    public String getMarketPositioning() {
        return marketPositioning;
    }

    public void setMarketPositioning(String marketPositioning) {
        this.marketPositioning = marketPositioning;
    }

    public String getTargetDemographics() {
        return targetDemographics;
    }

    public void setTargetDemographics(String targetDemographics) {
        this.targetDemographics = targetDemographics;
    }

    public String getValueProposition() {
        return valueProposition;
    }

    public void setValueProposition(String valueProposition) {
        this.valueProposition = valueProposition;
    }
}
