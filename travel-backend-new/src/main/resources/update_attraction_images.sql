-- 更新指定景点的封面图片
USE travel_db;

-- 1. 黄山风景区
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Yellow%20Mountain%20peaks%20with%20sea%20of%20clouds%20sunrise%20pine%20trees%20dramatic%20landscape%20China&image_size=landscape_4_3'
WHERE slug = 'huangshan' OR name LIKE '%黄山%';

-- 2. 西湖
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20with%20Leifeng%20Pagoda%20willow%20trees%20bridge%20peaceful%20water%20traditional%20Chinese%20landscape&image_size=landscape_4_3'
WHERE slug = 'xihu-hangzhou' OR name LIKE '%西湖%';

-- 3. 上海迪士尼乐园
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20castle%20fireworks%20magical%20theme%20park%20night%20view%20colorful&image_size=landscape_4_3'
WHERE name LIKE '%迪士尼%' OR name LIKE '%Disney%';

-- 4. 秦始皇兵马俑
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20Qin%20Shi%20Huang%20Mausoleum%20ancient%20warriors%20statues%20Xian%20China%20historical&image_size=landscape_4_3'
WHERE name LIKE '%兵马俑%' OR name LIKE '%Terracotta%';

-- 5. 三亚亚龙湾
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yalong%20Bay%20Sanya%20tropical%20beach%20palm%20trees%20turquoise%20water%20white%20sand%20sunset&image_size=landscape_4_3'
WHERE name LIKE '%亚龙湾%' OR name LIKE '%三亚%' OR slug LIKE '%sanya%';

-- 6. 成都大熊猫繁育研究基地
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20Giant%20Panda%20Breeding%20Research%20Base%20cute%20pandas%20bamboo%20forest%20natural%20habitat&image_size=landscape_4_3'
WHERE name LIKE '%熊猫%' OR name LIKE '%Panda%';

-- 7. 苏州园林
UPDATE products 
SET cover_image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20Classical%20Gardens%20traditional%20Chinese%20garden%20pavilion%20pond%20rockery%20elegant%20architecture&image_size=landscape_4_3'
WHERE name LIKE '%苏州%' OR name LIKE '%园林%' OR name LIKE '%Suzhou%';

-- 查看更新结果
SELECT id, name, slug, cover_image 
FROM products 
WHERE type = 'attraction' 
AND (name LIKE '%黄山%' OR name LIKE '%西湖%' OR name LIKE '%迪士尼%' OR name LIKE '%兵马俑%' OR name LIKE '%亚龙湾%' OR name LIKE '%熊猫%' OR name LIKE '%苏州%' OR name LIKE '%园林%')
ORDER BY id;
