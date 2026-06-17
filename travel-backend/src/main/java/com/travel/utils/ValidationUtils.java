package com.travel.utils;

import java.util.regex.Pattern;

public class ValidationUtils {
    // 邮箱正则表达式
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}$");
    
    // 手机号正则表达式（中国大陆）
    private static final Pattern PHONE_PATTERN = Pattern.compile("^1[3-9]\\d{9}$");
    
    // 用户名正则表达式（4-20位字母、数字、下划线）
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[a-zA-Z0-9_]{4,20}$");
    
    // 密码正则表达式（至少6位，包含字母和数字）
    private static final Pattern PASSWORD_PATTERN = Pattern.compile("^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{6,}$");
    
    // 验证邮箱格式
    public static boolean isValidEmail(String email) {
        if (email == null || email.isEmpty()) {
            return false;
        }
        return EMAIL_PATTERN.matcher(email).matches();
    }
    
    // 验证手机号格式
    public static boolean isValidPhone(String phone) {
        if (phone == null || phone.isEmpty()) {
            return false;
        }
        return PHONE_PATTERN.matcher(phone).matches();
    }
    
    // 验证用户名格式
    public static boolean isValidUsername(String username) {
        if (username == null || username.isEmpty()) {
            return false;
        }
        return USERNAME_PATTERN.matcher(username).matches();
    }
    
    // 验证密码格式
    public static boolean isValidPassword(String password) {
        if (password == null || password.isEmpty()) {
            return false;
        }
        return PASSWORD_PATTERN.matcher(password).matches();
    }
    
    // 验证价格是否合法
    public static boolean isValidPrice(double price) {
        return price >= 0;
    }
    
    // 验证库存是否合法
    public static boolean isValidStock(int stock) {
        return stock >= 0;
    }
    
    // 验证评分是否合法（1-5分）
    public static boolean isValidRating(int rating) {
        return rating >= 1 && rating <= 5;
    }
    
    // 验证评分是否合法（0-5分，支持小数）
    public static boolean isValidRating(double rating) {
        return rating >= 0 && rating <= 5;
    }
    
    // 验证天数是否合法
    public static boolean isValidDays(int days) {
        return days > 0;
    }
    
    // 验证星级是否合法（0-5星）
    public static boolean isValidStars(int stars) {
        return stars >= 0 && stars <= 5;
    }
    
    // 验证订单状态是否合法
    public static boolean isValidOrderStatus(String status) {
        if (status == null || status.isEmpty()) {
            return false;
        }
        String[] validStatuses = {"待支付", "已支付", "已完成", "已取消"};
        for (String validStatus : validStatuses) {
            if (validStatus.equals(status)) {
                return true;
            }
        }
        return false;
    }
    
    // 验证评论状态是否合法
    public static boolean isValidCommentStatus(String status) {
        if (status == null || status.isEmpty()) {
            return false;
        }
        String[] validStatuses = {"待审核", "已审核", "已拒绝"};
        for (String validStatus : validStatuses) {
            if (validStatus.equals(status)) {
                return true;
            }
        }
        return false;
    }
    
    // 验证支付方式是否合法
    public static boolean isValidPayMethod(String payMethod) {
        if (payMethod == null || payMethod.isEmpty()) {
            return false;
        }
        String[] validMethods = {"微信支付", "支付宝", "银行卡"};
        for (String validMethod : validMethods) {
            if (validMethod.equals(payMethod)) {
                return true;
            }
        }
        return false;
    }
    
    // 验证角色是否合法
    public static boolean isValidRole(String role) {
        if (role == null || role.isEmpty()) {
            return false;
        }
        String[] validRoles = {"admin", "user"};
        for (String validRole : validRoles) {
            if (validRole.equals(role)) {
                return true;
            }
        }
        return false;
    }
    
    // 验证状态是否合法（0-禁用，1-启用）
    public static boolean isValidStatus(int status) {
        return status == 0 || status == 1;
    }
}
