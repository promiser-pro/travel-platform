package com.travel.util;

import com.travel.entity.Food;
import com.travel.entity.Hotel;
import com.travel.entity.TravelNote;
import com.travel.service.FoodService;
import com.travel.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 实体化补全工具类
 * 用于从旅行笔记中提取餐饮和酒店信息，并补充完整的实体数据
 */
@Component
public class EntityCompletionUtils {

    @Autowired
    private FoodService foodService;

    @Autowired
    private HotelService hotelService;

    // 餐饮相关正则表达式
    private static final Pattern RESTAURANT_NAME_PATTERN = Pattern.compile("(?:餐厅|饭店|餐馆|菜馆|酒楼|食府|食堂|小吃|快餐|面馆|烧烤|火锅|料理|寿司|披萨|汉堡|咖啡馆|茶室|酒吧)[:：]?\s*(.+?)(?=\s*(地址|电话|菜系|人均|特色|营业时间|$))");
    private static final Pattern ADDRESS_PATTERN = Pattern.compile("(?:地址|位置|地点)[:：]?\s*(.+?)(?=\s*(电话|菜系|人均|特色|营业时间|$))");
    private static final Pattern PHONE_PATTERN = Pattern.compile("(?:电话|联系电话|联系方式)[:：]?\s*(1[3-9]\\d{9}|0\\d{2,3}-?\\d{7,8})");
    private static final Pattern CUISINE_PATTERN = Pattern.compile("(?:菜系|类型|种类)[:：]?\s*(.+?)(?=\s*(地址|电话|人均|特色|营业时间|$))");
    private static final Pattern AVERAGE_PRICE_PATTERN = Pattern.compile("(?:人均|人均消费|消费)[:：]?\s*¥?\s*(\\d+)(?=\s*(元|地址|电话|菜系|特色|营业时间|$))");
    private static final Pattern SPECIAL_DISH_PATTERN = Pattern.compile("(?:特色|特色菜|推荐菜|招牌菜)[:：]?\s*(.+?)(?=\s*(地址|电话|菜系|人均|营业时间|$))");
    private static final Pattern BUSINESS_HOURS_PATTERN = Pattern.compile("(?:营业时间|开放时间|营业)[:：]?\s*(.+?)(?=\s*(地址|电话|菜系|人均|特色|$))");

    // 酒店相关正则表达式
    private static final Pattern HOTEL_NAME_PATTERN = Pattern.compile("(?:酒店|宾馆|旅馆|旅社|民宿|客栈|度假村|山庄|公寓)[:：]?\s*(.+?)(?=\s*(地址|电话|星级|房型|价格|设施|评分|$))");
    private static final Pattern HOTEL_ADDRESS_PATTERN = Pattern.compile("(?:地址|位置|地点)[:：]?\s*(.+?)(?=\s*(电话|星级|房型|价格|设施|评分|$))");
    private static final Pattern HOTEL_PHONE_PATTERN = Pattern.compile("(?:电话|联系电话|联系方式)[:：]?\s*(1[3-9]\\d{9}|0\\d{2,3}-?\\d{7,8})");
    private static final Pattern STAR_RATING_PATTERN = Pattern.compile("(?:星级|级别)[:：]?\s*(\\d+星|五星|四星|三星|二星|一星)");
    private static final Pattern ROOM_TYPE_PATTERN = Pattern.compile("(?:房型|房间类型|客房)[:：]?\s*(.+?)(?=\s*(地址|电话|星级|价格|设施|评分|$))");
    private static final Pattern PRICE_RANGE_PATTERN = Pattern.compile("(?:价格|价格区间|房价)[:：]?\s*¥?\s*(\\d+)[-~]\s*¥?\s*(\\d+)");
    private static final Pattern FACILITIES_PATTERN = Pattern.compile("(?:设施|服务|配套)[:：]?\s*(.+?)(?=\s*(地址|电话|星级|房型|价格|评分|$))");
    private static final Pattern RATING_PATTERN = Pattern.compile("(?:评分|评价|星级)[:：]?\s*(\\d+(?:\\.\\d+)?)");

    /**
     * 处理旅行笔记，提取并补全餐饮和酒店实体信息
     * @param travelNote 旅行笔记
     */
    public void processTravelNote(TravelNote travelNote) {
        if (travelNote == null || travelNote.getContent() == null) {
            return;
        }

        String content = travelNote.getContent();

        // 提取餐饮信息
        List<Map<String, String>> restaurantInfos = extractRestaurantInfo(content);
        for (Map<String, String> info : restaurantInfos) {
            completeAndSaveFood(info);
        }

        // 提取酒店信息
        List<Map<String, String>> hotelInfos = extractHotelInfo(content);
        for (Map<String, String> info : hotelInfos) {
            completeAndSaveHotel(info);
        }
    }

    /**
     * 提取餐饮信息
     * @param content 笔记内容
     * @return 餐饮信息列表
     */
    private List<Map<String, String>> extractRestaurantInfo(String content) {
        List<Map<String, String>> result = new ArrayList<>();
        Matcher nameMatcher = RESTAURANT_NAME_PATTERN.matcher(content);

        while (nameMatcher.find()) {
            Map<String, String> info = new HashMap<>();
            info.put("name", nameMatcher.group(1).trim());

            // 提取地址
            Matcher addressMatcher = ADDRESS_PATTERN.matcher(content);
            if (addressMatcher.find()) {
                info.put("address", addressMatcher.group(1).trim());
            }

            // 提取电话
            Matcher phoneMatcher = PHONE_PATTERN.matcher(content);
            if (phoneMatcher.find()) {
                info.put("phone", phoneMatcher.group(1).trim());
            }

            // 提取菜系
            Matcher cuisineMatcher = CUISINE_PATTERN.matcher(content);
            if (cuisineMatcher.find()) {
                info.put("cuisine", cuisineMatcher.group(1).trim());
            }

            // 提取人均消费
            Matcher priceMatcher = AVERAGE_PRICE_PATTERN.matcher(content);
            if (priceMatcher.find()) {
                info.put("averagePrice", priceMatcher.group(1).trim());
            }

            // 提取特色菜品
            Matcher dishMatcher = SPECIAL_DISH_PATTERN.matcher(content);
            if (dishMatcher.find()) {
                info.put("specialDish", dishMatcher.group(1).trim());
            }

            // 提取营业时间
            Matcher hoursMatcher = BUSINESS_HOURS_PATTERN.matcher(content);
            if (hoursMatcher.find()) {
                info.put("businessHours", hoursMatcher.group(1).trim());
            }

            result.add(info);
        }

        return result;
    }

    /**
     * 提取酒店信息
     * @param content 笔记内容
     * @return 酒店信息列表
     */
    private List<Map<String, String>> extractHotelInfo(String content) {
        List<Map<String, String>> result = new ArrayList<>();
        Matcher nameMatcher = HOTEL_NAME_PATTERN.matcher(content);

        while (nameMatcher.find()) {
            Map<String, String> info = new HashMap<>();
            info.put("name", nameMatcher.group(1).trim());

            // 提取地址
            Matcher addressMatcher = HOTEL_ADDRESS_PATTERN.matcher(content);
            if (addressMatcher.find()) {
                info.put("address", addressMatcher.group(1).trim());
            }

            // 提取电话
            Matcher phoneMatcher = HOTEL_PHONE_PATTERN.matcher(content);
            if (phoneMatcher.find()) {
                info.put("phone", phoneMatcher.group(1).trim());
            }

            // 提取星级
            Matcher starMatcher = STAR_RATING_PATTERN.matcher(content);
            if (starMatcher.find()) {
                info.put("starRating", starMatcher.group(1).trim());
            }

            // 提取房型
            Matcher roomMatcher = ROOM_TYPE_PATTERN.matcher(content);
            if (roomMatcher.find()) {
                info.put("roomType", roomMatcher.group(1).trim());
            }

            // 提取价格区间
            Matcher priceMatcher = PRICE_RANGE_PATTERN.matcher(content);
            if (priceMatcher.find()) {
                info.put("minPrice", priceMatcher.group(1).trim());
                info.put("maxPrice", priceMatcher.group(2).trim());
            }

            // 提取设施
            Matcher facilitiesMatcher = FACILITIES_PATTERN.matcher(content);
            if (facilitiesMatcher.find()) {
                info.put("facilities", facilitiesMatcher.group(1).trim());
            }

            // 提取评分
            Matcher ratingMatcher = RATING_PATTERN.matcher(content);
            if (ratingMatcher.find()) {
                info.put("rating", ratingMatcher.group(1).trim());
            }

            result.add(info);
        }

        return result;
    }

    /**
     * 补全并保存餐饮信息
     * @param info 餐饮信息
     */
    private void completeAndSaveFood(Map<String, String> info) {
        String name = info.get("name");
        if (name == null || name.isEmpty()) {
            return;
        }

        // 检查是否已存在
        Food existingFood = findExistingFood(name);
        Food food;

        if (existingFood != null) {
            food = existingFood;
        } else {
            food = new Food();
            food.setName(name);
        }

        // 补全信息
        if (info.containsKey("address")) {
            food.setAddress(info.get("address"));
        }

        if (info.containsKey("cuisine")) {
            food.setType(info.get("cuisine"));
        }

        if (info.containsKey("averagePrice")) {
            try {
                food.setAveragePrice(Double.parseDouble(info.get("averagePrice")));
            } catch (NumberFormatException e) {
                // 忽略格式错误
            }
        }

        if (info.containsKey("phone")) {
            food.setPhone(info.get("phone"));
        }

        if (info.containsKey("specialDish")) {
            food.setSpecialDish(info.get("specialDish"));
        }

        if (info.containsKey("businessHours")) {
            food.setBusinessHours(info.get("businessHours"));
        }

        // 构建描述
        StringBuilder description = new StringBuilder();
        if (info.containsKey("specialDish")) {
            description.append("特色菜品：").append(info.get("specialDish")).append("。");
        }
        if (info.containsKey("businessHours")) {
            description.append("营业时间：").append(info.get("businessHours")).append("。");
        }
        if (info.containsKey("phone")) {
            description.append("联系电话：").append(info.get("phone")).append("。");
        }

        if (description.length() > 0) {
            food.setDescription(description.toString());
        }

        // 保存或更新
        if (existingFood != null) {
            foodService.updateById(food);
        } else {
            foodService.save(food);
        }
    }

    /**
     * 补全并保存酒店信息
     * @param info 酒店信息
     */
    private void completeAndSaveHotel(Map<String, String> info) {
        String name = info.get("name");
        if (name == null || name.isEmpty()) {
            return;
        }

        // 检查是否已存在
        Hotel existingHotel = findExistingHotel(name);
        Hotel hotel;

        if (existingHotel != null) {
            hotel = existingHotel;
        } else {
            hotel = new Hotel();
            hotel.setName(name);
            hotel.setType("酒店");
        }

        // 补全信息
        if (info.containsKey("address")) {
            hotel.setAddress(info.get("address"));
        }

        if (info.containsKey("facilities")) {
            hotel.setFacilities(info.get("facilities"));
        }

        if (info.containsKey("minPrice")) {
            try {
                hotel.setMinPrice(new BigDecimal(info.get("minPrice")));
            } catch (NumberFormatException e) {
                // 忽略格式错误
            }
        }

        if (info.containsKey("maxPrice")) {
            try {
                hotel.setMaxPrice(new BigDecimal(info.get("maxPrice")));
            } catch (NumberFormatException e) {
                // 忽略格式错误
            }
        }

        if (info.containsKey("rating")) {
            try {
                hotel.setRating(new BigDecimal(info.get("rating")));
            } catch (NumberFormatException e) {
                // 忽略格式错误
            }
        }

        if (info.containsKey("phone")) {
            hotel.setPhone(info.get("phone"));
        }

        if (info.containsKey("starRating")) {
            hotel.setStarRating(info.get("starRating"));
        }

        if (info.containsKey("roomType")) {
            hotel.setRoomType(info.get("roomType"));
        }

        // 构建描述
        StringBuilder description = new StringBuilder();
        if (info.containsKey("starRating")) {
            description.append("星级：").append(info.get("starRating")).append("。");
        }
        if (info.containsKey("roomType")) {
            description.append("房型：").append(info.get("roomType")).append("。");
        }
        if (info.containsKey("phone")) {
            description.append("联系电话：").append(info.get("phone")).append("。");
        }

        if (description.length() > 0) {
            hotel.setDescription(description.toString());
        }

        // 保存或更新
        if (existingHotel != null) {
            hotelService.updateById(hotel);
        } else {
            hotelService.save(hotel);
        }
    }

    /**
     * 查找已存在的餐饮信息
     * @param name 餐饮名称
     * @return 餐饮实体
     */
    private Food findExistingFood(String name) {
        // 这里需要根据实际的FoodService实现来查询
        // 暂时返回null，实际实现需要调用foodService的查询方法
        return null;
    }

    /**
     * 查找已存在的酒店信息
     * @param name 酒店名称
     * @return 酒店实体
     */
    private Hotel findExistingHotel(String name) {
        // 这里需要根据实际的HotelService实现来查询
        // 暂时返回null，实际实现需要调用hotelService的查询方法
        return null;
    }
}
