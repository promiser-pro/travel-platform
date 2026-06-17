
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布
width, height = 1400, 900
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 20)
    font_label = ImageFont.truetype('simhei.ttf', 16)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_card = ImageFont.truetype('simhei.ttf', 16)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 20)
        font_label = ImageFont.truetype('msyh.ttc', 16)
        font_attr = ImageFont.truetype('msyh.ttc', 14)
        font_card = ImageFont.truetype('msyh.ttc', 16)
    except:
        font_title = ImageFont.load_default()
        font_label = ImageFont.load_default()
        font_attr = ImageFont.load_default()
        font_card = ImageFont.load_default()

# 绘制标题
title = "旅游服务平台 E-R 图"
title_bbox = draw.textbbox((0, 0), title, font=font_title)
title_width = title_bbox[2] - title_bbox[0]
draw.text(((width - title_width) // 2, 30), title, fill='black', font=font_title)

# 简化的实体数据（只画核心实体和核心属性）
entities = [
    {
        'name': '用户',
        'x': 150,
        'y': 200,
        'attrs': ['用户ID', '用户名', '密码', '邮箱', '手机号'],
        'pk': 0
    },
    {
        'name': '景点',
        'x': 1050,
        'y': 200,
        'attrs': ['景点ID', '景点名称', '价格', '城市', '评分'],
        'pk': 0
    },
    {
        'name': '订单',
        'x': 600,
        'y': 400,
        'attrs': ['订单ID', '订单号', '总金额', '状态'],
        'pk': 0
    },
    {
        'name': '评论',
        'x': 300,
        'y': 700,
        'attrs': ['评论ID', '内容', '评分', '状态'],
        'pk': 0
    },
    {
        'name': '用户足迹',
        'x': 900,
        'y': 700,
        'attrs': ['足迹ID', '访问时间'],
        'pk': 0
    }
]

# 关系数据
relationships = [
    {
        'from': '用户',
        'to': '订单',
        'name': '下单',
        'cardFrom': '1',
        'cardTo': 'N'
    },
    {
        'from': '景点',
        'to': '订单',
        'name': '被下单',
        'cardFrom': '1',
        'cardTo': 'N'
    },
    {
        'from': '用户',
        'to': '评论',
        'name': '发表',
        'cardFrom': '1',
        'cardTo': 'N'
    },
    {
        'from': '景点',
        'to': '评论',
        'name': '被评论',
        'cardFrom': '1',
        'cardTo': 'N'
    },
    {
        'from': '用户',
        'to': '用户足迹',
        'name': '留下',
        'cardFrom': '1',
        'cardTo': 'N'
    },
    {
        'from': '景点',
        'to': '用户足迹',
        'name': '被访问',
        'cardFrom': '1',
        'cardTo': 'N'
    }
]

# 绘制实体和属性
entity_positions = {}

for entity in entities:
    name = entity['name']
    name_bbox = draw.textbbox((0, 0), name, font=font_label)
    name_w = name_bbox[2] - name_bbox[0]
    name_h = name_bbox[3] - name_bbox[1]
    
    entity_w = max(100, name_w + 40)
    entity_h = name_h + 20
    entity_x = entity['x']
    entity_y = entity['y']
    
    # 绘制实体矩形
    draw.rectangle([entity_x, entity_y, entity_x + entity_w, entity_y + entity_h], 
                   outline='black', fill='white', width=2)
    
    # 绘制实体名称
    draw.text((entity_x + (entity_w - name_w) // 2, entity_y + (entity_h - name_h) // 2), 
              name, fill='black', font=font_label)
    
    entity_positions[name] = {
        'cx': entity_x + entity_w // 2,
        'cy': entity_y + entity_h // 2,
        'left': entity_x,
        'right': entity_x + entity_w,
        'top': entity_y,
        'bottom': entity_y + entity_h
    }
    
    # 绘制属性椭圆 - 放在实体左侧或右侧
    attrs = entity['attrs']
    for i, attr in enumerate(attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        attr_w = attr_bbox[2] - attr_bbox[0]
        attr_h = attr_bbox[3] - attr_bbox[1]
        
        ellipse_w = max(80, attr_w + 30)
        ellipse_h = attr_h + 20
        
        # 根据实体位置确定属性位置
        if name in ['用户', '评论']:
            # 左侧实体，属性放左边
            ellipse_x = entity_x - ellipse_w - 20
            ellipse_y = entity_y - 60 + i * 55
        elif name in ['景点', '用户足迹']:
            # 右侧实体，属性放右边
            ellipse_x = entity_x + entity_w + 20
            ellipse_y = entity_y - 60 + i * 55
        else:
            # 中间实体，属性放上方
            ellipse_x = entity_x + (i - 1) * 120
            ellipse_y = entity_y - 70
        
        # 绘制椭圆
        draw.ellipse([ellipse_x, ellipse_y, ellipse_x + ellipse_w, ellipse_y + ellipse_h], 
                     outline='black', fill='white', width=2)
        
        # 绘制属性文字
        draw.text((ellipse_x + (ellipse_w - attr_w) // 2, ellipse_y + (ellipse_h - attr_h) // 2), 
                  attr, fill='black', font=font_attr)
        
        # 主键下划线
        if i == entity['pk']:
            line_y = ellipse_y + ellipse_h - 4
            draw.line([ellipse_x + 10, line_y, ellipse_x + ellipse_w - 10, line_y], 
                     fill='black', width=2)
        
        # 连线到实体
        ellipse_cx = ellipse_x + ellipse_w // 2
        ellipse_cy = ellipse_y + ellipse_h // 2
        draw.line([ellipse_cx, ellipse_cy, entity_positions[name]['cx'], entity_positions[name]['cy']], 
                 fill='black', width=1)

# 绘制关系
for rel in relationships:
    from_ent = entity_positions.get(rel['from'])
    to_ent = entity_positions.get(rel['to'])
    if not from_ent or not to_ent:
        continue
    
    # 关系菱形位置
    diamond_x = (from_ent['cx'] + to_ent['cx']) // 2
    diamond_y = (from_ent['cy'] + to_ent['cy']) // 2
    
    # 绘制菱形
    size = 50
    points = [
        (diamond_x, diamond_y - size // 2),
        (diamond_x + size // 2, diamond_y),
        (diamond_x, diamond_y + size // 2),
        (diamond_x - size // 2, diamond_y)
    ]
    draw.polygon(points, outline='black', fill='white', width=2)
    
    # 绘制关系名
    rel_name_bbox = draw.textbbox((0, 0), rel['name'], font=font_attr)
    rel_name_w = rel_name_bbox[2] - rel_name_bbox[0]
    rel_name_h = rel_name_bbox[3] - rel_name_bbox[1]
    draw.text((diamond_x - rel_name_w // 2, diamond_y - rel_name_h // 2), 
              rel['name'], fill='black', font=font_attr)
    
    # 绘制连线 - 使用正交线
    # 从实体到菱形的连接
    if rel['from'] in ['用户', '评论']:
        from_line_x = from_ent['right']
        to_line_x = diamond_x - size // 2
    else:
        from_line_x = from_ent['left']
        to_line_x = diamond_x + size // 2
    
    if rel['to'] in ['订单', '用户足迹']:
        to_line_y = to_ent['top']
    else:
        to_line_y = to_ent['bottom']
    
    # 简化：直接连线
    draw.line([from_ent['cx'], from_ent['cy'], diamond_x, diamond_y], fill='black', width=1)
    draw.line([diamond_x, diamond_y, to_ent['cx'], to_ent['cy']], fill='black', width=1)
    
    # 绘制基数标注 - 直接在连线上
    from_card_x = from_ent['cx'] + (diamond_x - from_ent['cx']) // 3
    from_card_y = from_ent['cy'] + (diamond_y - from_ent['cy']) // 3
    to_card_x = diamond_x + (to_ent['cx'] - diamond_x) // 3
    to_card_y = diamond_y + (to_ent['cy'] - diamond_y) // 3
    
    # 绘制基数
    draw.text((from_card_x - 5, from_card_y - 8), rel['cardFrom'], fill='black', font=font_card)
    draw.text((to_card_x - 5, to_card_y - 8), rel['cardTo'], fill='black', font=font_card)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'simple_er_diagram.png')
img.save(output_path, 'PNG')
print(f'简化版ER图已生成: {output_path}')
