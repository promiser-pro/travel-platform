USE travel_db;

CREATE TABLE IF NOT EXISTS visit_count (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id VARCHAR(255) NOT NULL,
    project_type VARCHAR(50) NOT NULL,
    visit_count INT DEFAULT 0,
    last_visited_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    extension JSON DEFAULT NULL,
    UNIQUE KEY uk_project (project_id, project_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_project_type ON visit_count(project_type);
CREATE INDEX idx_last_visited_at ON visit_count(last_visited_at);
CREATE INDEX idx_visit_count ON visit_count(visit_count);

DELIMITER //
CREATE PROCEDURE update_visit_count(IN p_project_id VARCHAR(255), IN p_project_type VARCHAR(50))
BEGIN
    START TRANSACTION;
    
    UPDATE visit_count 
    SET visit_count = visit_count + 1, 
        last_visited_at = CURRENT_TIMESTAMP 
    WHERE project_id = p_project_id AND project_type = p_project_type;
    
    IF ROW_COUNT() = 0 THEN
        INSERT INTO visit_count (project_id, project_type, visit_count, last_visited_at)
        VALUES (p_project_id, p_project_type, 1, CURRENT_TIMESTAMP);
    END IF;
    
    COMMIT;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE batch_update_visit_count(IN p_updates JSON)
BEGIN
    START TRANSACTION;
    
    SET @i = 0;
    SET @count = JSON_LENGTH(p_updates);
    
    WHILE @i < @count DO
        SET @update_data = JSON_EXTRACT(p_updates, CONCAT('$[', @i, ']'));
        SET @project_id = JSON_UNQUOTE(JSON_EXTRACT(@update_data, '$.project_id'));
        SET @project_type = JSON_UNQUOTE(JSON_EXTRACT(@update_data, '$.project_type'));
        SET @increment = JSON_UNQUOTE(JSON_EXTRACT(@update_data, '$.increment'));
        
        UPDATE visit_count 
        SET visit_count = visit_count + @increment, 
            last_visited_at = CURRENT_TIMESTAMP 
        WHERE project_id = @project_id AND project_type = @project_type;
        
        IF ROW_COUNT() = 0 THEN
            INSERT INTO visit_count (project_id, project_type, visit_count, last_visited_at)
            VALUES (@project_id, @project_type, @increment, CURRENT_TIMESTAMP);
        END IF;
        
        SET @i = @i + 1;
    END WHILE;
    
    COMMIT;
END //
DELIMITER ;

DELIMITER //
CREATE FUNCTION get_visit_count(p_project_id VARCHAR(255), p_project_type VARCHAR(50)) RETURNS INT
DETERMINISTIC READS SQL DATA
BEGIN
    DECLARE v_count INT DEFAULT 0;
    
    SELECT visit_count INTO v_count 
    FROM visit_count 
    WHERE project_id = p_project_id AND project_type = p_project_type;
    
    RETURN IFNULL(v_count, 0);
END //
DELIMITER ;

CREATE VIEW popular_projects AS
SELECT 
    vc.project_id,
    vc.project_type,
    vc.visit_count,
    vc.last_visited_at,
    CASE 
        WHEN vc.project_type = 'scenic_spot' THEN ss.name
        WHEN vc.project_type = 'route' THEN r.name
        WHEN vc.project_type = 'hotel' THEN h.name
        WHEN vc.project_type = 'restaurant' THEN re.name
        ELSE 'Unknown' 
    END AS project_name
FROM visit_count vc
LEFT JOIN scenic_spot ss ON vc.project_type = 'scenic_spot' AND vc.project_id = ss.id
LEFT JOIN route r ON vc.project_type = 'route' AND vc.project_id = r.id
LEFT JOIN hotel h ON vc.project_type = 'hotel' AND vc.project_id = h.id
LEFT JOIN restaurant re ON vc.project_type = 'restaurant' AND vc.project_id = re.id
ORDER BY vc.visit_count DESC;

INSERT IGNORE INTO visit_count (project_id, project_type, visit_count, last_visited_at)
SELECT id, 'scenic_spot', view_count, CURRENT_TIMESTAMP FROM scenic_spot;

INSERT IGNORE INTO visit_count (project_id, project_type, visit_count, last_visited_at)
SELECT id, 'route', view_count, CURRENT_TIMESTAMP FROM route;

INSERT IGNORE INTO visit_count (project_id, project_type, visit_count, last_visited_at)
SELECT id, 'hotel', view_count, CURRENT_TIMESTAMP FROM hotel;

INSERT IGNORE INTO visit_count (project_id, project_type, visit_count, last_visited_at)
SELECT id, 'restaurant', view_count, CURRENT_TIMESTAMP FROM restaurant;