package com.travel.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 数据库迁移工具类
 * 用于添加 country 字段并回填数据
 */
@Component
public class DatabaseMigration {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public static void main(String[] args) {
        // 这里只是一个占位符，实际执行需要在 Spring 容器中运行
        System.out.println("Database migration utility. Please run this through Spring Boot.");
    }

    /**
     * 执行数据库迁移
     */
    public void runMigration() {
        try {
            // 1. 添加 country 字段
            System.out.println("Step 1: Adding country column to products table...");
            jdbcTemplate.execute("ALTER TABLE products ADD COLUMN country VARCHAR(50) DEFAULT NULL COMMENT '国家'");
            System.out.println("✓ Country column added successfully");

            // 2. 回填国内景点数据
            System.out.println("Step 2: Updating domestic attractions...");
            String domesticCities = "'北京','上海','浙江','四川','湖南','福建','海南','陕西','云南','安徽','江苏','山西','广西','甘肃','河北','江西','湖北','广东','重庆','宁夏','辽宁','吉林','天津','黑龙江','河南','山东','内蒙古'";
            String updateDomesticSql = "UPDATE products SET country = '中国' WHERE type = 'attraction' AND city IN (" + domesticCities + ")";
            int domesticCount = jdbcTemplate.update(updateDomesticSql);
            System.out.println("✓ Updated " + domesticCount + " domestic attractions");

            // 3. 回填国际景点数据
            System.out.println("Step 3: Updating international attractions...");
            String updateInternationalSql = "UPDATE products SET country = city WHERE type = 'attraction' AND city NOT IN (" + domesticCities + ")";
            int internationalCount = jdbcTemplate.update(updateInternationalSql);
            System.out.println("✓ Updated " + internationalCount + " international attractions");

            // 4. 将 country 字段设为 NOT NULL
            System.out.println("Step 4: Setting country column to NOT NULL...");
            jdbcTemplate.execute("ALTER TABLE products MODIFY country VARCHAR(50) NOT NULL");
            System.out.println("✓ Country column set to NOT NULL");

            System.out.println("\n=== Database migration completed successfully! ===");
        } catch (Exception e) {
            System.err.println("❌ Database migration failed:");
            e.printStackTrace();
        }
    }
}
