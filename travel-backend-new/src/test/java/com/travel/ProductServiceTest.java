package com.travel;

import com.travel.service.ProductService;
import com.travel.service.ReviewService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class ProductServiceTest {

    @Autowired
    private ProductService productService;

    @Autowired
    private ReviewService reviewService;

    @Test
    void testGetHotProducts_ShouldNotThrowException() {
        assertDoesNotThrow(() -> {
            var products = productService.getHotProducts("attraction", 6);
            assertNotNull(products);
        }, "获取热门景点不应抛出异常");
    }

    @Test
    void testGetHotProducts_WithHotelType_ShouldReturnList() {
        var products = productService.getHotProducts("hotel", 6);
        assertNotNull(products, "酒店列表不应为null");
    }

    @Test
    void testGetHotProducts_WithRestaurantType_ShouldReturnList() {
        var products = productService.getHotProducts("restaurant", 6);
        assertNotNull(products, "餐饮列表不应为null");
    }

    @Test
    void testGetHotProducts_WithNullType_ShouldReturnList() {
        var products = productService.getHotProducts(null, 6);
        assertNotNull(products, "产品列表不应为null");
    }

    @Test
    void testGetHotAttractionsByRegion_Domestic_ShouldReturnList() {
        var products = productService.getHotAttractionsByRegion("attraction", "domestic", 6);
        assertNotNull(products, "国内热门景点列表不应为null");
    }

    @Test
    void testGetHotAttractionsByRegion_International_ShouldReturnList() {
        var products = productService.getHotAttractionsByRegion("attraction", "international", 6);
        assertNotNull(products, "国外热门景点列表不应为null");
    }

    @Test
    void testReviewCount_ShouldNotCauseSQLException() {
        var products = productService.getHotProducts("attraction", 6);
        assertNotNull(products);
        
        for (var product : products) {
            assertDoesNotThrow(() -> {
                int count = reviewService.countByScenicSpotId(product.getId());
                assertTrue(count >= 0, "评价数量应大于等于0");
            }, "统计评价数量不应抛出SQL异常");
        }
    }

    @Test
    void testReviewCount_WithNullId_ShouldReturnZero() {
        int count = reviewService.countByScenicSpotId(null);
        assertEquals(0, count, "null ID应返回0");
    }

    @Test
    void testProductReviewCount_ShouldBeNonNegative() {
        var products = productService.getHotProducts("attraction", 10);
        assertNotNull(products);
        
        for (var product : products) {
            assertNotNull(product.getReviewCount(), "评价数量不应为null");
            assertTrue(product.getReviewCount() >= 0, "评价数量应大于等于0: " + product.getName());
        }
    }

    @Test
    void testProductRating_ShouldBeValid() {
        var products = productService.getHotProducts("attraction", 10);
        assertNotNull(products);
        
        for (var product : products) {
            if (product.getRating() != null) {
                assertTrue(product.getRating() >= 0 && product.getRating() <= 5, 
                    "评分应在0-5之间: " + product.getName() + " = " + product.getRating());
            }
        }
    }

    @Test
    void testProductPrice_ShouldBeNonNegative() {
        var products = productService.getHotProducts("attraction", 10);
        assertNotNull(products);
        
        for (var product : products) {
            if (product.getPriceStart() != null) {
                assertTrue(product.getPriceStart() >= 0, 
                    "价格应大于等于0: " + product.getName());
            }
        }
    }
}
