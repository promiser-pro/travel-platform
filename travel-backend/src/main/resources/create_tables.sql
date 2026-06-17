CREATE TABLE IF NOT EXISTS travel_db.favorite (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    scenic_spot_id BIGINT,
    route_id BIGINT,
    hotel_id BIGINT,
    food_id BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_user_target ON travel_db.favorite (user_id, scenic_spot_id, route_id, hotel_id, food_id);

CREATE TABLE IF NOT EXISTS travel_db.browsing_history (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL,
    target_id BIGINT NOT NULL,
    view_time DATETIME DEFAULT CURRENT_TIMESTAMP
);
