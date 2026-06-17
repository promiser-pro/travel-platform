-- 检查当前用户名绑定类型

USE travel_db;

-- 查看用户数据，包括用户名、手机号和邮箱
SELECT 
  id, 
  username, 
  phone, 
  email, 
  -- 判断用户名类型
  CASE 
    WHEN username LIKE '%@%' THEN '邮箱' 
    WHEN username REGEXP '^1[3-9][0-9]{9}$' THEN '手机号' 
    WHEN username LIKE 'user_%' THEN '用户ID' 
    ELSE '其他' 
  END AS username_type
FROM user;

-- 统计不同类型的用户名数量
SELECT 
  CASE 
    WHEN username LIKE '%@%' THEN '邮箱' 
    WHEN username REGEXP '^1[3-9][0-9]{9}$' THEN '手机号' 
    WHEN username LIKE 'user_%' THEN '用户ID' 
    ELSE '其他' 
  END AS username_type, 
  COUNT(*) AS count
FROM user 
GROUP BY username_type;