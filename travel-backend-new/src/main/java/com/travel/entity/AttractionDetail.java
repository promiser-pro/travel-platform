package com.travel.entity;

import lombok.Data;

import java.util.List;

@Data
public class AttractionDetail {
    private Long id;
    private Long productId;
    private String description;
    private String bestSeason;
    private String openingHours;
    private String address;
    private Double latitude;
    private Double longitude;
    private List<String> images;
    private String duration;
}
