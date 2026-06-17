package com.travel.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class OrderCreateDTO {

    @NotNull(message = "产品ID不能为空")
    private Long productId;

    @NotBlank(message = "联系人姓名不能为空")
    @Size(min = 2, max = 20, message = "姓名长度为2-20个字符")
    private String contactName;

    @NotBlank(message = "手机号不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    private String contactPhone;

    @NotNull(message = "出行日期不能为空")
    @Future(message = "出行日期必须晚于今天")
    private LocalDate travelDate;

    @Min(value = 1, message = "成人数量至少为1")
    @Max(value = 20, message = "成人数量不能超过20")
    private Integer adultCount = 1;

    @Min(value = 0, message = "儿童数量不能为负数")
    @Max(value = 10, message = "儿童数量不能超过10")
    private Integer childCount = 0;

    private String productSlug;

    private String remark;

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getContactName() {
        return contactName;
    }

    public void setContactName(String contactName) {
        this.contactName = contactName;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public LocalDate getTravelDate() {
        return travelDate;
    }

    public void setTravelDate(LocalDate travelDate) {
        this.travelDate = travelDate;
    }

    public Integer getAdultCount() {
        return adultCount;
    }

    public void setAdultCount(Integer adultCount) {
        this.adultCount = adultCount;
    }

    public Integer getChildCount() {
        return childCount;
    }

    public void setChildCount(Integer childCount) {
        this.childCount = childCount;
    }

    public String getProductSlug() {
        return productSlug;
    }

    public void setProductSlug(String productSlug) {
        this.productSlug = productSlug;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}
