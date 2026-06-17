USE travel_db;

DELIMITER //

CREATE PROCEDURE add_project_id_columns()
BEGIN
    -- 为景点表添加project_id字段
    SET @column_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'scenic_spot' AND column_name = 'project_id');
    IF @column_exists = 0 THEN
        ALTER TABLE scenic_spot ADD COLUMN project_id BIGINT;
        UPDATE scenic_spot SET project_id = id;
        ALTER TABLE scenic_spot MODIFY COLUMN project_id BIGINT NOT NULL;
        ALTER TABLE scenic_spot ADD UNIQUE KEY uk_project_id (project_id);
        CREATE INDEX idx_project_id ON scenic_spot(project_id);
    END IF;

    -- 为线路表添加project_id字段
    SET @column_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'route' AND column_name = 'project_id');
    IF @column_exists = 0 THEN
        ALTER TABLE route ADD COLUMN project_id BIGINT;
        UPDATE route SET project_id = id;
        ALTER TABLE route MODIFY COLUMN project_id BIGINT NOT NULL;
        ALTER TABLE route ADD UNIQUE KEY uk_project_id (project_id);
        CREATE INDEX idx_project_id ON route(project_id);
    END IF;

    -- 为酒店表添加project_id字段
    SET @column_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'hotel' AND column_name = 'project_id');
    IF @column_exists = 0 THEN
        ALTER TABLE hotel ADD COLUMN project_id BIGINT;
        UPDATE hotel SET project_id = id;
        ALTER TABLE hotel MODIFY COLUMN project_id BIGINT NOT NULL;
        ALTER TABLE hotel ADD UNIQUE KEY uk_project_id (project_id);
        CREATE INDEX idx_project_id ON hotel(project_id);
    END IF;

    -- 为餐饮表添加project_id字段
    SET @column_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'travel_db' AND table_name = 'restaurant' AND column_name = 'project_id');
    IF @column_exists = 0 THEN
        ALTER TABLE restaurant ADD COLUMN project_id BIGINT;
        UPDATE restaurant SET project_id = id;
        ALTER TABLE restaurant MODIFY COLUMN project_id BIGINT NOT NULL;
        ALTER TABLE restaurant ADD UNIQUE KEY uk_project_id (project_id);
        CREATE INDEX idx_project_id ON restaurant(project_id);
    END IF;
END //

DELIMITER ;

-- 执行存储过程
CALL add_project_id_columns();

-- 删除存储过程
DROP PROCEDURE IF EXISTS add_project_id_columns;
