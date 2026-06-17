package com.travel.validator;

import com.travel.entity.RestaurantDetail;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Component
public class RestaurantValidator {

    private static final Pattern PHONE_PATTERN = Pattern.compile("^[0-9\\-+()\\s]{7,20}$");
    private static final Pattern SLUG_PATTERN = Pattern.compile("^[a-z0-9-]+$");
    private static final BigDecimal MIN_PRICE = BigDecimal.ZERO;
    private static final BigDecimal MAX_PRICE = new BigDecimal("99999.99");
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_ADDRESS_LENGTH = 255;
    private static final int MAX_DESCRIPTION_LENGTH = 2000;
    private static final int MAX_SPECIALTY_DISHES = 10;
    private static final int MAX_FEATURES = 10;
    private static final int MIN_CAPACITY = 1;
    private static final int MAX_CAPACITY = 10000;

    public ValidationResult validate(RestaurantDetail restaurant) {
        List<String> errors = new ArrayList<>();

        validateBasicInfo(restaurant, errors);
        validateContactInfo(restaurant, errors);
        validateLocation(restaurant, errors);
        validateCuisineInfo(restaurant, errors);
        validateCapacity(restaurant, errors);
        validateLists(restaurant, errors);

        return new ValidationResult(errors.isEmpty(), errors);
    }

    private void validateBasicInfo(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getProductId() == null) {
            errors.add("产品ID不能为空");
        }

        if (restaurant.getDescription() == null || restaurant.getDescription().trim().isEmpty()) {
            errors.add("餐馆描述不能为空");
        } else if (restaurant.getDescription().length() > MAX_DESCRIPTION_LENGTH) {
            errors.add("描述长度不能超过" + MAX_DESCRIPTION_LENGTH + "字符");
        }

        if (restaurant.getAddress() == null || restaurant.getAddress().trim().isEmpty()) {
            errors.add("餐馆地址不能为空");
        } else if (restaurant.getAddress().length() > MAX_ADDRESS_LENGTH) {
            errors.add("地址长度不能超过" + MAX_ADDRESS_LENGTH + "字符");
        }
    }

    private void validateContactInfo(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getContactPhone() != null && !restaurant.getContactPhone().trim().isEmpty()) {
            if (!PHONE_PATTERN.matcher(restaurant.getContactPhone()).matches()) {
                errors.add("联系电话格式不正确，应为7-20位数字、横线或括号");
            }
        }
    }

    private void validateLocation(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getLatitude() != null) {
            BigDecimal lat = restaurant.getLatitude();
            if (lat.compareTo(new BigDecimal("-90")) < 0 || lat.compareTo(new BigDecimal("90")) > 0) {
                errors.add("纬度必须在-90到90之间");
            }
        }

        if (restaurant.getLongitude() != null) {
            BigDecimal lng = restaurant.getLongitude();
            if (lng.compareTo(new BigDecimal("-180")) < 0 || lng.compareTo(new BigDecimal("180")) > 0) {
                errors.add("经度必须在-180到180之间");
            }
        }

        if ((restaurant.getLatitude() == null) != (restaurant.getLongitude() == null)) {
            errors.add("经纬度必须同时为空或同时有值");
        }
    }

    private void validateCuisineInfo(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getCuisineType() == null || restaurant.getCuisineType().trim().isEmpty()) {
            errors.add("菜系类型不能为空");
        }

        if (restaurant.getAveragePrice() != null) {
            BigDecimal price = restaurant.getAveragePrice();
            if (price.compareTo(MIN_PRICE) < 0) {
                errors.add("人均价格不能为负数");
            }
            if (price.compareTo(MAX_PRICE) > 0) {
                errors.add("人均价格不能超过" + MAX_PRICE);
            }
        }

        if (restaurant.getOpeningHours() == null || restaurant.getOpeningHours().trim().isEmpty()) {
            errors.add("营业时间不能为空");
        }
    }

    private void validateCapacity(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getCapacity() != null) {
            int capacity = restaurant.getCapacity();
            if (capacity < MIN_CAPACITY) {
                errors.add("容纳人数至少为" + MIN_CAPACITY);
            }
            if (capacity > MAX_CAPACITY) {
                errors.add("容纳人数不能超过" + MAX_CAPACITY);
            }
        }
    }

    private void validateLists(RestaurantDetail restaurant, List<String> errors) {
        if (restaurant.getSpecialtyDishes() != null && restaurant.getSpecialtyDishes().size() > MAX_SPECIALTY_DISHES) {
            errors.add("招牌菜数量不能超过" + MAX_SPECIALTY_DISHES + "个");
        }

        if (restaurant.getFeatures() != null && restaurant.getFeatures().size() > MAX_FEATURES) {
            errors.add("特色标签数量不能超过" + MAX_FEATURES + "个");
        }

        if (restaurant.getImages() != null) {
            for (String image : restaurant.getImages()) {
                if (image != null && image.length() > 500) {
                    errors.add("图片URL长度不能超过500字符");
                    break;
                }
            }
        }
    }

    public static class ValidationResult {
        private final boolean valid;
        private final List<String> errors;

        public ValidationResult(boolean valid, List<String> errors) {
            this.valid = valid;
            this.errors = errors;
        }

        public boolean isValid() {
            return valid;
        }

        public List<String> getErrors() {
            return errors;
        }

        public String getErrorMessage() {
            return String.join("; ", errors);
        }
    }
}
