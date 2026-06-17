package com.travel.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {
    int value() default 100;
    int window() default 60;
    String message() default "请求过于频繁，请稍后再试";
    RateLimitType type() default RateLimitType.IP;
    
    enum RateLimitType {
        IP,
        USER,
        GLOBAL
    }
}
