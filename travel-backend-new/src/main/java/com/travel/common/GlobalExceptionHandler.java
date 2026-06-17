package com.travel.common;

import com.travel.utils.LoggingUtils;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.sql.SQLException;
import java.sql.SQLSyntaxErrorException;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final String CLASS_NAME = GlobalExceptionHandler.class.getName();

    @ExceptionHandler(SQLSyntaxErrorException.class)
    public ResponseEntity<Map<String, Object>> handleSQLSyntaxErrorException(SQLSyntaxErrorException e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleSQLSyntaxErrorException", "SQL语法错误: " + e.getMessage(), e);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("code", 500);
        response.put("message", "数据库查询错误，请联系管理员");
        response.put("errorType", "SQL_SYNTAX_ERROR");
        
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @ExceptionHandler(SQLException.class)
    public ResponseEntity<Map<String, Object>> handleSQLException(SQLException e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleSQLException", "数据库错误: " + e.getMessage(), e);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("code", 500);
        response.put("message", "数据库操作失败，请稍后重试");
        response.put("errorType", "SQL_ERROR");
        
        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 处理参数验证异常
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationException(MethodArgumentNotValidException e) {
        LoggingUtils.info(CLASS_NAME, "handleValidationException", "Validation exception caught: " + e.getMessage());
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("code", 400);
        
        // 获取第一个错误信息
        FieldError fieldError = e.getBindingResult().getFieldError();
        if (fieldError != null) {
            response.put("message", fieldError.getDefaultMessage());
            response.put("field", fieldError.getField());
        } else {
            response.put("message", "参数验证失败");
        }
        
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // 处理业务异常
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(BusinessException e, WebRequest request) {
        LoggingUtils.info(CLASS_NAME, "handleBusinessException", "Business exception caught: " + e.getMessage());
        ErrorResponse errorResponse = new ErrorResponse(
                e.getCode(),
                ErrorCode.OPERATION_FAILED.getMessage(),
                e.getMessage(),
                request.getDescription(false)
        );
        // 根据错误代码返回相应的HTTP状态码
        if (e.getCode() == 401) {
            return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
        } else if (e.getCode() == 404) {
            return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
        }
    }

    // 处理JWT异常
    @ExceptionHandler(JwtException.class)
    public ResponseEntity<ErrorResponse> handleJwtException(JwtException e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleJwtException", "JWT exception caught", e);
        ErrorCode errorCode;
        if (e instanceof ExpiredJwtException) {
            errorCode = ErrorCode.EXPIRED_TOKEN;
        } else if (e.getMessage().contains("Token已被撤销")) {
            errorCode = ErrorCode.REVOKED_TOKEN;
        } else {
            errorCode = ErrorCode.INVALID_TOKEN;
        }
        ErrorResponse errorResponse = new ErrorResponse(
                errorCode.getCode(),
                errorCode.getMessage(),
                e.getMessage(),
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
    }

    // 处理参数异常
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgumentException(IllegalArgumentException e, WebRequest request) {
        LoggingUtils.info(CLASS_NAME, "handleIllegalArgumentException", "Illegal argument exception caught: " + e.getMessage());
        ErrorResponse errorResponse = new ErrorResponse(
                ErrorCode.PARAMETER_ERROR.getCode(),
                ErrorCode.PARAMETER_ERROR.getMessage(),
                e.getMessage(),
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
    }

    // 处理空指针异常
    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<ErrorResponse> handleNullPointerException(NullPointerException e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleNullPointerException", "Null pointer exception caught", e);
        ErrorResponse errorResponse = new ErrorResponse(
                ErrorCode.SYSTEM_ERROR.getCode(),
                ErrorCode.SYSTEM_ERROR.getMessage(),
                "空指针异常",
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 处理运行时异常
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorResponse> handleRuntimeException(RuntimeException e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleRuntimeException", "Runtime exception caught", e);
        ErrorResponse errorResponse = new ErrorResponse(
                ErrorCode.SYSTEM_ERROR.getCode(),
                ErrorCode.SYSTEM_ERROR.getMessage(),
                e.getMessage(),
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 处理系统异常
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleException(Exception e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleException", "System exception caught", e);
        ErrorResponse errorResponse = new ErrorResponse(
                ErrorCode.SYSTEM_ERROR.getCode(),
                ErrorCode.SYSTEM_ERROR.getMessage(),
                "系统内部错误，请稍后重试",
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 处理权限拒绝异常
    @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDeniedException(org.springframework.security.access.AccessDeniedException e, WebRequest request) {
        LoggingUtils.info(CLASS_NAME, "handleAccessDeniedException", "Access denied exception caught: " + e.getMessage());
        ErrorResponse errorResponse = new ErrorResponse(
                403,
                "无权限操作",
                "您没有权限执行此操作",
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.FORBIDDEN);
    }

    // 处理所有其他异常
    @ExceptionHandler(Throwable.class)
    public ResponseEntity<ErrorResponse> handleThrowable(Throwable e, WebRequest request) {
        LoggingUtils.error(CLASS_NAME, "handleThrowable", "Throwable caught", e);
        ErrorResponse errorResponse = new ErrorResponse(
                ErrorCode.SYSTEM_ERROR.getCode(),
                ErrorCode.SYSTEM_ERROR.getMessage(),
                "系统严重错误，请联系管理员",
                request.getDescription(false)
        );
        return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
