
from PIL import Image, ImageDraw, ImageFont
import os

# 创建画布
width, height = 1800, 1100
img = Image.new('RGB', (width, height), color='white')
draw = ImageDraw.Draw(img)

# 加载字体
try:
    font_title = ImageFont.truetype('simhei.ttf', 22)
    font_entity = ImageFont.truetype('simhei.ttf', 16)
    font_attr = ImageFont.truetype('simhei.ttf', 14)
    font_card = ImageFont.truetype('simhei.ttf', 14)
except:
    try:
        font_title = ImageFont.truetype('msyh.ttc', 22)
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
draw.text(((width - title_width) // 2, 30), title, fill='black', font=font_title)

# 实体数据
entities = [
    {
        'name': '用户',
        'x': 150,
        'y': 150,
        'attrs': ['用户ID', '用户名', '密码', '邮箱', '手机号', '角色', '状态', '创建时间'],
        'pk': 0
    },
    {
        'name': '景点',
        'x': 1450,
        'y': 150,
        'attrs': ['景点ID', '景点名称', '价格', '城市', '地址', '经度', '纬度', '评分', '状态'],
        'pk': 0
    },
    {
        'name': '订单',
        'x': 800,
        'y': 350,
        'attrs': ['订单ID', '用户ID', '景点ID', '订单号', '总金额', '状态', '创建时间'],
        'pk': 0
    },
    {
        'name': '用户徽章',
        'x': 150,
        'y': 650,
        'attrs': ['徽章ID', '用户ID', '徽章类型', '徽章名称', '获得时间'],
        'pk': 0
    },
    {
        'name': '评论',
        'x': 300,
        'y': 900,
        'attrs': ['评论ID', '用户ID', '景点ID', '内容', '评分', '状态', '创建时间'],
        'pk': 0
    },
    {
        'name': '用户足迹',
        'x': 1300,
        'y': 900,
        'attrs': ['足迹ID', '用户ID', '景点ID', '访问时间', '创建时间'],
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
    },
    {
        'from': '用户',
        'to': '用户徽章',
        'name': '获得',
        'cardFrom': '1',
        'cardTo': 'N'
    }
]

# 绘制实体和属性
entity_positions = {}

for entity in entities:
    # 绘制实体矩形
    name = entity['name']
    name_bbox = draw.textbbox((0, 0), name, font=font_entity)
    name_w = name_bbox[2] - name_bbox[0]
    name_h = name_bbox[3] - name_bbox[1]
    
    entity_w = max(120, name_w + 40)
    entity_h = name_h + 20
    entity_x = entity['x']
    entity_y = entity['y']
    
    draw.rectangle([entity_x, entity_y, entity_x + entity_w, entity_y + entity_h], 
                   outline='black', fill='white', width=2)
    
    # 绘制实体名称
    text_x = entity_x + (entity_w - name_w) // 2
    text_y = entity_y + (entity_h - name_h) // 2
    draw.text((text_x, text_y), name, fill='black', font=font_entity)
    
    entity_positions[name] = {
        'x': entity_x + entity_w // 2,
        'y': entity_y + entity_h // 2,
        'left': entity_x,
        'right': entity_x + entity_w,
        'top': entity_y,
        'bottom': entity_y + entity_h
    }
    
    # 绘制属性椭圆
    attrs = entity['attrs']
    attr_count = len(attrs)
    
    # 计算属性位置
    for i, attr in enumerate(attrs):
        attr_bbox = draw.textbbox((0, 0), attr, font=font_attr)
        attr_w = attr_bbox[2] - attr_bbox[0]
        attr_h = attr_bbox[3] - attr_bbox[1]
        
        ellipse_w = max(100, attr_w + 30)
        ellipse_h = attr_h + 20
        
        # 根据实体位置计算属性位置
        if name in ['用户', '景点']:
            # 左右两侧实体的属性在上方或下方
            if name == '用户':
                # 用户实体属性分散在上方、右侧、下方
                if i < 3:
                    # 上方
                    ellipse_x = entity_x - 30 + (i % 3) * 110
                    ellipse_y = entity_y - 90 - (i // 3) * 60
                elif i < 6:
                    # 右侧
                    ellipse_x = entity_x + entity_w + 30
                    ellipse_y = entity_y + 30 + (i - 3) * 50
                else:
                    # 下方
                    ellipse_x = entity_x - 30 + (i - 6) * 110
                    ellipse_y = entity_y + entity_h + 50
            else:
                # 景点实体属性分散在上方、左侧、下方
                if i < 3:
                    # 上方
                    ellipse_x = entity_x + entity_w - ellipse_w - 80 + (i % 3) * 110
                    ellipse_y = entity_y - 90 - (i // 3) * 60
                elif i < 6:
                    # 左侧
                    ellipse_x = entity_x - ellipse_w - 30
                    ellipse_y = entity_y + 30 + (i - 3) * 50
                else:
                    # 下方
                    ellipse_x = entity_x + entity_w - ellipse_w - 80 + (i - 6) * 110
                    ellipse_y = entity_y + entity_h + 50
        elif name == '订单':
            # 订单实体属性在上方和下方
            if i < 3:
                # 上方
                ellipse_x = entity_x - 40 + i * 120
                ellipse_y = entity_y - 90
            else:
                # 下方
                ellipse_x = entity_x - 40 + (i - 3) * 120
                ellipse_y = entity_y + entity_h + 50
        elif name in ['评论', '用户足迹']:
            # 底部实体属性在上方
            ellipse_x = entity_x - 40 + (i % 4) * 100
            ellipse_y = entity_y - 90 - (i // 4) * 60
        else:  # 用户徽章
            # 中间实体属性在右侧
            ellipse_x = entity_x + entity_w + 30
            ellipse_y = entity_y - 10 + i * 50
        
        # 绘制椭圆
        draw.ellipse([ellipse_x, ellipse_y, ellipse_x + ellipse_w, ellipse_y + ellipse_h], 
                     outline='black', fill='white', width=2)
        
        # 绘制属性文字
        attr_text_x = ellipse_x + (ellipse_w - attr_w) // 2
        attr_text_y = ellipse_y + (ellipse_h - attr_h) // 2
        draw.text((attr_text_x, attr_text_y), attr, fill='black', font=font_attr)
        
        # 主键下划线
        if i == entity['pk']:
            line_y = ellipse_y + ellipse_h - 5
            draw.line([ellipse_x + 10, line_y, ellipse_x + ellipse_w - 10, line_y], 
                     fill='black', width=2)
        
        # 连线到实体
        # 计算连线起点和终点
        ellipse_center_x = ellipse_x + ellipse_w // 2
        ellipse_center_y = ellipse_y + ellipse_h // 2
        
        # 找到实体最近的连接点
        ent = entity_positions[name]
        
        # 从椭圆中心到实体中心连线
        draw.line([ellipse_center_x, ellipse_center_y, ent['x'], ent['y']], 
                 fill='black', width=1)

# 绘制关系
for rel in relationships:
    from_ent = entity_positions.get(rel['from'])
    to_ent = entity_positions.get(rel['to'])
    if not from_ent or not to_ent:
        continue
    
    # 计算关系菱形位置
    rel_x = (from_ent['x'] + to_ent['x']) // 2
    rel_y = (from_ent['y'] + to_ent['y']) // 2
    
    # 绘制关系菱形
    diamond_size = 70
    # 菱形四个点
    points = [
        (rel_x, rel_y - diamond_size // 2),
        (rel_x + diamond_size // 2, rel_y),
        (rel_x, rel_y + diamond_size // 2),
        (rel_x - diamond_size // 2, rel_y)
    ]
    draw.polygon(points, outline='black', fill='white', width=2)
    
    # 绘制关系名称
    rel_name_bbox = draw.textbbox((0, 0), rel['name'], font=font_attr)
    rel_name_w = rel_name_bbox[2] - rel_name_bbox[0]
    rel_name_h = rel_name_bbox[3] - rel_name_bbox[1]
    draw.text((rel_x - rel_name_w // 2, rel_y - rel_name_h // 2), 
              rel['name'], fill='black', font=font_attr)
    
    # 从实体到关系连线
    draw.line([from_ent['x'], from_ent['y'], rel_x, rel_y], 
             fill='black', width=1)
    draw.line([rel_x, rel_y, to_ent['x'], to_ent['y']], 
             fill='black', width=1)
    
    # 绘制基数标注
    # 计算标注位置
    from_card_x = from_ent['x'] + (rel_x - from_ent['x']) // 3
    from_card_y = from_ent['y'] + (rel_y - from_ent['y']) // 3
    to_card_x = rel_x + (to_ent['x'] - rel_x) // 3
    to_card_y = rel_y + (to_ent['y'] - rel_y) // 3
    
    # 绘制基数
    from_card_bbox = draw.textbbox((0, 0), rel['cardFrom'], font=font_card)
    to_card_bbox = draw.textbbox((0, 0), rel['cardTo'], font=font_card)
    
    draw.text((from_card_x - (from_card_bbox[2] - from_card_bbox[0]) // 2, 
               from_card_y - (from_card_bbox[3] - from_card_bbox[1]) // 2), 
              rel['cardFrom'], fill='black', font=font_card)
    draw.text((to_card_x - (to_card_bbox[2] - to_card_bbox[0]) // 2, 
               to_card_y - (to_card_bbox[3] - to_card_bbox[1]) // 2), 
              rel['cardTo'], fill='black', font=font_card)

# 保存图片
output_path = os.path.join(os.path.dirname(__file__), 'chen_er_diagram.png')
img.save(output_path, 'PNG')
print(f'Chen氏ER图已生成: {output_path}')
