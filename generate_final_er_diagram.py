
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布
width, height = 1500, 1000
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 22)
    font_entity = ImageFont.truetype('simhei.ttf', 18)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_card = ImageFont.truetype('simhei.ttf', 16)
    font_rel = ImageFont.truetype('simhei.ttf', 16)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 22)
        font_entity = ImageFont.truetype('msyh.ttc', 18)
        font_attr = ImageFont.truetype('msyh.ttc', 14)
        font_card = ImageFont.truetype('msyh.ttc', 16)
        font_rel = ImageFont.truetype('msyh.ttc', 16)
    except:
        font_title = ImageFont.load_default()
        font_entity = ImageFont.load_default()
        font_attr = ImageFont.load_default()
        font_card = ImageFont.load_default()
        font_rel = ImageFont.load_default()

# 绘制标题
title = "旅游服务平台数据库 E-R 图"
title_bbox = draw.textbbox((0, 0), title, font=font_title)
title_w = title_bbox[2] - title_bbox[0]
draw.text(((width - title_w) // 2, 20), title, fill='black', font=font_title)

# 辅助函数：绘制实体（方框）
def draw_entity(name, x, y, attrs, pk_index):
    name_bbox = draw.textbbox((0, 0), name, font=font_entity)
    name_w = name_bbox[2] - name_bbox[0]
    name_h = name_bbox[3] - name_bbox[1]
    
    ent_w = max(100, name_w + 40)
    ent_h = name_h + 30
    
    # 绘制实体矩形
    draw.rectangle([x, y, x + ent_w, y + ent_h], outline='black', fill='white', width=2)
    draw.text((x + (ent_w - name_w) // 2, y + (ent_h - name_h) // 2), 
              name, fill='black', font=font_entity)
    
    # 绘制属性（椭圆）
    attr_count = len(attrs)
    
    # 上方属性
    top_attrs = attrs[:2]
    for i, attr in enumerate(top_attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        attr_w = attr_bbox[2] - attr_bbox[0]
        attr_h = attr_bbox[3] - attr_bbox[1]
        
        ell_w = max(70, attr_w + 30)
        ell_h = attr_h + 20
        ell_x = x - 20 + i * 100
        ell_y = y - 75
        
        # 绘制椭圆
        draw.ellipse([ell_x, ell_y, ell_x + ell_w, ell_y + ell_h], 
                     outline='black', fill='white', width=2)
        
        # 绘制属性文字
        draw.text((ell_x + (ell_w - attr_w) // 2, ell_y + (ell_h - attr_h) // 2), 
                  attr, fill='black', font=font_attr)
        
        # 主键下划线
        if i == pk_index:
            line_y = ell_y + ell_h - 5
            draw.line([ell_x + 10, line_y, ell_x + ell_w - 10, line_y], 
                     fill='black', width=2)
        
        # 连线到实体
        draw.line([ell_x + ell_w // 2, ell_y + ell_h, x + ent_w // 2, y], 
                 fill='black', width=1)
    
    # 下方属性
    bottom_attrs = attrs[2:]
    for i, attr in enumerate(bottom_attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        attr_w = attr_bbox[2] - attr_bbox[0]
        attr_h = attr_bbox[3] - attr_bbox[1]
        
        ell_w = max(70, attr_w + 30)
        ell_h = attr_h + 20
        ell_x = x - 20 + i * 100
        ell_y = y + ent_h + 25
        
        # 绘制椭圆
        draw.ellipse([ell_x, ell_y, ell_x + ell_w, ell_y + ell_h], 
                     outline='black', fill='white', width=2)
        
        # 绘制属性文字
        draw.text((ell_x + (ell_w - attr_w) // 2, ell_y + (ell_h - attr_h) // 2), 
                  attr, fill='black', font=font_attr)
        
        # 连线到实体
        draw.line([ell_x + ell_w // 2, ell_y, x + ent_w // 2, y + ent_h], 
                 fill='black', width=1)
    
    return {'x': x, 'y': y, 'w': ent_w, 'h': ent_h, 'cx': x + ent_w // 2, 'cy': y + ent_h // 2}

# 辅助函数：绘制关系（菱形）
def draw_relationship(ent1, ent2, rel_name, card1, card2, y_offset=0):
    # 计算菱形位置
    rel_x = (ent1['cx'] + ent2['cx']) // 2
    rel_y = (ent1['cy'] + ent2['cy']) // 2 + y_offset
    
    # 绘制菱形
    size = 50
    points = [
        (rel_x, rel_y - size // 2),
        (rel_x + size // 2, rel_y),
        (rel_x, rel_y + size // 2),
        (rel_x - size // 2, rel_y)
    ]
    draw.polygon(points, outline='black', fill='white', width=2)
    
    # 绘制关系名称
    rel_name_bbox = draw.textbbox((0, 0), rel_name, font=font_rel)
    rel_name_w = rel_name_bbox[2] - rel_name_bbox[0]
    rel_name_h = rel_name_bbox[3] - rel_name_bbox[1]
    draw.text((rel_x - rel_name_w // 2, rel_y - rel_name_h // 2), 
              rel_name, fill='black', font=font_rel)
    
    # 绘制连线
    draw.line([ent1['cx'], ent1['cy'], rel_x, rel_y], fill='black', width=1)
    draw.line([rel_x, rel_y, ent2['cx'], ent2['cy']], fill='black', width=1)
    
    # 绘制基数标注
    # 基数1的位置
    card1_x = ent1['cx'] + (rel_x - ent1['cx']) // 3
    card1_y = ent1['cy'] + (rel_y - ent1['cy']) // 3
    draw.text((card1_x - 8, card1_y - 10), card1, fill='black', font=font_card)
    
    # 基数N的位置
    card2_x = rel_x + (ent2['cx'] - rel_x) // 3
    card2_y = rel_y + (ent2['cy'] - rel_y) // 3
    draw.text((card2_x - 8, card2_y - 10), card2, fill='black', font=font_card)

# ========== 绘制实体 ==========

# 1. 用户 - 左上
user = draw_entity("用户", 120, 120, 
                  ["id", "username", "password", "email", "phone"], 0)

# 2. 景点 - 右上
scenic = draw_entity("景点", 1180, 120, 
                    ["id", "name", "price", "city", "rating"], 0)

# 3. 订单 - 中间上
order = draw_entity("订单", 630, 150, 
                   ["id", "user_id", "product_id", "order_no", "total_price"], 0)

# 4. 评论 - 左下
comment = draw_entity("评论", 120, 720, 
                     ["id", "user_id", "scenic_id", "content"], 0)

# 5. 用户足迹 - 右下
footprint = draw_entity("用户足迹", 1180, 720, 
                       ["id", "user_id", "scenic_id", "visit_time"], 0)

# ========== 绘制关系 ==========

# 1. 用户 - 下单 - 订单
draw_relationship(user, order, "下单", "1", "N", 0)

# 2. 景点 - 被下单 - 订单
draw_relationship(scenic, order, "被下单", "1", "N", 30)

# 3. 用户 - 发表 - 评论
draw_relationship(user, comment, "发表", "1", "N", 0)

# 4. 景点 - 被评论 - 评论
draw_relationship(scenic, comment, "被评论", "1", "N", 30)

# 5. 用户 - 留下 - 用户足迹
draw_relationship(user, footprint, "留下", "1", "N", 0)

# 6. 景点 - 被访问 - 用户足迹
draw_relationship(scenic, footprint, "被访问", "1", "N", 30)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'final_er_diagram.png')
img.save(output_path, 'PNG')
print(f"✅ 最终ER图已生成: {output_path}")
