USE travel_db;

-- 为景点表添加project_id字段
ALTER TABLE scenic_spot ADD COLUMN IF NOT EXISTS project_id BIGINT;
UPDATE scenic_spot SET project_id = id;
ALTER TABLE scenic_spot MODIFY COLUMN project_id BIGINT NOT NULL;
ALTER TABLE scenic_spot ADD UNIQUE KEY IF NOT EXISTS uk_project_id (project_id);
CREATE INDEX IF NOT EXISTS idx_project_id ON scenic_spot(project_id);

-- 为线路表添加project_id字段
ALTER TABLE route ADD COLUMN IF NOT EXISTS project_id BIGINT;
UPDATE route SET project_id = id;
ALTER TABLE route MODIFY COLUMN project_id BIGINT NOT NULL;
ALTER TABLE route ADD UNIQUE KEY IF NOT EXISTS uk_project_id (project_id);
CREATE INDEX IF NOT EXISTS idx_project_id ON route(project_id);

-- 为酒店表添加project_id字段
ALTER TABLE hotel ADD COLUMN IF NOT EXISTS project_id BIGINT;
UPDATE hotel SET project_id = id;
ALTER TABLE hotel MODIFY COLUMN project_id BIGINT NOT NULL;
ALTER TABLE hotel ADD UNIQUE KEY IF NOT EXISTS uk_project_id (project_id);
CREATE INDEX IF NOT EXISTS idx_project_id ON hotel(project_id);

-- 为餐饮表添加project_id字段
ALTER TABLE restaurant ADD COLUMN IF NOT EXISTS project_id BIGINT;
UPDATE restaurant SET project_id = id;
ALTER TABLE restaurant MODIFY COLUMN project_id BIGINT NOT NULL;
ALTER TABLE restaurant ADD UNIQUE KEY IF NOT EXISTS uk_project_id (project_id);
CREATE INDEX IF NOT EXISTS idx_project_id ON restaurant(project_id);
