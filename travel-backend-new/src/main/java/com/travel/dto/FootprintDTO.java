package com.travel.dto;

import lombok.Data;

@Data
public class FootprintDTO {
    private String attractionName;
    private String attractionSlug;
    private String province;
    private String city;
    private Double latitude;
    private Double longitude;
    private String visitDate;
    private String notes;
    private Integer rating;
    private String photos;
}
