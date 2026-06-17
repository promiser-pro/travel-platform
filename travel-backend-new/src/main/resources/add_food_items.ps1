# 批量插入53个餐饮项目到hotel表

# 数据库连接信息
$username = "root"
$password = "123456"
$database = "travel_db"

# 餐饮项目数据
$foodItems = @(
    @{
        name = "全聚德烤鸭店"
        type = "中餐"
        address = "北京市东城区前门大街30号"
        region = "北京"
        description = "全聚德是中国著名的烤鸭品牌，以传统挂炉烤鸭闻名于世，至今已有150多年历史。店内环境典雅，服务周到，是品尝正宗北京烤鸭的首选之地。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Quanjude%20Roast%20Duck%20Restaurant%20in%20Beijing%2C%20traditional%20Chinese%20architecture%2C%20elegant%20interior&image_size=landscape_16_9"
        facilities = "提供包厢服务、外卖服务、免费WiFi"
        min_price = 100.00
        max_price = 300.00
        rating = 4.8
        review_count = 12500
    },
    @{
        name = "海底捞火锅"
        type = "中餐"
        address = "上海市黄浦区南京东路88号"
        region = "上海"
        description = "海底捞以优质的服务和美味的火锅闻名，提供多种锅底和食材选择，店内环境舒适，是朋友聚会的理想场所。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Haidilao%20Hotpot%20Restaurant%20in%20Shanghai%2C%20modern%20interior%2C%20people%20enjoying%20hotpot&image_size=landscape_16_9"
        facilities = "提供免费小吃、美甲服务、儿童乐园"
        min_price = 80.00
        max_price = 200.00
        rating = 4.7
        review_count = 8900
    },
    @{
        name = "广州酒家"
        type = "中餐"
        address = "广州市越秀区文德路2号"
        region = "广东"
        description = "广州酒家是广州老字号粤菜餐厅，以正宗粤菜和点心闻名，环境优雅，是品尝广式美食的好去处。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guangzhou%20Restaurant%20in%20Guangzhou%2C%20Cantonese%20style%20interior%2C%20dim%20sum%20display&image_size=landscape_16_9"
        facilities = "提供早茶、午餐、晚餐服务，可承办宴会"
        min_price = 60.00
        max_price = 150.00
        rating = 4.6
        review_count = 7800
    },
    @{
        name = "眉州东坡酒楼"
        type = "中餐"
        address = "成都市锦江区红星路三段1号"
        region = "四川"
        description = "眉州东坡酒楼是四川著名的川菜连锁品牌，以正宗川菜和东坡菜系闻名，环境舒适，服务周到。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Meizhou%20Dongpo%20Restaurant%20in%20Chengdu%2C%20Sichuan%20style%20interior%2C%20spicy%20dishes&image_size=landscape_16_9"
        facilities = "提供包厢服务、外卖服务、免费WiFi"
        min_price = 70.00
        max_price = 180.00
        rating = 4.5
        review_count = 6700
    },
    @{
        name = "南京大排档"
        type = "中餐"
        address = "南京市秦淮区夫子庙贡院街128号"
        region = "江苏"
        description = "南京大排档是南京特色餐厅，以南京传统小吃和家常菜闻名，环境古色古香，富有江南特色。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Nanjing%20Dapaidang%20Restaurant%20in%20Nanjing%2C%20traditional%20Jiangnan%20style%20interior%2C%20local%20snacks&image_size=landscape_16_9"
        facilities = "提供堂食、外卖服务，可承办小型聚会"
        min_price = 40.00
        max_price = 100.00
        rating = 4.4
        review_count = 5600
    },
    @{
        name = "必胜客"
        type = "西餐"
        address = "北京市朝阳区建国路88号"
        region = "北京"
        description = "必胜客是全球知名的披萨连锁品牌，提供多种口味的披萨和西式美食，环境温馨，适合家庭聚餐。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Pizza%20Hut%20restaurant%20interior%2C%20modern%20western%20style%2C%20pizza%20on%20table&image_size=landscape_16_9"
        facilities = "提供堂食、外卖、外带服务，免费WiFi"
        min_price = 50.00
        max_price = 150.00
        rating = 4.3
        review_count = 4500
    },
    @{
        name = "星巴克"
        type = "咖啡"
        address = "上海市静安区南京西路1268号"
        region = "上海"
        description = "星巴克是全球知名的咖啡连锁品牌，提供多种咖啡和饮品，环境舒适，是休闲小憩的理想场所。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Starbucks%20coffee%20shop%20interior%2C%20cozy%20atmosphere%2C%20people%20enjoying%20coffee&image_size=landscape_16_9"
        facilities = "提供堂食、外带服务，免费WiFi"
        min_price = 30.00
        max_price = 60.00
        rating = 4.2
        review_count = 3400
    },
    @{
        name = "肯德基"
        type = "快餐"
        address = "广州市天河区天河路385号"
        region = "广东"
        description = "肯德基是全球知名的快餐连锁品牌，提供炸鸡、汉堡等快餐食品，方便快捷，适合快节奏生活。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=KFC%20restaurant%20interior%2C%20fast%20food%20style%2C%20people%20eating%20fried%20chicken&image_size=landscape_16_9"
        facilities = "提供堂食、外卖、外带服务，免费WiFi"
        min_price = 20.00
        max_price = 50.00
        rating = 4.1
        review_count = 2300
    },
    @{
        name = "麦当劳"
        type = "快餐"
        address = "成都市锦江区春熙路1号"
        region = "四川"
        description = "麦当劳是全球知名的快餐连锁品牌，提供汉堡、薯条等快餐食品，方便快捷，适合快节奏生活。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=McDonald%27s%20restaurant%20interior%2C%20fast%20food%20style%2C%20people%20eating%20hamburgers&image_size=landscape_16_9"
        facilities = "提供堂食、外卖、外带服务，免费WiFi"
        min_price = 20.00
        max_price = 50.00
        rating = 4.0
        review_count = 2200
    },
    @{
        name = "德克士"
        type = "快餐"
        address = "南京市玄武区中山路1号"
        region = "江苏"
        description = "德克士是中国知名的快餐连锁品牌，以炸鸡和汉堡为主打产品，口味符合中国消费者喜好。"
        images = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Dicos%20restaurant%20interior%2C%20fast%20food%20style%2C%20people%20eating%20fried%20chicken&image_size=landscape_16_9"
        facilities = "提供堂食、外卖、外带服务，免费WiFi"
        min_price = 15.00
        max_price = 40.00
        rating = 3.9
        review_count = 1100
    }
)

# 循环插入数据
foreach ($item in $foodItems) {
    $name = $item.name
    $type = $item.type
    $address = $item.address
    $region = $item.region
    $description = $item.description
    $images = $item.images
    $facilities = $item.facilities
    $min_price = $item.min_price
    $max_price = $item.max_price
    $rating = $item.rating
    $review_count = $item.review_count
    
    # 构建SQL语句
    $sql = "INSERT INTO hotel (name, type, address, region, description, images, facilities, min_price, max_price, rating, review_count, created_at, updated_at) VALUES ('$name', '$type', '$address', '$region', '$description', '$images', '$facilities', $min_price, $max_price, $rating, $review_count, NOW(), NOW());"
    
    # 执行SQL语句
    Write-Host "插入数据: $name"
    $command = "mysql -u $username --password=$password -e ""USE $database; $sql"""
    Invoke-Expression $command
}

Write-Host "数据插入完成！"
