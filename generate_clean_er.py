
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布
width, height = 1400, 1000
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体 - 尝试多种字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 26)
    font_entity = ImageFont.truetype('simhei.ttf', 20)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_rel = ImageFont.truetype('simhei.ttf', 16)
    font_card = ImageFont.truetype('simhei.ttf', 16)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 26)
        font_entity = ImageFont.truetype('msyh.ttc', 20)
        font_attr = ImageFont.truetype('msyh.ttc', 14)
        font_rel = ImageFont.truetype('msyh.ttc', 16)
        font_card = ImageFont.truetype('msyh.ttc', 16)
    except:
        try:
            font_title = ImageFont.truetype('arial.ttf', 26)
            font_entity = ImageFont.truetype('arial.ttf', 20)
            font_attr = ImageFont.truetype('arial.ttf', 14)
            font_rel = ImageFont.truetype('arial.ttf', 16)
            font_card = ImageFont.truetype('arial.ttf', 16)
        except:
            font_title = ImageFont.load_default()
            font_entity = ImageFont.load_default()
            font_attr = ImageFont.load_default()
            font_rel = ImageFont.load_default()
            font_card = ImageFont.load_default()

# 绘制标题
title_text = "Lv You Fu Wu Ping Tai Shu Ju Ku E-R Tu"
try:
    title_bbox = draw.textbbox((0, 0), title_text, font=font_title)
except:
    title_bbox = (0, 0, 400, 30)
title_w = title_bbox[2] - title_bbox[0]
draw.text(((width - title_w) // 2, 20), title_text, fill='black', font=font_title)

# 辅助函数
def draw_entity(x, y, name, attrs):
    # 绘制实体矩形
    ent_w, ent_h = 130, 50
    draw.rectangle([x, y, x + ent_w, y + ent_h], outline='black', fill='white', width=2)
    
    # 绘制实体名称
    try:
        name_bbox = draw.textbbox((0, 0), name, font=font_entity)
    except:
        name_bbox = (0, 0, 60, 25)
    name_w = name_bbox[2] - name_bbox[0]
    name_h = name_bbox[3] - name_bbox[1]
    draw.text((x + (ent_w - name_w) // 2, y + (ent_h - name_h) // 2 - 5), name, fill='black', font=font_entity)
    
    # 绘制属性椭圆
    attr_count = len(attrs)
    for i, (attr_name, is_pk) in enumerate(attrs):
        # 属性位置
        if i &lt; 2:
            attr_x = x - 15 + i * 80
            attr_y = y - 75
        else:
            attr_x = x - 15 + (i - 2) * 80
            attr_y = y + ent_h + 25
        
        # 椭圆尺寸
        ell_w = max(70, len(attr_name) * 12 + 20)
        ell_h = 36
        
        # 绘制椭圆
        ellipse_color = 'red' if is_pk else 'black'
        ellipse_width = 3 if is_pk else 2
        draw.ellipse([attr_x, attr_y, attr_x + ell_w, attr_y + ell_h], 
                     outline=ellipse_color, fill='white', width=ellipse_width)
        
        # 绘制属性文字
        try:
            attr_bbox = draw.textbbox((0, 0), attr_name, font=font_attr)
        except:
            attr_bbox = (0, 0, 40, 15)
        attr_w = attr_bbox[2] - attr_bbox[0]
        attr_h = attr_bbox[3] - attr_bbox[1]
        text_color = 'red' if is_pk else 'black'
        draw.text((attr_x + (ell_w - attr_w) // 2, attr_y + (ell_h - attr_h) // 2 - 2), 
                  attr_name, fill=text_color, font=font_attr)
        
        # 绘制连接线
        if i &lt; 2:
            draw.line([attr_x + ell_w // 2, attr_y + ell_h, x + ent_w // 2, y], fill='black', width=1)
        else:
            draw.line([attr_x + ell_w // 2, attr_y, x + ent_w // 2, y + ent_h], fill='black', width=1)
    
    return (x + ent_w // 2, y + ent_h // 2)

def draw_relationship(ent1_center, ent2_center, rel_name, card1, card2, y_offset=0):
    c1_x, c1_y = ent1_center
    c2_x, c2_y = ent2_center
    
    # 菱形位置
    rel_x = (c1_x + c2_x) // 2
    rel_y = (c1_y + c2_y) // 2 + y_offset
    
    # 绘制菱形
    size = 45
    points = [
        (rel_x, rel_y - size // 2),
        (rel_x + size // 2, rel_y),
        (rel_x, rel_y + size // 2),
        (rel_x - size // 2, rel_y)
    ]
    draw.polygon(points, outline='black', fill='white', width=2)
    
    # 绘制关系名称
    try:
        rel_bbox = draw.textbbox((0, 0), rel_name, font=font_rel)
    except:
        rel_bbox = (0, 0, 40, 18)
    rel_w = rel_bbox[2] - rel_bbox[0]
    rel_h = rel_bbox[3] - rel_bbox[1]
    draw.text((rel_x - rel_w // 2, rel_y - rel_h // 2 - 3), rel_name, fill='black', font=font_rel)
    
    # 绘制连接线 - 使用正交线
    # 从实体1到中间点
    mid1_x = (c1_x + rel_x) // 2
    draw.line([c1_x, c1_y, mid1_x, c1_y], fill='black', width=1.5)
    draw.line([mid1_x, c1_y, mid1_x, rel_y], fill='black', width=1.5)
    draw.line([mid1_x, rel_y, rel_x, rel_y], fill='black', width=1.5)
    
    # 从中间点到实体2
    mid2_x = (c2_x + rel_x) // 2
    draw.line([rel_x, rel_y, mid2_x, rel_y], fill='black', width=1.5)
    draw.line([mid2_x, rel_y, mid2_x, c2_y], fill='black', width=1.5)
    draw.line([mid2_x, c2_y, c2_x, c2_y], fill='black', width=1.5)
    
    # 绘制基数标注
    # 基数1位置
    draw.text((c1_x + 30, c1_y - 25), card1, fill='blue', font=font_card)
    # 基数2位置
    draw.text((c2_x - 45, c2_y + 15), card2, fill='red', font=font_card)

# ========== 绘制实体 ==========

# 用户 - 左上
user_center = draw_entity(80, 130, 'Yong Hu', [
    ('id', True),
    ('username', False),
    ('password', False),
    ('email', False),
    ('phone', False)
])

# 景点 - 右上
scenic_center = draw_entity(1150, 130, 'Jing Dian', [
    ('id', True),
    ('name', False),
    ('price', False),
    ('city', False),
    ('rating', False)
])

# 订单 - 中间上
order_center = draw_entity(620, 160, 'Ding Dan', [
    ('id', True),
    ('user_id', False),
    ('product_id', False),
    ('order_no', False),
    ('total_price', False)
])

# 评论 - 左下
comment_center = draw_entity(80, 700, 'Ping Lun', [
    ('id', True),
    ('user_id', False),
    ('scenic_id', False),
    ('content', False)
])

# 用户足迹 - 右下
footprint_center = draw_entity(1150, 700, 'Yong Hu Zu Ji', [
    ('id', True),
    ('user_id', False),
    ('scenic_id', False),
    ('visit_time', False)
])

# ========== 绘制关系 ==========

# 用户 - 下单 - 订单
draw_relationship(user_center, order_center, 'Xia Dan', '1', 'N', 0)

# 景点 - 被下单 - 订单
draw_relationship(scenic_center, order_center, 'Bei Xia Dan', '1', 'N', 30)

# 用户 - 发表 - 评论
draw_relationship(user_center, comment_center, 'Fa Biao', '1', 'N', 0)

# 景点 - 被评论 - 评论
draw_relationship(scenic_center, comment_center, 'Bei Ping Lun', '1', 'N', 40)

# 用户 - 留下 - 用户足迹
draw_relationship(user_center, footprint_center, 'Liu Xia', '1', 'N', 0)

# 景点 - 被访问 - 用户足迹
draw_relationship(scenic_center, footprint_center, 'Bei Fang Wen', '1', 'N', 40)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'clean_er_diagram.png')
img.save(output_path, 'PNG')
print(f"ER diagram saved to: {output_path}")
print("Done!")
