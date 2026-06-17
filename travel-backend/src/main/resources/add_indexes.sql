-- 为数据库表添加索引，优化查询性能

USE travel_db;

-- 用户表索引
CREATE INDEX idx_user_username ON user(username);
CREATE INDEX idx_user_phone ON user(phone);
CREATE INDEX idx_user_email ON user(email);
CREATE INDEX idx_user_status ON user(status);

-- 景点表索引
CREATE INDEX idx_scenic_spot_name ON scenic_spot(name);
CREATE INDEX idx_scenic_spot_region ON scenic_spot(region);
CREATE INDEX idx_scenic_spot_type ON scenic_spot(type);
CREATE INDEX idx_scenic_spot_rating ON scenic_spot(rating);
CREATE INDEX idx_scenic_spot_view_count ON scenic_spot(view_count);
CREATE INDEX idx_scenic_spot_price ON scenic_spot(price);

-- 订单表索引
CREATE INDEX idx_order_user_id ON `order`(user_id);
CREATE INDEX idx_order_scenic_spot_id ON `order`(scenic_spot_id);
CREATE INDEX idx_order_order_no ON `order`(order_no);
CREATE INDEX idx_order_status ON `order`(status);
CREATE INDEX idx_order_order_date ON `order`(order_date);

-- 评论表索引
CREATE INDEX idx_comment_user_id ON comment(user_id);
CREATE INDEX idx_comment_scenic_spot_id ON comment(scenic_spot_id);
CREATE INDEX idx_comment_order_id ON comment(order_id);
CREATE INDEX idx_comment_status ON comment(status);
CREATE INDEX idx_comment_rating ON comment(rating);

-- 线路表索引
CREATE INDEX idx_route_name ON route(name);
CREATE INDEX idx_route_region ON route(region);
CREATE INDEX idx_route_type ON route(type);
CREATE INDEX idx_route_rating ON route(rating);
CREATE INDEX idx_route_view_count ON route(view_count);
CREATE INDEX idx_route_price ON route(price);
CREATE INDEX idx_route_days ON route(days);

-- 酒店表索引
CREATE INDEX idx_hotel_name ON hotel(name);
CREATE INDEX idx_hotel_region ON hotel(region);
CREATE INDEX idx_hotel_stars ON hotel(stars);
CREATE INDEX idx_hotel_rating ON hotel(rating);
CREATE INDEX idx_hotel_view_count ON hotel(view_count);
CREATE INDEX idx_hotel_price ON hotel(price);

-- 餐饮表索引
CREATE INDEX idx_food_name ON food(name);
CREATE INDEX idx_food_region ON food(region);
CREATE INDEX idx_food_type ON food(type);
CREATE INDEX idx_food_rating ON food(rating);
CREATE INDEX idx_food_view_count ON food(view_count);
CREATE INDEX idx_food_price ON food(price);

-- 复合索引
-- 景点表：地区+类型，用于按地区和类型筛选
CREATE INDEX idx_scenic_spot_region_type ON scenic_spot(region, type);

-- 订单表：用户ID+状态，用于查询用户的特定状态订单
CREATE INDEX idx_order_user_id_status ON `order`(user_id, status);

-- 线路表：地区+类型，用于按地区和类型筛选
CREATE INDEX idx_route_region_type ON route(region, type);

-- 酒店表：地区+星级，用于按地区和星级筛选
CREATE INDEX idx_hotel_region_stars ON hotel(region, stars);

-- 餐饮表：地区+类型，用于按地区和类型筛选
CREATE INDEX idx_food_region_type ON food(region, type);
