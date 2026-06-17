package com.travel.entity;

import lombok.Data;

import java.util.List;

@Data
public class HotelDetail {
    private Long id;
    private Long productId;
    private String description;
    private Integer starLevel; // 3-5
    private List<String> facilities;
    private String checkInTime;
    private String checkOutTime;
    private List<String> images;
    private List<RoomType> roomTypes;

    @Data
    public static class RoomType {
        private String name;
        private Double price;
        private String description;
    }
}
