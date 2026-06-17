-- 验证用户名与用户ID解绑操作

USE travel_db;

-- 1. 查看更新后的用户数据
SELECT id, username, phone, email FROM user;

-- 2. 验证关联数据是否仍然正确
-- 验证订单数据
SELECT o.id, o.user_id, o.order_no, u.username FROM `order` o JOIN user u ON o.user_id = u.id;

-- 验证浏览历史数据
SELECT bh.id, bh.user_id, bh.target_type, bh.target_id, u.username FROM browsing_history bh JOIN user u ON bh.user_id = u.id;

-- 验证评论数据
SELECT c.id, c.user_id, c.content, u.username FROM comment c JOIN user u ON c.user_id = u.id;

-- 验证收藏数据
SELECT f.id, f.user_id, f.target_type, f.target_id, u.username FROM favorite f JOIN user u ON f.user_id = u.id;

-- 3. 数据一致性检查
-- 检查用户名是否唯一
SELECT username, COUNT(*) FROM user GROUP BY username HAVING COUNT(*) > 1;

-- 检查所有用户是否都有用户名
SELECT id, username FROM user WHERE username IS NULL OR username = '';

-- 4. 验证索引
SHOW INDEX FROM user;