package com.travel.entity;

import lombok.Data;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

@Data
public class RestaurantDetail {
    
    private Long id;
    
    @NotNull(message = "产品ID不能为空")
    private Long productId;
    
    @NotBlank(message = "餐馆描述不能为空")
    @Size(max = 2000, message = "描述长度不能超过2000字符")
    private String description;
    
    @NotBlank(message = "餐馆地址不能为空")
    @Size(max = 255, message = "地址长度不能超过255字符")
    private String address;
    
    @Pattern(regexp = "^[0-9\\-+()\\s]{7,20}$", message = "电话格式不正确")
    private String contactPhone;
    
    private BigDecimal latitude;
    
    private BigDecimal longitude;
    
    @NotBlank(message = "菜系类型不能为空")
    @Size(max = 100, message = "菜系类型长度不能超过100字符")
    private String cuisineType;
    
    @DecimalMin(value = "0.0", message = "人均价格不能为负数")
    @DecimalMax(value = "99999.99", message = "人均价格超出合理范围")
    private BigDecimal averagePrice;
    
    @NotBlank(message = "营业时间不能为空")
    @Size(max = 255, message = "营业时间长度不能超过255字符")
    private String openingHours;
    
    @Size(max = 10, message = "招牌菜数量不能超过10个")
    private List<String> specialtyDishes;
    
    private List<String> images;
    
    @Size(max = 10, message = "特色标签数量不能超过10个")
    private List<String> features;
    
    @Size(max = 100, message = "环境类型长度不能超过100字符")
    private String environment;
    
    @Min(value = 1, message = "容纳人数至少为1")
    @Max(value = 10000, message = "容纳人数超出合理范围")
    private Integer capacity;
    
    private Boolean hasPrivateRoom;
    
    private Boolean hasParking;
    
    private Boolean acceptsReservation;
}
