package com.travel.constant;

public class OrderStatus {
    public static final String PENDING = "待支付";
    public static final String PAID = "已支付";
    public static final String TRAVELING = "出行中";
    public static final String COMPLETED = "已完成";
    public static final String CANCELLED = "已取消";
    public static final String REFUNDED = "已退款";
    
    public static final int PENDING_CODE = 0;
    public static final int PAID_CODE = 1;
    public static final int TRAVELING_CODE = 2;
    public static final int COMPLETED_CODE = 3;
    public static final int CANCELLED_CODE = 4;
    public static final int REFUNDED_CODE = 5;
    
    public static int getCode(String status) {
        switch (status) {
            case PENDING: return PENDING_CODE;
            case PAID: return PAID_CODE;
            case TRAVELING: return TRAVELING_CODE;
            case COMPLETED: return COMPLETED_CODE;
            case CANCELLED: return CANCELLED_CODE;
            case REFUNDED: return REFUNDED_CODE;
            default: return -1;
        }
    }
    
    public static String getStatus(int code) {
        switch (code) {
            case PENDING_CODE: return PENDING;
            case PAID_CODE: return PAID;
            case TRAVELING_CODE: return TRAVELING;
            case COMPLETED_CODE: return COMPLETED;
            case CANCELLED_CODE: return CANCELLED;
            case REFUNDED_CODE: return REFUNDED;
            default: return "未知";
        }
    }
    
    public static boolean canPay(String status) {
        return PENDING.equals(status);
    }
    
    public static boolean canCancel(String status) {
        return PENDING.equals(status) || PAID.equals(status);
    }
    
    public static boolean canRefund(String status) {
        return PAID.equals(status) || TRAVELING.equals(status);
    }
}
