package com.travel.common;

public class Result<T> {
    private boolean success;
    private int code;
    private String message;
    private T data;
    private long total;

    private Result(boolean success, int code, String message, T data, long total) {
        this.success = success;
        this.code = code;
        this.message = message;
        this.data = data;
        this.total = total;
    }

    public static <T> Result<T> success() {
        return new Result<>(true, 200, "操作成功", null, 0);
    }

    public static <T> Result<T> success(T data) {
        return new Result<>(true, 200, "操作成功", data, 0);
    }

    public static <T> Result<T> success(T data, long total) {
        return new Result<>(true, 200, "操作成功", data, total);
    }

    public static <T> Result<T> success(T data, String message) {
        return new Result<>(true, 200, message, data, 0);
    }

    public static <T> Result<T> error(String message) {
        return new Result<>(false, 500, message, null, 0);
    }

    public static <T> Result<T> error(int code, String message) {
        return new Result<>(false, code, message, null, 0);
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public int getCode() {
        return code;
    }

    public void setCode(int code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }
}
