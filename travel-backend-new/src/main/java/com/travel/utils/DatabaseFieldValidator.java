package com.travel.utils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class DatabaseFieldValidator {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final Map<String, Set<String>> tableColumnsCache = new ConcurrentHashMap<>();

    public boolean fieldExists(String tableName, String fieldName) {
        Set<String> columns = tableColumnsCache.computeIfAbsent(tableName, this::loadTableColumns);
        boolean exists = columns.contains(fieldName);
        if (!exists) {
            log.warn("字段 '{}' 在表 '{}' 中不存在，可用字段: {}", fieldName, tableName, columns);
        }
        return exists;
    }

    public boolean fieldsExist(String tableName, String... fieldNames) {
        for (String fieldName : fieldNames) {
            if (!fieldExists(tableName, fieldName)) {
                return false;
            }
        }
        return true;
    }

    public Set<String> getTableColumns(String tableName) {
        return tableColumnsCache.computeIfAbsent(tableName, this::loadTableColumns);
    }

    public void refreshCache(String tableName) {
        tableColumnsCache.remove(tableName);
        loadTableColumns(tableName);
        log.info("已刷新表 '{}' 的字段缓存", tableName);
    }

    public void refreshAllCache() {
        tableColumnsCache.clear();
        log.info("已清空所有表的字段缓存");
    }

    private Set<String> loadTableColumns(String tableName) {
        try {
            String sql = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = ? AND TABLE_SCHEMA = DATABASE()";
            List<String> columns = jdbcTemplate.queryForList(sql, String.class, tableName);
            Set<String> columnSet = new HashSet<>(columns);
            log.debug("加载表 '{}' 的字段: {}", tableName, columnSet);
            return columnSet;
        } catch (Exception e) {
            log.error("加载表 '{}' 的字段信息失败: {}", tableName, e.getMessage());
            return new HashSet<>();
        }
    }

    public void printTableInfo(String tableName) {
        Set<String> columns = getTableColumns(tableName);
        log.info("表 '{}' 共有 {} 个字段: {}", tableName, columns.size(), columns);
    }

    public void printAllTablesInfo() {
        try {
            String sql = "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE()";
            List<String> tables = jdbcTemplate.queryForList(sql, String.class);
            for (String table : tables) {
                printTableInfo(table);
            }
        } catch (Exception e) {
            log.error("获取数据库表列表失败: {}", e.getMessage());
        }
    }
}
