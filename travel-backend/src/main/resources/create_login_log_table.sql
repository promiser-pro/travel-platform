USE travel_db;

-- 登录日志表
CREATE TABLE IF NOT EXISTS login_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT,
    username VARCHAR(50),
    ip_address VARCHAR(50),
    device_info VARCHAR(255),
    login_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20),
    message VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 为用户名字段添加索引
CREATE INDEX idx_login_log_username ON login_log(username);

-- 为登录时间字段添加索引
CREATE INDEX idx_login_log_login_time ON login_log(login_time);