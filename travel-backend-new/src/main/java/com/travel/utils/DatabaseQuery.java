package com.travel.utils;

import com.travel.entity.Product;
import com.travel.mapper.ProductMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 数据库查询工具类
 * 用于查询所有景点信息
 */
@Component
public class DatabaseQuery implements CommandLineRunner {

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private DatabaseMigration databaseMigration;

    @Override
    public void run(String... args) throws Exception {
        // 执行数据库迁移
        System.out.println("\n=== Executing database migration... ===");
        databaseMigration.runMigration();

        // 查询所有景点
        List<Product> attractions = productMapper.getHotProducts("attraction", 100);
        
        System.out.println("\n=== 所有景点信息 ===");
        System.out.println("ID\tName\t\t\t\tSlug\t\t\t\tCity\t\tCountry");
        System.out.println("--------------------------------------------------------------------------------------------------------");
        
        for (Product product : attractions) {
            System.out.printf("%d\t%s\t\t%s\t\t%s\t\t%s\n", 
                product.getId(), 
                product.getName(),
                product.getSlug(),
                product.getCity(),
                product.getCountry()
            );
        }
        
        System.out.println("\nTotal attractions: " + attractions.size());
        System.out.println("=== 查询完成 ===");
        
        // 移除 System.exit(0)，让应用程序继续运行
    }
}
