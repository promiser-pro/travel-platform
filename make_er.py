
from PIL import Image, ImageDraw, ImageFont
import os

W = 1400
H = 1000
img = Image.new('RGB', (W, H), color='white')
draw = ImageDraw.Draw(img)

try:
    ft1 = ImageFont.truetype('simhei.ttf', 26)
    ft2 = ImageFont.truetype('simhei.ttf', 20)
    ft3 = ImageFont.truetype('simhei.ttf', 14)
except:
    try:
        ft1 = ImageFont.truetype('msyh.ttc', 26)
        ft2 = ImageFont.truetype('msyh.ttc', 20)
        ft3 = ImageFont.truetype('msyh.ttc', 14)
    except:
        ft1 = ImageFont.load_default()
        ft2 = ImageFont.load_default()
        ft3 = ImageFont.load_default()

def rect(x, y, w, h):
    draw.rectangle([int(x), int(y), int(x+w), int(y+h)], outline='black', fill='white', width=2)

def ellipse(x, y, w, h, pk=False):
    color = 'red' if pk else 'black'
    w2 = 3 if pk else 2
    draw.ellipse([int(x), int(y), int(x+w), int(y+h)], outline=color, fill='white', width=w2)

def diamond(cx, cy, size=45):
    points = [
        (int(cx), int(cy - size//2)),
        (int(cx + size//2), int(cy)),
        (int(cx), int(cy + size//2)),
        (int(cx - size//2), int(cy))
    ]
    draw.polygon(points, outline='black', fill='white', width=2)

def line(x1, y1, x2, y2):
    draw.line([int(x1), int(y1), int(x2), int(y2)], fill='black', width=2)

def text(x, y, s, font=ft3, color='black'):
    draw.text((int(x), int(y)), s, fill=color, font=font)

# Title
text(W//2 - 200, 20, "Travel Platform ER Diagram", font=ft1)

# ========== User Entity ==========
user_x, user_y = 80, 130
rect(user_x, user_y, 130, 50)
text(user_x+40, user_y+15, "User", font=ft2)

ellipse(user_x-15, user_y-75, 70, 36, pk=True)
text(user_x+5, user_y-65, "id", color='red')
line(user_x+20, user_y-39, user_x+65, user_y)

ellipse(user_x+65, user_y-75, 80, 36)
text(user_x+85, user_y-65, "username")
line(user_x+105, user_y-39, user_x+65, user_y)

ellipse(user_x-35, user_y+75, 80, 36)
text(user_x-15, user_y+85, "password")
line(user_x+5, user_y+75, user_x+65, user_y+50)

ellipse(user_x+45, user_y+75, 70, 36)
text(user_x+65, user_y+85, "email")
line(user_x+80, user_y+75, user_x+65, user_y+50)

ellipse(user_x+115, user_y+75, 70, 36)
text(user_x+135, user_y+85, "phone")
line(user_x+150, user_y+75, user_x+65, user_y+50)

# ========== Scenic Entity ==========
sc_x, sc_y = 1150, 130
rect(sc_x, sc_y, 130, 50)
text(sc_x+35, sc_y+15, "Scenic", font=ft2)

ellipse(sc_x-15, sc_y-75, 70, 36, pk=True)
text(sc_x+5, sc_y-65, "id", color='red')
line(sc_x+20, sc_y-39, sc_x+65, sc_y)

ellipse(sc_x+65, sc_y-75, 70, 36)
text(sc_x+80, sc_y-65, "name")
line(sc_x+100, sc_y-39, sc_x+65, sc_y)

ellipse(sc_x-35, sc_y+75, 70, 36)
text(sc_x-15, sc_y+85, "price")
line(sc_x+0, sc_y+75, sc_x+65, sc_y+50)

ellipse(sc_x+45, sc_y+75, 60, 36)
text(sc_x+60, sc_y+85, "city")
line(sc_x+75, sc_y+75, sc_x+65, sc_y+50)

ellipse(sc_x+115, sc_y+75, 70, 36)
text(sc_x+130, sc_y+85, "rating")
line(sc_x+150, sc_y+75, sc_x+65, sc_y+50)

# ========== Order Entity ==========
ord_x, ord_y = 620, 160
rect(ord_x, ord_y, 130, 50)
text(ord_x+45, ord_y+15, "Order", font=ft2)

ellipse(ord_x-15, ord_y-75, 70, 36, pk=True)
text(ord_x+5, ord_y-65, "id", color='red')
line(ord_x+20, ord_y-39, ord_x+65, ord_y)

ellipse(ord_x+65, ord_y-75, 80, 36)
text(ord_x+80, ord_y-65, "user_id")
line(ord_x+105, ord_y-39, ord_x+65, ord_y)

ellipse(ord_x-35, ord_y+75, 90, 36)
text(ord_x-10, ord_y+85, "product_id")
line(ord_x+10, ord_y+75, ord_x+65, ord_y+50)

ellipse(ord_x+55, ord_y+75, 80, 36)
text(ord_x+75, ord_y+85, "order_no")
line(ord_x+95, ord_y+75, ord_x+65, ord_y+50)

ellipse(ord_x+135, ord_y+75, 90, 36)
text(ord_x+155, ord_y+85, "total_price")
line(ord_x+180, ord_y+75, ord_x+65, ord_y+50)

# ========== Comment Entity ==========
com_x, com_y = 80, 700
rect(com_x, com_y, 130, 50)
text(com_x+35, com_y+15, "Comment", font=ft2)

ellipse(com_x-15, com_y-75, 70, 36, pk=True)
text(com_x+5, com_y-65, "id", color='red')
line(com_x+20, com_y-39, com_x+65, com_y)

ellipse(com_x+65, com_y-75, 80, 36)
text(com_x+80, com_y-65, "user_id")
line(com_x+105, com_y-39, com_x+65, com_y)

ellipse(com_x+5, com_y+75, 90, 36)
text(com_x+25, com_y+85, "scenic_id")
line(com_x+50, com_y+75, com_x+65, com_y+50)

ellipse(com_x+100, com_y+75, 70, 36)
text(com_x+115, com_y+85, "content")
line(com_x+135, com_y+75, com_x+65, com_y+50)

# ========== Footprint Entity ==========
foot_x, foot_y = 1150, 700
rect(foot_x, foot_y, 130, 50)
text(foot_x+25, foot_y+15, "Footprint", font=ft2)

ellipse(foot_x-15, foot_y-75, 70, 36, pk=True)
text(foot_x+5, foot_y-65, "id", color='red')
line(foot_x+20, foot_y-39, foot_x+65, foot_y)

ellipse(foot_x+65, foot_y-75, 80, 36)
text(foot_x+80, foot_y-65, "user_id")
line(foot_x+105, foot_y-39, foot_x+65, foot_y)

ellipse(foot_x+5, foot_y+75, 90, 36)
text(foot_x+25, foot_y+85, "scenic_id")
line(foot_x+50, foot_y+75, foot_x+65, foot_y+50)

ellipse(foot_x+100, foot_y+75, 85, 36)
text(foot_x+115, foot_y+85, "visit_time")
line(foot_x+142, foot_y+75, foot_x+65, foot_y+50)

# ========== Relationships ==========

# User - Order
rel1_x, rel1_y = 400, 155
diamond(rel1_x, rel1_y)
text(rel1_x-20, rel1_y-10, "Place")
line(user_x+145, user_y+25, 350, user_y+25)
line(350, user_y+25, 350, rel1_y)
line(350, rel1_y, rel1_x-22, rel1_y)
line(rel1_x+22, rel1_y, 500, rel1_y)
line(500, rel1_y, 500, ord_y+25)
line(500, ord_y+25, ord_x, ord_y+25)
text(300, user_y, "1", color='blue')
text(530, ord_y+30, "N", color='red')

# Scenic - Order
rel2_x, rel2_y = 870, 180
diamond(rel2_x, rel2_y)
text(rel2_x-25, rel2_y-10, "Contain")
line(sc_x, sc_y+25, 930, sc_y+25)
line(930, sc_y+25, 930, rel2_y)
line(930, rel2_y, rel2_x+22, rel2_y)
line(rel2_x-22, rel2_y, 750, rel2_y)
line(750, rel2_y, 750, ord_y+25)
line(750, ord_y+25, ord_x+130, ord_y+25)
text(960, sc_y, "1", color='blue')
text(720, ord_y+50, "N", color='red')

# User - Comment
rel3_x, rel3_y = 150, 430
diamond(rel3_x, rel3_y)
text(rel3_x-18, rel3_y-10, "Write")
line(user_x+65, user_y+50, user_x+65, 350)
line(user_x+65, 350, rel3_x, 350)
line(rel3_x, 350, rel3_x, rel3_y-22)
line(rel3_x, rel3_y+22, rel3_x, 520)
line(rel3_x, 520, com_x+65, 520)
line(com_x+65, 520, com_x+65, com_y)
text(100, 380, "1", color='blue')
text(100, 550, "N", color='red')

# Scenic - Comment
rel4_x, rel4_y = 750, 450
diamond(rel4_x, rel4_y)
text(rel4_x-28, rel4_y-10, "Receive")
line(sc_x+65, sc_y+50, sc_x+65, 380)
line(sc_x+65, 380, rel4_x, 380)
line(rel4_x, 380, rel4_x, rel4_y-22)
line(rel4_x, rel4_y+22, rel4_x, 600)
line(rel4_x, 600, 350, 650)
line(350, 650, com_x+130, com_y+25)
text(1100, 350, "1", color='blue')
text(400, 670, "N", color='red')

# User - Footprint
rel5_x, rel5_y = 220, 420
diamond(rel5_x, rel5_y)
text(rel5_x-20, rel5_y-10, "Leave")
line(user_x+65, user_y+50, rel5_x-30, user_y+50)
line(rel5_x-30, user_y+50, rel5_x-30, rel5_y)
line(rel5_x-30, rel5_y, rel5_x-22, rel5_y)
line(rel5_x+22, rel5_y, 500, 550)
line(500, 550, foot_x, foot_y+25)
text(130, 250, "1", color='blue')
text(450, 530, "N", color='red')

# Scenic - Footprint
rel6_x, rel6_y = 1100, 430
diamond(rel6_x, rel6_y)
text(rel6_x-22, rel6_y-10, "Visit")
line(sc_x+65, sc_y+50, sc_x+65, rel6_y-30)
line(sc_x+65, rel6_y-30, rel6_x, rel6_y-30)
line(rel6_x, rel6_y-30, rel6_x, rel6_y-22)
line(rel6_x, rel6_y+22, rel6_x, foot_y)
line(rel6_x, foot_y, foot_x+65, foot_y)
text(1120, 300, "1", color='blue')
text(1120, 600, "N", color='red')

output = os.path.join(os.path.dirname(__file__), 'final_er.png')
img.save(output, 'PNG')
print("OK:", output)

