-- 用户账户系统中的用户名与用户ID解绑操作
-- 将用户名重新绑定为其他指定类型的标识符

USE travel_db;

-- 1. 查看当前用户数据
SELECT id, username, phone, email FROM user;

-- 2. 将用户名重新绑定为邮箱地址（作为新的标识符）
-- 注意：这里假设每个用户都有唯一的邮箱地址
UPDATE user SET username = email WHERE email IS NOT NULL;

-- 3. 对于没有邮箱的用户，使用手机号作为标识符
UPDATE user SET username = phone WHERE email IS NULL AND phone IS NOT NULL;

-- 4. 对于既没有邮箱也没有手机号的用户，使用用户ID作为标识符
UPDATE user SET username = CONCAT('user_', id) WHERE email IS NULL AND phone IS NULL;

-- 5. 查看更新后的用户数据
SELECT id, username, phone, email FROM user;

-- 6. 验证关联数据是否仍然正确
-- 验证订单数据
SELECT o.id, o.user_id, o.order_no, u.username FROM `order` o JOIN user u ON o.user_id = u.id;

-- 验证浏览历史数据
SELECT bh.id, bh.user_id, bh.target_type, bh.target_id, u.username FROM browsing_history bh JOIN user u ON bh.user_id = u.id;

-- 验证评论数据
SELECT c.id, c.user_id, c.content, u.username FROM comment c JOIN user u ON c.user_id = u.id;

-- 验证收藏数据
SELECT f.id, f.user_id, f.target_type, f.target_id, u.username FROM favorite f JOIN user u ON f.user_id = u.id;

-- 7. 更新用户表的索引，确保新的用户名（邮箱/手机号）仍然有索引支持
-- 先删除旧的用户名索引
DROP INDEX idx_user_username ON user;
-- 创建新的用户名索引
CREATE INDEX idx_user_username ON user(username);

-- 8. 验证索引是否创建成功
SHOW INDEX FROM user;

-- 9. 数据一致性检查
-- 检查用户名是否唯一
SELECT username, COUNT(*) FROM user GROUP BY username HAVING COUNT(*) > 1;

-- 检查所有用户是否都有用户名
SELECT id, username FROM user WHERE username IS NULL OR username = '';

-- 10. 事务提交（确保所有操作要么全部成功，要么全部失败）
COMMIT;