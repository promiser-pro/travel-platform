package com.travel.utils;

import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import lombok.extern.slf4j.Slf4j;

import java.util.function.Consumer;

@Slf4j
public class SafeQueryWrapper<T> extends QueryWrapper<T> {

    private final DatabaseFieldValidator fieldValidator;
    private final String tableName;
    private boolean strictMode = false;

    public SafeQueryWrapper(Class<T> entityClass, DatabaseFieldValidator fieldValidator) {
        this.fieldValidator = fieldValidator;
        this.tableName = getTableName(entityClass);
    }

    public SafeQueryWrapper(Class<T> entityClass, DatabaseFieldValidator fieldValidator, boolean strictMode) {
        this.fieldValidator = fieldValidator;
        this.tableName = getTableName(entityClass);
        this.strictMode = strictMode;
    }

    private String getTableName(Class<T> entityClass) {
        TableName annotation = entityClass.getAnnotation(TableName.class);
        return annotation != null ? annotation.value() : entityClass.getSimpleName().toLowerCase();
    }

    public SafeQueryWrapper<T> setStrictMode(boolean strictMode) {
        this.strictMode = strictMode;
        return this;
    }

    public SafeQueryWrapper<T> safeEq(String column, Object val) {
        return safeEq(column, val, true);
    }

    public SafeQueryWrapper<T> safeEq(String column, Object val, boolean skipIfNull) {
        if (skipIfNull && val == null) {
            log.debug("字段 '{}' 的值为null，跳过该条件", column);
            return this;
        }
        
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过该条件");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.eq(column, val);
    }

    public SafeQueryWrapper<T> safeNe(String column, Object val) {
        if (val == null) {
            return this;
        }
        
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过该条件");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.ne(column, val);
    }

    public SafeQueryWrapper<T> safeIn(String column, Object... values) {
        if (values == null || values.length == 0) {
            return this;
        }
        
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过该条件");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.in(column, values);
    }

    public SafeQueryWrapper<T> safeLike(String column, Object val) {
        if (val == null || "".equals(val)) {
            return this;
        }
        
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过该条件");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.like(column, val);
    }

    public SafeQueryWrapper<T> safeOrderByDesc(String column) {
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过排序");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.orderByDesc(column);
    }

    public SafeQueryWrapper<T> safeOrderByAsc(String column) {
        if (fieldValidator != null && !fieldValidator.fieldExists(tableName, column)) {
            String message = String.format("安全检查: 字段 '%s' 在表 '%s' 中不存在", column, tableName);
            if (strictMode) {
                throw new IllegalArgumentException(message);
            } else {
                log.warn(message + "，已跳过排序");
                return this;
            }
        }
        
        return (SafeQueryWrapper<T>) super.orderByAsc(column);
    }

    public static <T> SafeQueryWrapper<T> create(Class<T> entityClass, DatabaseFieldValidator fieldValidator) {
        return new SafeQueryWrapper<>(entityClass, fieldValidator);
    }

    public static <T> SafeQueryWrapper<T> createStrict(Class<T> entityClass, DatabaseFieldValidator fieldValidator) {
        return new SafeQueryWrapper<>(entityClass, fieldValidator, true);
    }
}
