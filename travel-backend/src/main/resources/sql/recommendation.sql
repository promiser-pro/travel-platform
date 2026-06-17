-- Recommendation System Tables
-- Created: 2026-04-20

-- User Item Rating Table
CREATE TABLE IF NOT EXISTS user_item_rating (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL DEFAULT 'SCENIC_SPOT',
    rating DECIMAL(3,2) NOT NULL DEFAULT 0,
    behavior_count INT NOT NULL DEFAULT 1,
    last_behavior_time DATETIME,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_item (user_id, item_id, item_type),
    INDEX idx_user_id (user_id),
    INDEX idx_item_id (item_id),
    INDEX idx_rating (rating),
    INDEX idx_item_type (item_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- User Similarity Cache Table
CREATE TABLE IF NOT EXISTS user_similarity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id_a BIGINT NOT NULL,
    user_id_b BIGINT NOT NULL,
    similarity DECIMAL(5,4) NOT NULL DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_users (user_id_a, user_id_b),
    INDEX idx_user_a (user_id_a),
    INDEX idx_similarity (similarity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Item Similarity Cache Table
CREATE TABLE IF NOT EXISTS item_similarity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_id_a BIGINT NOT NULL,
    item_id_b BIGINT NOT NULL,
    item_type VARCHAR(50) NOT NULL DEFAULT 'SCENIC_SPOT',
    similarity DECIMAL(5,4) NOT NULL DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_items (item_id_a, item_id_b, item_type),
    INDEX idx_item_a (item_id_a),
    INDEX idx_similarity (similarity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Recommend Log Table
CREATE TABLE IF NOT EXISTS recommend_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    source VARCHAR(50) NOT NULL,
    item_count INT NOT NULL DEFAULT 0,
    response_time INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_source (source),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
