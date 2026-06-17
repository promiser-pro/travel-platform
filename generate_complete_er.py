
from PIL import Image, ImageDraw, ImageFont
import os

# 创建大画布
width, height = 1600, 1000
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 20)
    font_entity = ImageFont.truetype('simhei.ttf', 16)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_card = ImageFont.truetype('simhei.ttf', 14)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 20)
        font_entity = ImageFont.truetype('msyh.ttc', 16)
        font_attr = ImageFont.truetype('msyh.ttc', 14)
        font_card = ImageFont.truetype('msyh.ttc', 14)
    except:
        font_title = ImageFont.load_default()
        font_entity = ImageFont.load_default()
        font_attr = ImageFont.load_default()
        font_card = ImageFont.load_default()

# 绘制标题
title = "旅游服务平台数据库 E-R 图"
title_bbox = draw.textbbox((0, 0), title, font=font_title)
title_width = title_bbox[2] - title_bbox[0]
draw.text(((width - title_width) // 2, 25), title, fill='black', font=font_title)

# ============================================================
# 完整的实体和关系
# ============================================================

# 辅助函数：绘制实体
def draw_entity(name, x, y, attrs, pk_idx):
    name_bbox = draw.textbbox((0, 0), name, font=font_entity)
    w = max(100, name_bbox[2] - name_bbox[0] + 40)
    h = name_bbox[3] - name_bbox[1] + 20
    
    # 绘制实体矩形
    draw.rectangle([x, y, x + w, y + h], outline='black', fill='white', width=2)
    draw.text((x + (w - (name_bbox[2] - name_bbox[0])) // 2, 
               y + (h - (name_bbox[3] - name_bbox[1])) // 2), 
              name, fill='black', font=font_entity)
    
    # 绘制属性 - 上方3个，下方2个（参考图风格）
    top_attrs = attrs[:3]
    bottom_attrs = attrs[3:]
    
    # 上方属性
    for i, attr in enumerate(top_attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        aw = attr_bbox[2] - attr_bbox[0] + 24
        ah = attr_bbox[3] - attr_bbox[1] + 16
        ax = x - 30 + i * 95
        ay = y - 75
        
        draw.ellipse([ax, ay, ax + aw, ay + ah], outline='black', fill='white', width=2)
        draw.text((ax + (aw - (attr_bbox[2] - attr_bbox[0])) // 2, 
                   ay + (ah - (attr_bbox[3] - attr_bbox[1])) // 2), 
                  attr, fill='black', font=font_attr)
        
        # 主键下划线
        if i == pk_idx and pk_idx < 3:
            ly = ay + ah - 4
            draw.line([ax + 10, ly, ax + aw - 10, ly], fill='black', width=2)
        
        # 连线到实体
        draw.line([ax + aw//2, ay + ah, x + w//2, y], fill='black', width=1)
    
    # 下方属性
    for i, attr in enumerate(bottom_attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        aw = attr_bbox[2] - attr_bbox[0] + 24
        ah = attr_bbox[3] - attr_bbox[1] + 16
        ax = x + 10 + i * 90
        ay = y + h + 25
        
        draw.ellipse([ax, ay, ax + aw, ay + ah], outline='black', fill='white', width=2)
        draw.text((ax + (aw - (attr_bbox[2] - attr_bbox[0])) // 2, 
                   ay + (ah - (attr_bbox[3] - attr_bbox[1])) // 2), 
                  attr, fill='black', font=font_attr)
        
        # 主键下划线
        if i + 3 == pk_idx:
            ly = ay + ah - 4
            draw.line([ax + 10, ly, ax + aw - 10, ly], fill='black', width=2)
        
        # 连线到实体
        draw.line([ax + aw//2, ay, x + w//2, y + h], fill='black', width=1)
    
    return {'x': x, 'y': y, 'w': w, 'h': h, 'cx': x + w//2, 'cy': y + h//2}

# 辅助函数：绘制关系
def draw_relationship(from_ent, to_ent, rel_name, from_card, to_card, offset=0):
    # 计算菱形位置
    mid_x = (from_ent['cx'] + to_ent['cx']) // 2
    mid_y = (from_ent['cy'] + to_ent['cy']) // 2 + offset * 40
    
    # 绘制菱形
    size = 45
    points = [(mid_x, mid_y - size//2), (mid_x + size//2, mid_y), 
              (mid_x, mid_y + size//2), (mid_x - size//2, mid_y)]
    draw.polygon(points, outline='black', fill='white', width=2)
    
    # 关系名
    name_bbox = draw.textbbox((0, 0), rel_name, font=font_attr)
    draw.text((mid_x - (name_bbox[2] - name_bbox[0])//2, 
               mid_y - (name_bbox[3] - name_bbox[1])//2), 
              rel_name, fill='black', font=font_attr)
    
    # 连线
    # 从实体到菱形 - 使用正交线（参考图风格）
    if from_ent['x'] < to_ent['x']:
        # 左到右
        draw.line([from_ent['x'] + from_ent['w'], from_ent['cy'], 
                   mid_x - size//2, mid_y], fill='black', width=1)
        draw.line([mid_x + size//2, mid_y, 
                   to_ent['x'], to_ent['cy']], fill='black', width=1)
    else:
        # 右到左
        draw.line([from_ent['x'], from_ent['cy'], 
                   mid_x + size//2, mid_y], fill='black', width=1)
        draw.line([mid_x - size//2, mid_y, 
                   to_ent['x'] + to_ent['w'], to_ent['cy']], fill='black', width=1)
    
    # 基数标注
    # 1的位置
    if from_ent['x'] < to_ent['x']:
        c1_x = from_ent['x'] + from_ent['w'] + 25
        cN_x = to_ent['x'] - 35
    else:
        c1_x = from_ent['x'] - 35
        cN_x = to_ent['x'] + to_ent['w'] + 25
    
    c1_y = from_ent['cy'] - 8 + offset * 30
    cN_y = to_ent['cy'] - 8 - offset * 30
    draw.text((c1_x, c1_y), from_card, fill='black', font=font_card)
    draw.text((cN_x, cN_y), to_card, fill='black', font=font_card)

# ============================================================
# 布局：左上用户，右上景点，中间订单，左下评论，右下足迹，左中徽章
# ============================================================

# 1. 用户 - 左上
user = draw_entity("用户", 100, 120, 
                   ['用户ID', '用户名', '密码', '邮箱', '手机号'], 0)

# 2. 景点 - 右上
scenic = draw_entity("景点", 1250, 120, 
                     ['景点ID', '景点名称', '价格', '城市', '评分'], 0)

# 3. 订单 - 中间上
order = draw_entity("订单", 700, 150, 
                    ['订单ID', '订单号', '总金额', '状态', '创建时间'], 0)

# 4. 用户徽章 - 左中
badge = draw_entity("用户徽章", 100, 500, 
                    ['徽章ID', '用户ID', '徽章类型', '徽章名称', '获得时间'], 0)

# 5. 评论 - 左下
comment = draw_entity("评论", 100, 780, 
                      ['评论ID', '用户ID', '景点ID', '内容', '评分'], 0)

# 6. 用户足迹 - 右下
footprint = draw_entity("用户足迹", 1250, 780, 
                        ['足迹ID', '用户ID', '景点ID', '访问时间', '创建时间'], 0)

# ============================================================
# 绘制关系
# ============================================================

# 1. 用户 - 下单 - 订单
draw_relationship(user, order, "下单", "1", "N", 0)

# 2. 景点 - 被下单 - 订单
draw_relationship(scenic, order, "被下单", "1", "N", 1)

# 3. 用户 - 获得 - 用户徽章
draw_relationship(user, badge, "获得", "1", "N", -1)

# 4. 用户 - 发表 - 评论
draw_relationship(user, comment, "发表", "1", "N", 0)

# 5. 景点 - 被评论 - 评论
draw_relationship(scenic, comment, "被评论", "1", "N", 1)

# 6. 用户 - 留下 - 用户足迹
draw_relationship(user, footprint, "留下", "1", "N", -1)

# 7. 景点 - 被访问 - 用户足迹
draw_relationship(scenic, footprint, "被访问", "1", "N", 0)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'complete_er_diagram.png')
img.save(output_path, 'PNG')
print(f'完整ER图已生成: {output_path}')
