USE travel_db;

CREATE TABLE IF NOT EXISTS travel_routes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(255) UNIQUE,
    attraction_ids JSON,
    primary_attraction_id BIGINT,
    duration_days INT DEFAULT 1,
    duration_nights INT DEFAULT 0,
    difficulty_level ENUM('easy', 'moderate', 'challenging') DEFAULT 'easy',
    price_adult DECIMAL(10,2) DEFAULT 0,
    price_child DECIMAL(10,2) DEFAULT 0,
    price_include VARCHAR(1000),
    price_exclude VARCHAR(1000),
    short_description VARCHAR(500),
    full_description TEXT,
    highlights JSON,
    itinerary JSON,
    target_audience JSON,
    suitable_for VARCHAR(500),
    best_season VARCHAR(100),
    best_time VARCHAR(100),
    cover_image VARCHAR(500),
    images JSON,
    video_url VARCHAR(500),
    rating DECIMAL(3,2) DEFAULT 0,
    review_count INT DEFAULT 0,
    sold_count INT DEFAULT 0,
    status ENUM('active', 'inactive', 'seasonal') DEFAULT 'active',
    is_featured BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_primary_attraction (primary_attraction_id),
    INDEX idx_status (status),
    INDEX idx_rating (rating),
    INDEX idx_sold_count (sold_count),
    INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attraction_route_relation (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attraction_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    visit_order INT DEFAULT 1,
    visit_duration VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_attraction_route (attraction_id, route_id),
    INDEX idx_attraction (attraction_id),
    INDEX idx_route (route_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT 'Travel routes tables created successfully!' AS status;
