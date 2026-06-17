-- 为 user 表添加 version 字段
ALTER TABLE user ADD COLUMN version INT DEFAULT 0 COMMENT '版本号，用于乐观锁';