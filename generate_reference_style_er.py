
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布 - 与参考图类似的宽高比
width, height = 1000, 600
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 18)
    font_entity = ImageFont.truetype('simhei.ttf', 16)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_card = ImageFont.truetype('simhei.ttf', 14)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 18)
        font_entity = ImageFont.truetype('msyh.ttc', 16)
        font_attr = ImageFont.truetype('msyh.ttc', 14)
        font_card = ImageFont.truetype('msyh.ttc', 14)
    except:
        font_title = ImageFont.load_default()
        font_entity = ImageFont.load_default()
        font_attr = ImageFont.load_default()
        font_card = ImageFont.load_default()

# 绘制标题
title = "旅游服务平台 E-R 图"
title_bbox = draw.textbbox((0, 0), title, font=font_title)
title_width = title_bbox[2] - title_bbox[0]
draw.text(((width - title_width) // 2, 30), title, fill='black', font=font_title)

# ========================================================
# 完全按照参考图风格：用户（左） - 下单 - 订单（右）
# ========================================================

# 1. 左侧实体：用户
user_x, user_y = 150, 200
user_name = "用户"
user_bbox = draw.textbbox((0, 0), user_name, font=font_entity)
user_w = user_bbox[2] - user_bbox[0] + 40
user_h = user_bbox[3] - user_bbox[1] + 20

# 绘制用户实体矩形
draw.rectangle([user_x, user_y, user_x + user_w, user_y + user_h], 
               outline='black', fill='white', width=2)
draw.text((user_x + (user_w - (user_bbox[2] - user_bbox[0])) // 2, 
           user_y + (user_h - (user_bbox[3] - user_bbox[1])) // 2), 
          user_name, fill='black', font=font_entity)

# 用户的属性 - 参考图风格：上方、下方分布
user_attrs = ['用户ID', '用户名', '密码', '邮箱', '手机号']
# 上方3个属性
for i in range(3):
    attr = user_attrs[i]
    attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
    attr_w = attr_bbox[2] - attr_bbox[0] + 24
    attr_h = attr_bbox[3] - attr_bbox[1] + 16
    # 上方水平排列
    attr_x = user_x - 40 + i * 110
    attr_y = user_y - 80
    # 绘制椭圆
    draw.ellipse([attr_x, attr_y, attr_x + attr_w, attr_y + attr_h], 
                 outline='black', fill='white', width=2)
    # 绘制文字
    draw.text((attr_x + (attr_w - (attr_bbox[2] - attr_bbox[0])) // 2, 
               attr_y + (attr_h - (attr_bbox[3] - attr_bbox[1])) // 2), 
              attr, fill='black', font=font_attr)
    # 主键下划线
    if i == 0:
        line_y = attr_y + attr_h - 4
        draw.line([attr_x + 10, line_y, attr_x + attr_w - 10, line_y], 
                 fill='black', width=2)
    # 连线到实体
    draw.line([attr_x + attr_w//2, attr_y + attr_h, 
               user_x + user_w//2, user_y], 
              fill='black', width=1)

# 下方2个属性
for i in range(2):
    attr = user_attrs[i+3]
    attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
    attr_w = attr_bbox[2] - attr_bbox[0] + 24
    attr_h = attr_bbox[3] - attr_bbox[1] + 16
    attr_x = user_x + 10 + i * 100
    attr_y = user_y + user_h + 30
    # 绘制椭圆
    draw.ellipse([attr_x, attr_y, attr_x + attr_w, attr_y + attr_h], 
                 outline='black', fill='white', width=2)
    draw.text((attr_x + (attr_w - (attr_bbox[2] - attr_bbox[0])) // 2, 
               attr_y + (attr_h - (attr_bbox[3] - attr_bbox[1])) // 2), 
              attr, fill='black', font=font_attr)
    # 连线到实体
    draw.line([attr_x + attr_w//2, attr_y, 
               user_x + user_w//2, user_y + user_h], 
              fill='black', width=1)

# 2. 右侧实体：订单
order_x, order_y = 700, 200
order_name = "订单"
order_bbox = draw.textbbox((0, 0), order_name, font=font_entity)
order_w = order_bbox[2] - order_bbox[0] + 40
order_h = order_bbox[3] - order_bbox[1] + 20

# 绘制订单实体矩形
draw.rectangle([order_x, order_y, order_x + order_w, order_y + order_h], 
               outline='black', fill='white', width=2)
draw.text((order_x + (order_w - (order_bbox[2] - order_bbox[0])) // 2, 
           order_y + (order_h - (order_bbox[3] - order_bbox[1])) // 2), 
          order_name, fill='black', font=font_entity)

# 订单的属性
order_attrs = ['订单ID', '订单号', '总金额', '状态', '创建时间']
# 上方3个属性
for i in range(3):
    attr = order_attrs[i]
    attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
    attr_w = attr_bbox[2] - attr_bbox[0] + 24
    attr_h = attr_bbox[3] - attr_bbox[1] + 16
    attr_x = order_x - 40 + i * 100
    attr_y = order_y - 80
    # 绘制椭圆
    draw.ellipse([attr_x, attr_y, attr_x + attr_w, attr_y + attr_h], 
                 outline='black', fill='white', width=2)
    draw.text((attr_x + (attr_w - (attr_bbox[2] - attr_bbox[0])) // 2, 
               attr_y + (attr_h - (attr_bbox[3] - attr_bbox[1])) // 2), 
              attr, fill='black', font=font_attr)
    # 主键下划线
    if i == 0:
        line_y = attr_y + attr_h - 4
        draw.line([attr_x + 10, line_y, attr_x + attr_w - 10, line_y], 
                 fill='black', width=2)
    # 连线到实体
    draw.line([attr_x + attr_w//2, attr_y + attr_h, 
               order_x + order_w//2, order_y], 
              fill='black', width=1)

# 下方2个属性
for i in range(2):
    attr = order_attrs[i+3]
    attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
    attr_w = attr_bbox[2] - attr_bbox[0] + 24
    attr_h = attr_bbox[3] - attr_bbox[1] + 16
    attr_x = order_x + 10 + i * 100
    attr_y = order_y + order_h + 30
    # 绘制椭圆
    draw.ellipse([attr_x, attr_y, attr_x + attr_w, attr_y + attr_h], 
                 outline='black', fill='white', width=2)
    draw.text((attr_x + (attr_w - (attr_bbox[2] - attr_bbox[0])) // 2, 
               attr_y + (attr_h - (attr_bbox[3] - attr_bbox[1])) // 2), 
              attr, fill='black', font=font_attr)
    # 连线到实体
    draw.line([attr_x + attr_w//2, attr_y, 
               order_x + order_w//2, order_y + order_h], 
              fill='black', width=1)

# 3. 中间关系：下单
rel_x = (user_x + user_w + order_x) // 2
rel_y = user_y + user_h // 2

# 绘制菱形
diamond_size = 50
points = [
    (rel_x, rel_y - diamond_size//2),
    (rel_x + diamond_size//2, rel_y),
    (rel_x, rel_y + diamond_size//2),
    (rel_x - diamond_size//2, rel_y)
]
draw.polygon(points, outline='black', fill='white', width=2)

# 绘制关系名
rel_name = "下单"
rel_name_bbox = draw.textbbox((0, 0), rel_name, font=font_attr)
draw.text((rel_x - (rel_name_bbox[2] - rel_name_bbox[0])//2, 
           rel_y - (rel_name_bbox[3] - rel_name_bbox[1])//2), 
          rel_name, fill='black', font=font_attr)

# 4. 连线
# 用户到关系
draw.line([user_x + user_w, user_y + user_h//2, rel_x - diamond_size//2, rel_y], 
          fill='black', width=1)
# 关系到订单
draw.line([rel_x + diamond_size//2, rel_y, order_x, order_y + order_h//2], 
          fill='black', width=1)

# 5. 基数标注 - 直接在连线上
# 用户端：1
card1_x = user_x + user_w + 30
card1_y = user_y + user_h//2 - 8
draw.text((card1_x, card1_y), "1", fill='black', font=font_card)
# 订单端：N
cardN_x = order_x - 40
cardN_y = order_y + order_h//2 - 8
draw.text((cardN_x, cardN_y), "N", fill='black', font=font_card)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'reference_style_er.png')
img.save(output_path, 'PNG')
print(f'参考图风格ER图已生成: {output_path}')
