-- 足迹表
CREATE TABLE IF NOT EXISTS footprint (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    province VARCHAR(50),
    city VARCHAR(50),
    scenic_spot VARCHAR(200),
    latitude DOUBLE,
    longitude DOUBLE,
    notes TEXT,
    images TEXT,
    visit_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_province (province)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户统计表
CREATE TABLE IF NOT EXISTS user_stats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    user_level INT DEFAULT 1,
    current_exp INT DEFAULT 0,
    next_level_exp INT DEFAULT 100,
    total_miles INT DEFAULT 0,
    province_count INT DEFAULT 0,
    city_count INT DEFAULT 0,
    spot_count INT DEFAULT 0,
    badge_count INT DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户徽章表
CREATE TABLE IF NOT EXISTS user_badge (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    badge_code VARCHAR(50) NOT NULL,
    badge_name VARCHAR(100),
    badge_description VARCHAR(500),
    badge_icon VARCHAR(50),
    badge_level INT DEFAULT 1,
    badge_points INT DEFAULT 0,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_badge (user_id, badge_code),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
