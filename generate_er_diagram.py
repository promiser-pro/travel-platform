
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布
width, height = 1600, 1000
img = Image.new('RGB', (width, height), color='#f5f7fa')
draw = ImageDraw.Draw(img)

# 加载字体（尝试不同的字体）
try:
    font_title = ImageFont.truetype('simhei.ttf', 24)
    font_label = ImageFont.truetype('simhei.ttf', 14)
    font_text = ImageFont.truetype('simhei.ttf', 12)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 24)
        font_label = ImageFont.truetype('msyh.ttc', 14)
        font_text = ImageFont.truetype('msyh.ttc', 12)
    except:
        font_title = ImageFont.load_default()
        font_label = ImageFont.load_default()
        font_text = ImageFont.load_default()

# 绘制标题
title = "旅游服务平台数据库实体关系图 (ER图)"
subtitle = "Entity-Relationship Diagram for Tourism Service Platform"

# 计算标题位置
title_bbox = draw.textbbox((0, 0), title, font=font_title)
title_width = title_bbox[2] - title_bbox[0]
draw.text(((width - title_width) // 2, 20), title, fill='#333', font=font_title)

subtitle_bbox = draw.textbbox((0, 0), subtitle, font=font_text)
subtitle_width = subtitle_bbox[2] - subtitle_bbox[0]
draw.text(((width - subtitle_width) // 2, 55), subtitle, fill='#666', font=font_text)

# 定义实体类
class Entity:
    def __init__(self, x, y, name, fields, is_pk=None, is_fk=None):
        self.x = x
        self.y = y
        self.name = name
        self.fields = fields
        self.is_pk = is_pk or []
        self.is_fk = is_fk or []
        self.width = 200
        self.height = 30 + len(fields) * 22
    
    def draw(self, draw, font, font_text):
        # 实体边框
        draw.rectangle([self.x, self.y, self.x + self.width, self.y + self.height], 
                      outline='#4a90e2', width=2, fill='white')
        # 实体标题
        header_h = 30
        draw.rectangle([self.x, self.y, self.x + self.width, self.y + header_h], 
                      fill='#4a90e2')
        name_bbox = draw.textbbox((0, 0), self.name, font=font)
        name_w = name_bbox[2] - name_bbox[0]
        draw.text((self.x + (self.width - name_w) // 2, self.y + 5), 
                 self.name, fill='white', font=font)
        
        # 字段
        y = self.y + header_h + 5
        for i, field in enumerate(self.fields):
            color = '#333'
            if i in self.is_pk:
                color = '#d32f2f'
            elif i in self.is_fk:
                color = '#1976d2'
            
            field_bbox = draw.textbbox((0, 0), field, font=font_text)
            draw.text((self.x + 10, y), field, fill=color, font=font_text)
            
            if i in self.is_pk:
                # 主键下划线
                draw.line([self.x + 10, y + 14, self.x + 10 + field_bbox[2], y + 14], 
                         fill='#d32f2f', width=1)
            
            y += 22
    
    def get_center(self):
        return (self.x + self.width // 2, self.y + self.height // 2)
    
    def get_right(self):
        return (self.x + self.width, self.y + self.height // 2)
    
    def get_left(self):
        return (self.x, self.y + self.height // 2)
    
    def get_top(self):
        return (self.x + self.width // 2, self.y)
    
    def get_bottom(self):
        return (self.x + self.width // 2, self.y + self.height)

# 创建实体
user_entity = Entity(80, 100, "用户 (User)", 
                    ["id (PK)", "username", "password", "email", "phone", "role", "status"],
                    is_pk=[0])

scenic_entity = Entity(width - 280, 100, "景点 (ScenicSpot)",
                      ["id (PK)", "name", "price", "city", "address", "latitude", "longitude", "rating", "status"],
                      is_pk=[0])

order_entity = Entity(width // 2 - 100, 230, "订单 (Orders)",
                     ["id (PK)", "user_id (FK)", "product_id (FK)", "order_no", "total_price", "status", "created_at"],
                     is_pk=[0], is_fk=[1, 2])

comment_entity = Entity(120, 550, "评论 (Comment)",
                       ["id (PK)", "user_id (FK)", "scenic_id (FK)", "content", "rating", "status", "created_at"],
                       is_pk=[0], is_fk=[1, 2])

footprint_entity = Entity(width - 320, 550, "用户足迹 (UserFootprint)",
                         ["id (PK)", "user_id (FK)", "scenic_id (FK)", "visit_time", "create_time"],
                         is_pk=[0], is_fk=[1, 2])

badge_entity = Entity(80, 420, "用户徽章 (UserBadge)",
                     ["id (PK)", "user_id (FK)", "badge_type", "badge_name", "earned_time"],
                     is_pk=[0], is_fk=[1])

entities = [user_entity, scenic_entity, order_entity, comment_entity, footprint_entity, badge_entity]

# 绘制所有实体
for entity in entities:
    entity.draw(draw, font_label, font_text)

# 绘制正交连线的函数
def draw_orthogonal_line(draw, start, end, color='#4a90e2'):
    sx, sy = start
    ex, ey = end
    
    # 绘制连线
    if sx == ex:
        # 垂直线
        draw.line([sx, sy, ex, ey], fill=color, width=2)
    elif sy == ey:
        # 水平线
        draw.line([sx, sy, ex, ey], fill=color, width=2)
    else:
        # 正交连线
        mid_x = (sx + ex) // 2
        draw.line([sx, sy, mid_x, sy], fill=color, width=2)
        draw.line([mid_x, sy, mid_x, ey], fill=color, width=2)
        draw.line([mid_x, ey, ex, ey], fill=color, width=2)
    
    # 绘制端点
    draw.ellipse([sx - 4, sy - 4, sx + 4, sy + 4], fill=color)
    draw.ellipse([ex - 4, ey - 4, ex + 4, ey + 4], fill=color)

# 绘制基数标注
def draw_cardinality(draw, pos, text, font_text, color='#4a90e2'):
    x, y = pos
    bbox = draw.textbbox((0, 0), text, font=font_text)
    w = bbox[2] - bbox[0] + 12
    h = bbox[3] - bbox[1] + 8
    draw.rectangle([x - w // 2, y - h // 2, x + w // 2, y + h // 2], 
                  outline=color, fill='white', width=1)
    draw.text((x - (bbox[2] - bbox[0]) // 2, y - (bbox[3] - bbox[1]) // 2), 
             text, fill='#333', font=font_text)

# 绘制连线和标注

# 用户 → 订单 (1:N)
s = user_entity.get_right()
e = order_entity.get_left()
mid_x1 = s[0] + 80
draw_orthogonal_line(draw, (s[0], s[1] - 10), (mid_x1, s[1] - 10))
draw_orthogonal_line(draw, (mid_x1, s[1] - 10), (mid_x1, e[1]))
draw_orthogonal_line(draw, (mid_x1, e[1]), (e[0], e[1]))
draw_cardinality(draw, (s[0] + 25, s[1] - 20), "1", font_text)
draw_cardinality(draw, (e[0] - 25, e[1] - 10), "N", font_text)

# 景点 → 订单 (1:N)
s = scenic_entity.get_left()
e = order_entity.get_right()
mid_x2 = s[0] - 80
draw_orthogonal_line(draw, (s[0], s[1] - 10), (mid_x2, s[1] - 10))
draw_orthogonal_line(draw, (mid_x2, s[1] - 10), (mid_x2, e[1]))
draw_orthogonal_line(draw, (mid_x2, e[1]), (e[0], e[1]))
draw_cardinality(draw, (s[0] - 25, s[1] - 20), "1", font_text)
draw_cardinality(draw, (e[0] + 25, e[1] - 10), "N", font_text)

# 用户 → 评论 (1:N)
s = user_entity.get_bottom()
e = comment_entity.get_top()
draw_orthogonal_line(draw, (s[0] + 30, s[1]), (s[0] + 30, e[1]))
draw_orthogonal_line(draw, (s[0] + 30, e[1]), (e[0], e[1]))
draw_cardinality(draw, (s[0] + 30, s[1] + 20), "1", font_text)
draw_cardinality(draw, (e[0] - 20, e[1] - 20), "N", font_text)

# 景点 → 评论 (1:N)
s = scenic_entity.get_bottom()
e = comment_entity.get_top()
mid_x3 = s[0] - 50
draw_orthogonal_line(draw, (s[0], s[1]), (mid_x3, s[1]))
draw_orthogonal_line(draw, (mid_x3, s[1]), (mid_x3, e[1] - 30))
draw_orthogonal_line(draw, (mid_x3, e[1] - 30), (e[0] + 50, e[1] - 30))
draw_orthogonal_line(draw, (e[0] + 50, e[1] - 30), (e[0] + 50, e[1]))
draw_orthogonal_line(draw, (e[0] + 50, e[1]), (e[0], e[1]))
draw_cardinality(draw, (s[0] - 20, s[1] + 20), "1", font_text)
draw_cardinality(draw, (e[0] + 30, e[1] - 20), "N", font_text)

# 用户 → 足迹 (1:N)
s = user_entity.get_bottom()
e = footprint_entity.get_top()
mid_x4 = s[0] + 60
mid_y4 = (s[1] + e[1]) // 2
draw_orthogonal_line(draw, (s[0], s[1]), (mid_x4, s[1]))
draw_orthogonal_line(draw, (mid_x4, s[1]), (mid_x4, mid_y4))
draw_orthogonal_line(draw, (mid_x4, mid_y4), (e[0], mid_y4))
draw_orthogonal_line(draw, (e[0], mid_y4), (e[0], e[1]))
draw_cardinality(draw, (s[0] + 25, s[1] + 20), "1", font_text)
draw_cardinality(draw, (e[0] - 25, e[1] - 20), "N", font_text)

# 景点 → 足迹 (1:N)
s = scenic_entity.get_bottom()
e = footprint_entity.get_top()
mid_x5 = s[0] - 60
mid_y5 = (s[1] + e[1]) // 2
draw_orthogonal_line(draw, (s[0], s[1]), (mid_x5, s[1]))
draw_orthogonal_line(draw, (mid_x5, s[1]), (mid_x5, mid_y5))
draw_orthogonal_line(draw, (mid_x5, mid_y5), (e[0], mid_y5))
draw_orthogonal_line(draw, (e[0], mid_y5), (e[0], e[1]))
draw_cardinality(draw, (s[0] - 25, s[1] + 20), "1", font_text)
draw_cardinality(draw, (e[0] + 25, e[1] - 20), "N", font_text)

# 用户 → 徽章 (1:N)
s = user_entity.get_bottom()
e = badge_entity.get_top()
draw_orthogonal_line(draw, (s[0] - 20, s[1]), (s[0] - 20, e[1]))
draw_orthogonal_line(draw, (s[0] - 20, e[1]), (e[0], e[1]))
draw_cardinality(draw, (s[0] - 30, s[1] + 20), "1", font_text)
draw_cardinality(draw, (e[0] + 20, e[1] - 20), "N", font_text)

# 绘制图例
legend_x = 50
legend_y = height - 120

# 图例背景
draw.rectangle([legend_x, legend_y, width - 50, legend_y + 100], 
              outline='#e8e8e8', fill='#fafbfc')

draw.text((legend_x + 20, legend_y + 15), "图例说明 (Legend)", fill='#333', font=font_label)

# 实体图例
draw.rectangle([legend_x + 20, legend_y + 45, legend_x + 80, legend_y + 75], 
              outline='#4a90e2', width=2, fill='white')
draw.rectangle([legend_x + 20, legend_y + 45, legend_x + 80, legend_y + 58], fill='#4a90e2')
draw.text((legend_x + 90, legend_y + 50), "实体 (Entity)", fill='#333', font=font_text)

# 主键图例
draw.text((legend_x + 220, legend_y + 50), "id", fill='#d32f2f', font=font_text)
draw.line([legend_x + 220, legend_y + 62, legend_x + 235, legend_y + 62], fill='#d32f2f', width=1)
draw.text((legend_x + 245, legend_y + 50), "主键 (Primary Key)", fill='#333', font=font_text)

# 外键图例
draw.text((legend_x + 420, legend_y + 50), "id", fill='#1976d2', font=font_text)
draw.text((legend_x + 440, legend_y + 50), "外键 (Foreign Key)", fill='#333', font=font_text)

# 基数图例
draw.text((legend_x + 620, legend_y + 50), "1", fill='#333', font=font_text)
draw.text((legend_x + 640, legend_y + 50), "基数: 一个", fill='#333', font=font_text)

draw.text((legend_x + 780, legend_y + 50), "N", fill='#333', font=font_text)
draw.text((legend_x + 800, legend_y + 50), "基数: 多个", fill='#333', font=font_text)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'er_diagram.png')
img.save(output_path, 'PNG')
print(f"ER图已生成: {output_path}")

