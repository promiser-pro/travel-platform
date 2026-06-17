USE travel_db;

-- 收藏表
CREATE TABLE IF NOT EXISTS favorite (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    route_id BIGINT,
    hotel_id BIGINT,
    food_id BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id),
    FOREIGN KEY (route_id) REFERENCES route(id),
    FOREIGN KEY (hotel_id) REFERENCES hotel(id),
    FOREIGN KEY (food_id) REFERENCES food(id)
);

-- 创建唯一索引
CREATE UNIQUE INDEX idx_user_target ON favorite (user_id, scenic_spot_id, route_id, hotel_id, food_id);

-- 浏览历史表
CREATE TABLE IF NOT EXISTS browsing_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL,
    target_id BIGINT NOT NULL,
    view_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);
