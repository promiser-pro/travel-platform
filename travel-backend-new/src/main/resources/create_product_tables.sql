USE travel_db;

-- 产品主表
CREATE TABLE IF NOT EXISTS products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('attraction', 'hotel', 'restaurant') NOT NULL,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    cover_image VARCHAR(255),
    city VARCHAR(50),
    rating DECIMAL(2,1) DEFAULT 0,
    review_count INT DEFAULT 0,
    price_start DECIMAL(10,2) DEFAULT 0,
    tags JSON,
    status TINYINT DEFAULT 1, -- 1=上架 0=下架
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 景点详情表
CREATE TABLE IF NOT EXISTS attraction_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    description TEXT,
    best_season VARCHAR(100),
    opening_hours VARCHAR(255),
    address VARCHAR(255),
    latitude DECIMAL(10,6),
    longitude DECIMAL(10,6),
    images JSON,
    duration VARCHAR(50),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 酒店详情表
CREATE TABLE IF NOT EXISTS hotel_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    description TEXT,
    star_level INT DEFAULT 0, -- 3-5
    facilities JSON,
    check_in_time VARCHAR(50),
    check_out_time VARCHAR(50),
    images JSON,
    room_types JSON,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 餐饮详情表
CREATE TABLE IF NOT EXISTS restaurant_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    product_id BIGINT NOT NULL,
    description TEXT,
    cuisine_type VARCHAR(100),
    average_price DECIMAL(10,2) DEFAULT 0,
    opening_hours VARCHAR(255),
    images JSON,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_city ON products(city);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_attraction_details_product_id ON attraction_details(product_id);
CREATE INDEX idx_hotel_details_product_id ON hotel_details(product_id);
CREATE INDEX idx_restaurant_details_product_id ON restaurant_details(product_id);
