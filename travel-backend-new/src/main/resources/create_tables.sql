CREATE TABLE IF NOT EXISTS ticket_type (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    scenic_spot_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    original_price DECIMAL(10,2),
    price DECIMAL(10,2) NOT NULL,
    stock INT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    scenic_spot_id BIGINT NOT NULL,
    user_id BIGINT,
    username VARCHAR(255),
    score_overall DECIMAL(3,1) NOT NULL,
    score_scenery DECIMAL(3,1) NOT NULL,
    score_fun DECIMAL(3,1) NOT NULL,
    score_value DECIMAL(3,1) NOT NULL,
    content TEXT,
    images TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scenic_spot_id) REFERENCES scenic_spot(id) ON DELETE CASCADE
);

CREATE INDEX idx_ticket_type_scenic_spot_id ON ticket_type(scenic_spot_id);
CREATE INDEX idx_review_scenic_spot_id ON review(scenic_spot_id);