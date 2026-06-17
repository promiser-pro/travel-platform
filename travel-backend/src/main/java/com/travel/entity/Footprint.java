package com.travel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

import java.util.Date;

@TableName("footprint")
public class Footprint {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String province;
    private String city;
    private String scenicSpot;
    private Double latitude;
    private Double longitude;
    private String notes;
    private String images;
    private Date visitDate;
    private Date createdAt;

    public Footprint() {}

    public Footprint(Long userId, String province, String city, String scenicSpot, Double latitude, Double longitude) {
        this.userId = userId;
        this.province = province;
        this.city = city;
        this.scenicSpot = scenicSpot;
        this.latitude = latitude;
        this.longitude = longitude;
        this.visitDate = new Date();
        this.createdAt = new Date();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getProvince() { return province; }
    public void setProvince(String province) { this.province = province; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getScenicSpot() { return scenicSpot; }
    public void setScenicSpot(String scenicSpot) { this.scenicSpot = scenicSpot; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getImages() { return images; }
    public void setImages(String images) { this.images = images; }
    public Date getVisitDate() { return visitDate; }
    public void setVisitDate(Date visitDate) { this.visitDate = visitDate; }
    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
