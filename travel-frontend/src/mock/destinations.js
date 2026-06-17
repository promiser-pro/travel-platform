// 景点模拟数据
export const mockDestinations = [
  {
    id: "a101",
    name: "八达岭长城",
    city: "北京",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20section%2C%20majestic%20landscape%2C%20warm%20lighting&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20sunrise%2C%20mountain%20landscape%2C%20warm%20colors&image_size=landscape_16_9"
    ],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 299,
    tags: ["世界遗产", "雄伟", "历史古迹"],
    description: "不到长城非好汉，八达岭长城是明长城中保存最好的一段，也是最具代表性的一段。它是万里长城的精华所在，以其宏伟的建筑和壮丽的自然风光闻名于世。登上长城，您可以俯瞰群山起伏，感受历史的沧桑与伟大。",
    bestSeason: "春秋",
    duration: "3-4小时",
    address: "北京市延庆区八达岭特区",
    coordinates: { "lat": 40.367, "lng": 116.017 }
  },
  {
    id: "a102",
    name: "西湖",
    city: "杭州",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%2C%20scenic%20view%20with%20pagoda%2C%20warm%20sunset&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20spring%20cherry%20blossoms%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9"
    ],
    rating: 4.85,
    reviewCount: 0,
    priceStart: 150,
    tags: ["自然景观", "文化遗产", "湖泊"],
    description: "西湖是中国古典园林代表作，有\"人间天堂\"的美誉。它以其秀丽的湖光山色和众多的人文景观而闻名于世，是中国首批国家重点风景名胜区和中国十大风景名胜之一。",
    bestSeason: "春季",
    duration: "4-6小时",
    address: "浙江省杭州市西湖区",
    coordinates: { "lat": 30.242, "lng": 120.148 }
  },
  {
    id: "a103",
    name: "故宫",
    city: "北京",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%2C%20ancient%20palace%20complex%2C%20warm%20lighting&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20imperial%20palace%2C%20traditional%20Chinese%20architecture%2C%20warm%20colors&image_size=landscape_16_9"
    ],
    rating: 4.9,
    reviewCount: 0,
    priceStart: 399,
    tags: ["世界遗产", "历史建筑", "文化古迹"],
    description: "故宫是中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。它是中国古代宫廷建筑之精华，被誉为世界五大宫之一。",
    bestSeason: "四季皆宜",
    duration: "5-6小时",
    address: "北京市东城区景山前街4号",
    coordinates: { "lat": 39.916, "lng": 116.397 }
  },
  {
    id: "a104",
    name: "九寨沟",
    city: "四川",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley%2C%20colorful%20lakes%2C%20waterfalls%2C%20warm%20autumn%20colors&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20waterfall%2C%20clear%20blue%20water%2C%20mountain%20landscape&image_size=landscape_16_9"
    ],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 599,
    tags: ["自然景观", "国家公园", "湖泊"],
    description: "九寨沟以翠海、叠瀑、彩林、雪峰、藏情、蓝冰\"六绝\"著称于世。它是中国第一个以保护自然风景为主要目的的自然保护区，也是世界自然遗产。",
    bestSeason: "秋季",
    duration: "2-3天",
    address: "四川省阿坝藏族羌族自治州九寨沟县",
    coordinates: { "lat": 33.260, "lng": 103.926 }
  },
  {
    id: "a105",
    name: "黄山",
    city: "安徽",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20sunrise%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_16_9"
    ],
    rating: 4.8,
    reviewCount: 0,
    priceStart: 499,
    tags: ["山地", "自然景观", "国家公园"],
    description: "黄山以奇松、怪石、云海、温泉\"四绝\"闻名于世。它是世界文化与自然双重遗产，国家5A级旅游景区。登上黄山，可以欣赏到壮丽的云海和日出景观。",
    bestSeason: "春秋",
    duration: "2-3天",
    address: "安徽省黄山市黄山区汤口镇",
    coordinates: { "lat": 30.133, "lng": 118.176 }
  },
  {
    id: "a106",
    name: "三亚湾",
    city: "海南",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Bay%20beach%2C%20tropical%20paradise%2C%20warm%20sunshine%2C%20clear%20blue%20water&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20tropical%20beach%2C%20palm%20trees%2C%20white%20sand%2C%20sunset&image_size=landscape_16_9"
    ],
    rating: 4.7,
    reviewCount: 0,
    priceStart: 699,
    tags: ["海岛", "海滩", "度假"],
    description: "三亚湾是三亚市区的主要海湾之一，全长约22公里，椰梦长廊是其著名景观。这里有美丽的海滩、清澈的海水和丰富的水上活动，是理想的度假胜地。",
    bestSeason: "冬季",
    duration: "3-5天",
    address: "海南省三亚市三亚湾路",
    coordinates: { "lat": 18.232, "lng": 109.500 }
  },
  {
    id: "a107",
    name: "秦始皇兵马俑",
    city: "陕西",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20Xian%2C%20ancient%20soldier%20statues%2C%20warm%20lighting&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Warriors%2C%20detailed%20sculptures%2C%20historical%20site&image_size=landscape_16_9"
    ],
    rating: 4.85,
    reviewCount: 0,
    priceStart: 350,
    tags: ["世界遗产", "历史古迹", "博物馆"],
    description: "秦始皇兵马俑是中国古代大型雕塑群，被誉为\"世界第八大奇迹\"。它是秦始皇陵的一部分，展示了秦朝军队的强大阵容和精湛的工艺。",
    bestSeason: "四季皆宜",
    duration: "2-3小时",
    address: "陕西省西安市临潼区秦始皇陵东侧",
    coordinates: { "lat": 34.385, "lng": 109.278 }
  },
  {
    id: "a108",
    name: "颐和园",
    city: "北京",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%2C%20traditional%20Chinese%20garden%2C%20lake%2C%20warm%20colors&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Kunming%20Lake%2C%20pavilions%2C%20bridges%2C%20scenic%20view&image_size=landscape_16_9"
    ],
    rating: 4.75,
    reviewCount: 0,
    priceStart: 250,
    tags: ["世界遗产", "园林", "历史建筑"],
    description: "颐和园是中国现存规模最大、保存最完整的皇家园林，也是世界文化遗产。它以昆明湖、万寿山为基址，以杭州西湖为蓝本，汲取江南园林的设计手法而建成。",
    bestSeason: "春季",
    duration: "3-4小时",
    address: "北京市海淀区新建宫门路19号",
    coordinates: { "lat": 39.999, "lng": 116.275 }
  },
  {
    id: "a109",
    name: "桂林山水",
    city: "广西",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20landscape%2C%20karst%20mountains%2C%20Li%20River%2C%20warm%20colors&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Guilin%20karst%20mountains%2C%20river%2C%20bamboo%20rafts%2C%20scenic%20view&image_size=landscape_16_9"
    ],
    rating: 4.8,
    reviewCount: 0,
    priceStart: 450,
    tags: ["自然景观", "山水", "喀斯特地貌"],
    description: "桂林山水以\"山青、水秀、洞奇、石美\"四大特点著称于世。这里的喀斯特地貌形成了独特的山水景观，是中国著名的旅游胜地。",
    bestSeason: "春季",
    duration: "2-3天",
    address: "广西壮族自治区桂林市",
    coordinates: { "lat": 25.274, "lng": 110.292 }
  },
  {
    id: "a110",
    name: "上海迪士尼乐园",
    city: "上海",
    images: [
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20castle%2C%20theme%20park%2C%20colorful%20buildings%2C%20warm%20colors&image_size=landscape_16_9",
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disney%20parade%2C%20characters%2C%20festive%20atmosphere&image_size=landscape_16_9"
    ],
    rating: 4.7,
    reviewCount: 0,
    priceStart: 799,
    tags: ["主题乐园", "亲子", "娱乐"],
    description: "上海迪士尼乐园是中国内地首座迪士尼主题乐园，拥有七大主题园区，包括米奇大街、奇想花园、探险岛、宝藏湾、明日世界、梦幻世界和迪士尼·皮克斯玩具总动员。",
    bestSeason: "春秋",
    duration: "1天",
    address: "上海市浦东新区川沙新镇黄赵路310号",
    coordinates: { "lat": 31.143, "lng": 121.657 }
  }
];

// 热门目的地
export const hotDestinations = mockDestinations.slice(0, 6);

// 评价数据
export const mockReviews = [
  {
    id: 5001,
    userId: 1001,
    username: "旅行者小王",
    avatar: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%2C%20friendly%20face%2C%20warm%20colors&image_size=square",
    rating: 5,
    content: "非常震撼，值得一去",
    images: [],
    createdAt: "2025-04-05T14:30:00Z"
  },
  {
    id: 5002,
    userId: 1002,
    username: "旅游爱好者",
    avatar: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%2C%20smiling%20face%2C%20warm%20colors&image_size=square",
    rating: 4,
    content: "风景不错，人有点多",
    images: [],
    createdAt: "2025-04-03T10:15:00Z"
  }
];

// 订单模拟数据
export const mockOrders = [
  {
    orderId: "TO202504070001",
    productName: "冰岛极光7日深度游",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iceland%20aurora%20northern%20lights%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    dateStart: "2025-06-01",
    dateEnd: "2025-06-07",
    adults: 2,
    children: 1,
    totalPrice: 12399,
    status: "pending",
    canCancel: true,
    canPay: true,
    canReview: false,
    createdAt: "2025-04-01T10:00:00Z"
  },
  {
    orderId: "TO202504070002",
    productName: "日本东京大阪6日游",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tokyo%20Japan%20city%20skyline%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    dateStart: "2025-05-15",
    dateEnd: "2025-05-20",
    adults: 2,
    children: 0,
    totalPrice: 8999,
    status: "ongoing",
    canCancel: false,
    canPay: false,
    canReview: false,
    createdAt: "2025-04-02T14:30:00Z"
  },
  {
    orderId: "TO202504070003",
    productName: "泰国普吉岛5日游",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Phuket%20Thailand%20beach%20tropical%20paradise%2C%20warm%20colors&image_size=landscape_16_9",
    dateStart: "2025-04-01",
    dateEnd: "2025-04-05",
    adults: 2,
    children: 1,
    totalPrice: 5699,
    status: "completed",
    canCancel: false,
    canPay: false,
    canReview: true,
    createdAt: "2025-03-15T09:00:00Z"
  },
  {
    orderId: "TO202504070004",
    productName: "北京长城故宫2日游",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    dateStart: "2025-03-15",
    dateEnd: "2025-03-16",
    adults: 2,
    children: 0,
    totalPrice: 1299,
    status: "refund",
    canCancel: false,
    canPay: false,
    canReview: false,
    createdAt: "2025-03-10T16:00:00Z"
  }
];

// 用户模拟数据
export const mockUser = {
  id: 1001,
  username: "traveler",
  email: "user@example.com",
  phone: "138****1234",
  avatarUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20portrait%2C%20friendly%20face%2C%20warm%20colors&image_size=square",
  createdAt: "2025-01-01T00:00:00Z"
};
