package com.travel.service.impl;

import com.travel.entity.AttractionDetail;
import com.travel.entity.HotelDetail;
import com.travel.entity.Product;
import com.travel.entity.RestaurantDetail;
import com.travel.mapper.AttractionDetailMapper;
import com.travel.mapper.HotelDetailMapper;
import com.travel.mapper.ProductMapper;
import com.travel.mapper.RestaurantDetailMapper;
import com.travel.service.ProductService;
import com.travel.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private AttractionDetailMapper attractionDetailMapper;

    @Autowired
    private HotelDetailMapper hotelDetailMapper;

    @Autowired
    private RestaurantDetailMapper restaurantDetailMapper;

    @Autowired
    private ReviewService reviewService;

    @Override
    public Map<String, Object> getProducts(String type, int page, int limit) {
        int offset = (page - 1) * limit;
        List<Product> products = productMapper.getProducts(type, offset, limit);
        int total = productMapper.getProductCount(type);

        Map<String, Object> result = new HashMap<>();
        result.put("total", total);
        result.put("list", products);
        return result;
    }

    @Override
    public Map<String, Object> getProductBySlug(String slug) {
        Product product = productMapper.getProductBySlug(slug);
        if (product == null) {
            return null;
        }
        
        // 检查产品是否已下架
        if (product.getStatus() != null && product.getStatus() != 1) {
            throw new RuntimeException("产品已下架");
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", product.getId());
        result.put("type", product.getType());
        result.put("name", product.getName());
        result.put("slug", product.getSlug());
        result.put("cover_image", product.getCoverImage());
        result.put("city", product.getCity());
        result.put("rating", product.getRating());
        result.put("review_count", product.getReviewCount());
        result.put("price_start", product.getPriceStart());
        result.put("tags", product.getTags());

        // 根据产品类型获取详情
        if ("attraction".equals(product.getType())) {
            AttractionDetail detail = attractionDetailMapper.getAttractionDetailByProductId(product.getId());
            if (detail != null) {
                result.put("description", detail.getDescription());
                result.put("best_season", detail.getBestSeason());
                result.put("opening_hours", detail.getOpeningHours());
                result.put("address", detail.getAddress());
                result.put("duration", detail.getDuration());
                result.put("images", detail.getImages());
            }
        } else if ("hotel".equals(product.getType())) {
            HotelDetail detail = hotelDetailMapper.getHotelDetailByProductId(product.getId());
            if (detail != null) {
                result.put("description", detail.getDescription());
                result.put("star_level", detail.getStarLevel());
                result.put("facilities", detail.getFacilities());
                result.put("check_in_time", detail.getCheckInTime());
                result.put("check_out_time", detail.getCheckOutTime());
                result.put("images", detail.getImages());
                result.put("room_types", detail.getRoomTypes());
            }
        } else if ("restaurant".equals(product.getType())) {
            RestaurantDetail detail = restaurantDetailMapper.getRestaurantDetailByProductId(product.getId());
            if (detail != null) {
                result.put("description", detail.getDescription());
                result.put("cuisine_type", detail.getCuisineType());
                result.put("average_price", detail.getAveragePrice());
                result.put("opening_hours", detail.getOpeningHours());
                result.put("images", detail.getImages());
            }
        }

        return result;
    }

    @Override
    public Map<String, Object> getAttractionBySlug(String slug) {
        Product product = productMapper.getProductBySlug(slug);
        if (product == null || !"attraction".equals(product.getType())) {
            // 如果数据库中没有该景点，根据slug返回模拟数据
            return getMockAttractionData(slug);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", product.getId());
        result.put("slug", product.getSlug());
        result.put("name", product.getName());
        result.put("city", product.getCity());
        result.put("cover_image", product.getCoverImage());
        result.put("rating", product.getRating());
        result.put("review_count", product.getReviewCount());
        result.put("price_start", product.getPriceStart());
        result.put("tags", product.getTags());

        // 根据不同的slug返回不同的景点数据
        if ("xihu-hangzhou".equals(slug)) {
            result.put("description", "西湖，位于杭州市西面，是中国首批国家重点风景名胜区。西湖三面环山，面积约6.39平方千米，东西宽约2.8千米，南北长约3.2千米，绕湖一周近15千米。西湖被孤山、白堤、苏堤、杨公堤分隔，按面积大小分为外西湖、西里湖、北里湖、小南湖及岳湖等五片水面。苏堤、白堤越过湖面，小瀛洲、湖心亭、阮公墩三个人工小岛鼎立于外西湖湖心，夕照山的雷峰塔与宝石山的保俶塔隔湖相映，由此形成了'一山、二塔、三岛、三堤、五湖'的基本格局。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "全天开放（部分景点有开放时间限制）");
            result.put("address", "浙江省杭州市西湖区");
            result.put("duration", "3-5小时");
            result.put("ticket_price", "免费开放（部分景点收费：雷峰塔40元、三潭印月55元、岳王庙25元）");
            result.put("contact_phone", "0571-87179617");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20scenic%20view%20with%20pagoda%2C%20bridge%20and%20willow%20trees&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20sunset%20view&image_size=landscape_16_9"});
            result.put("latitude", 30.2429);
            result.put("longitude", 120.1487);
            result.put("traffic_guide", "1. 地铁：乘坐地铁1号线到龙翔桥站，从C出口步行约5分钟到达西湖；\n2. 公交：乘坐K4、Y1、Y2、Y9、J1、J5、K7、K27、K31、K51、K52、K55、K56、K81、K87、K92、K195、K202、K206、K251、K282、K287、K291、K292、K293、K315、K327、K352、K502、K504、K527、K532、K538、K555、K598、K599、K602、K607、K617、K618、K620、K621、K622、K623、K624、K625、K626、K627、K628、K629、K630、K631、K632、K633、K634、K635、K636、K637、K638、K639、K640、K641、K642、K643、K644、K645、K646、K647、K648、K649、K650、K651、K652、K653、K654、K655、K656、K657、K658、K659、K660、K661、K662、K663、K664、K665、K666、K667、K668、K669、K670、K671、K672、K673、K674、K675、K676、K677、K678、K679、K680、K681、K682、K683、K684、K685、K686、K687、K688、K689、K690、K691、K692、K693、K694、K695、K696、K697、K698、K699、K700、K701、K702、K703、K704、K705、K706、K707、K708、K709、K710、K711、K712、K713、K714、K715、K716、K717、K718、K719、K720、K721、K722、K723、K724、K725、K726、K727、K728、K729、K730、K731、K732、K733、K734、K735、K736、K737、K738、K739、K740、K741、K742、K743、K744、K745、K746、K747、K748、K749、K750、K751、K752、K753、K754、K755、K756、K757、K758、K759、K760、K761、K762、K763、K764、K765、K766、K767、K768、K769、K770、K771、K772、K773、K774、K775、K776、K777、K778、K779、K780、K781、K782、K783、K784、K785、K786、K787、K788、K789、K790、K791、K792、K793、K794、K795、K796、K797、K798、K799、K800、K801、K802、K803、K804、K805、K806、K807、K808、K809、K810、K811、K812、K813、K814、K815、K816、K817、K818、K819、K820、K821、K822、K823、K824、K825、K826、K827、K828、K829、K830、K831、K832、K833、K834、K835、K836、K837、K838、K839、K840、K841、K842、K843、K844、K845、K846、K847、K848、K849、K850、K851、K852、K853、K854、K855、K856、K857、K858、K859、K860、K861、K862、K863、K864、K865、K866、K867、K868、K869、K870、K871、K872、K873、K874、K875、K876、K877、K878、K879、K880、K881、K882、K883、K884、K885、K886、K887、K888、K889、K890、K891、K892、K893、K894、K895、K896、K897、K898、K899、K900路公交车到西湖周边各站；\n3. 出租车/网约车：直接导航至西湖景区各入口；\n4. 自行车/电动车：景区周边有大量共享单车和电动车，适合环湖骑行；\n5. 水上巴士：可乘坐水上巴士游览西湖。");
            result.put("notice", "1. 开放时间：西湖景区全天开放，部分景点有开放时间限制（如雷峰塔8:00-20:30）；\n2. 门票：西湖免费开放，部分景点单独收费（雷峰塔40元、三潭印月55元含游船、岳王庙25元、灵隐寺30元）；\n3. 游船：手划船150元/小时，电动游船55元/人；\n4. 最佳游览时间：春季赏花（3-4月）、夏季赏荷（6-8月）、秋季赏桂（9-10月）、冬季赏雪（12-2月）；\n5. 建议游览路线：断桥残雪→白堤→平湖秋月→孤山→曲院风荷→苏堤春晓→花港观鱼→雷峰夕照→南屏晚钟→柳浪闻莺；\n6. 注意事项：景区内禁止吸烟、乱扔垃圾，保护环境人人有责。");
            result.put("accessibility", "1. 西湖景区大部分区域平坦，适合轮椅通行；\n2. 景区入口处可租赁轮椅；\n3. 游船设有无障碍通道，方便轮椅上下；\n4. 景区内设有无障碍卫生间；\n5. 部分景点如雷峰塔设有电梯，方便行动不便游客。");
            result.put("pet_policy", "1. 西湖景区允许携带宠物进入，但需牵绳；\n2. 宠物禁止进入室内景点和游船；\n3. 请自觉清理宠物粪便，保持景区卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("forbidden-city".equals(slug) || "gugong-beijing".equals(slug)) {
            result.put("description", "故宫博物院，旧称为紫禁城，是中国明清两代的皇家宫殿，是世界上现存规模最大、保存最为完整的木质结构古建筑之一。");
            result.put("best_season", "春季、秋季");
            result.put("opening_hours", "周二至周日 8:30-17:00，周一闭馆");
            result.put("address", "北京市东城区景山前街4号");
            result.put("duration", "3-4小时");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20palace%20complex%20with%20traditional%20Chinese%20architecture&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20太和殿%20throne%20room%20interior&image_size=landscape_16_9"});
            result.put("latitude", 39.9163);
            result.put("longitude", 116.3972);
            result.put("traffic_guide", "1. 地铁：乘坐地铁1号线到天安门东站，从C出口步行约10分钟到达；\n2. 公交：乘坐1、2、52、59、82、99、120、126路公交车到天安门东站或天安门西站；\n3. 出租车：直接前往故宫博物院南门（午门）或北门（神武门）。");
            result.put("notice", "1. 开放时间：周二至周日 8:30-17:00，周一闭馆（法定节假日除外）；\n2. 门票：旺季（4月1日-10月31日）60元，淡季（11月1日-次年3月31日）40元；\n3. 参观须知：禁止携带易燃易爆物品、管制刀具等危险物品；禁止携带大型行李、宠物；禁止在展厅内吸烟、饮食；\n4. 建议提前网上预约门票，避免现场排队。");
            result.put("accessibility", "1. 故宫博物院设有无障碍通道，方便轮椅通行；\n2. 提供轮椅租赁服务，需要押金；\n3. 主要宫殿和展厅都有无障碍设施；\n4. 设有无障碍卫生间。");
            result.put("pet_policy", "1. 禁止携带宠物进入故宫博物院；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。");
        } else if ("huangshan".equals(slug)) {
            result.put("description", "黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪'五绝'著称于世。黄山原名黟山，因峰岩青黑，遥望苍黛而名。传说轩辕黄帝曾在此炼丹，故改名为黄山。黄山风景区面积160.6平方千米，有72峰，主峰莲花峰海拔1864米，与光明顶、天都峰并称三大黄山主峰。黄山是世界文化与自然双重遗产，世界地质公园，国家AAAAA级旅游景区。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "平日：6:30-16:30；旺季：6:00-17:00；淡季：7:00-16:00");
            result.put("address", "安徽省黄山市黄山区汤口镇");
            result.put("duration", "2-3天");
            result.put("ticket_price", "旺季（3月-11月）：190元/人；淡季（12月-2月）：150元/人");
            result.put("contact_phone", "0559-5580302");
            result.put("images", new String[]{
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_16_9", 
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20view%20with%20sea%20of%20clouds&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Yuping%20Pavilion%20with%20Guest-Greeting%20Pine&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Flying%20Stone%20rock%20formation&image_size=landscape_16_9"
            });
            result.put("latitude", 30.1333);
            result.put("longitude", 118.1750);
            result.put("traffic_guide", "1. 飞机：抵达黄山屯溪国际机场，距市区约5公里，可乘坐机场大巴或出租车前往市区。\n2. 高铁：抵达黄山北站，可乘坐旅游专线巴士直达黄山风景区（约50分钟）。\n3. 汽车：黄山汽车站有直达风景区的班车，约1小时车程。\n4. 自驾：导航至黄山风景区汤口镇，景区内禁止私家车进入，需换乘景区环保车。\n5. 景区内交通：云谷寺索道、玉屏索道、太平索道可直达山顶各主要景区。");
            result.put("notice", "1. 开放时间：平日6:30-16:30，旺季6:00-17:00，淡季7:00-16:00。\n2. 门票：旺季（3月-11月）190元/人，淡季（12月-2月）150元/人；索道单程80-90元/人。\n3. 预约：建议提前在官方平台预约门票，旺季需提前3-7天。\n4. 住宿：山顶酒店需提前预订，价格较高但可看日出日落。\n5. 装备：建议穿登山鞋，带雨衣、手电筒、保暖衣物。\n6. 安全：雨天路滑注意安全，不要攀爬未开放区域。\n7. 环保：请勿乱扔垃圾，保护自然环境。");
            result.put("accessibility", "1. 景区设有无障碍通道，但山路较多，轮椅通行有一定困难。\n2. 索道可直达山顶，适合行动不便的游客。\n3. 山顶部分观景台设有无障碍设施。\n4. 景区入口处可租赁轮椅。\n5. 建议老年人和行动不便游客选择索道上下山。");
            result.put("pet_policy", "1. 禁止携带宠物进入黄山风景区。\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("great-wall".equals(slug)) {
            result.put("description", "长城是中国古代的伟大防御工程，是世界上最伟大的建筑之一，也是世界文化遗产。长城始建于春秋战国时期，历经秦、汉、明等朝代的修建，全长超过2万公里。八达岭长城是明长城中保存最好的一段，也是最具代表性的一段，海拔高度达1015米，是万里长城的精华，在明长城中，独具代表性。这段长城地势险峻，城关坚固，被称为'天下九塞'之一，是万里长城的精华，在明长城中，独具代表性。");
            result.put("best_season", "春季（4-5月）、秋季（9-10月）");
            result.put("opening_hours", "旺季（4月-10月）：6:30-19:00；淡季（11月-3月）：7:30-18:00");
            result.put("address", "北京市延庆区八达岭镇");
            result.put("duration", "3-4小时");
            result.put("ticket_price", "旺季（4月-10月）：40元/人；淡季（11月-3月）：35元/人；缆车/滑车单程80元，往返140元");
            result.put("contact_phone", "010-69121226");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20winding%20through%20mountains&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20at%20sunset&image_size=landscape_16_9"});
            result.put("latitude", 40.4319);
            result.put("longitude", 116.5704);
            result.put("traffic_guide", "1. 公交：从德胜门乘坐877路直达八达岭长城（约80分钟）；或乘坐919路到八达岭森林公园站；\n2. 火车：从北京北站或清河站乘坐S2线到八达岭站（约80分钟）；\n3. 自驾：京藏高速（G6）八达岭出口，景区有停车场（停车费15元/次）；\n4. 旅游专线：前门、天安门等地有旅游巴士直达；\n5. 缆车/滑车：景区内设有缆车和滑车，可直达北八楼。");
            result.put("notice", "1. 开放时间：旺季6:30-19:00，淡季7:30-18:00；\n2. 门票：旺季40元，淡季35元；建议提前在官网或微信预约购票；\n3. 缆车/滑车：单程80元，往返140元，建议体力不足者乘坐；\n4. 着装建议：穿运动鞋或登山鞋，带防晒用品和充足的水；\n5. 最佳游览路线：从北一楼爬到北八楼（好汉坡），再原路返回或乘缆车下山；\n6. 注意事项：景区内禁止吸烟、乱扔垃圾；不要攀爬未开放区域；注意安全，量力而行。");
            result.put("accessibility", "1. 景区入口处设有无障碍通道；\n2. 缆车可直达北四楼，适合行动不便游客；\n3. 景区入口处可租赁轮椅；\n4. 设有无障碍卫生间；\n5. 建议老年人和行动不便游客选择缆车上下山。");
            result.put("pet_policy", "1. 禁止携带宠物进入长城景区；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入；\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("the-bund".equals(slug)) {
            result.put("description", "外滩是上海的标志性景点之一，位于黄浦江畔，拥有众多历史建筑和现代化的摩天大楼。外滩全长1.5公里，南起延安东路，北至苏州河上的外白渡桥，东临黄浦江，西面是由哥特式、罗马式、巴洛克式、中西合璧式等52幢风格迥异的古典复兴大楼所组成的旧上海时期金融中心、外贸机构的集中带，被誉为'万国建筑博览群'。");
            result.put("best_season", "全年（夜景最佳）");
            result.put("opening_hours", "全天开放");
            result.put("address", "上海市黄浦区中山东一路");
            result.put("duration", "1-2小时");
            result.put("ticket_price", "免费开放");
            result.put("contact_phone", "021-63261230");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20skyline%20at%20night&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20historical%20buildings&image_size=landscape_16_9"});
            result.put("latitude", 31.2304);
            result.put("longitude", 121.4737);
            result.put("traffic_guide", "1. 地铁：乘坐地铁2号线或10号线到南京东路站，步行约10分钟到达外滩；\n2. 公交：乘坐20、37、33、55、65、123、135、145、251、576、868、910、921、928、934路公交车到外滩站；\n3. 出租车/网约车：直接导航至外滩观景平台；\n4. 轮渡：从浦东乘坐轮渡到外滩，可欣赏黄浦江两岸风光；\n5. 步行：从南京路步行街步行约15分钟可达。");
            result.put("notice", "1. 开放时间：全天开放，建议傍晚前往欣赏夜景；\n2. 门票：免费开放；\n3. 最佳观景时间：傍晚至夜间，可同时欣赏日落和夜景；\n4. 最佳拍照点：外白渡桥、陈毅广场、十六铺码头；\n5. 周边景点：南京路步行街、豫园、城隍庙、上海中心大厦；\n6. 注意事项：人流量大，注意保管好随身物品；禁止攀爬栏杆；注意交通安全。");
            result.put("accessibility", "1. 外滩观景平台平坦，适合轮椅通行；\n2. 设有无障碍坡道和电梯；\n3. 设有无障碍卫生间；\n4. 观景平台宽敞，适合行动不便游客；\n5. 建议避开人流高峰时段。");
            result.put("pet_policy", "1. 外滩允许携带宠物进入，但需牵绳；\n2. 请自觉清理宠物粪便，保持环境整洁；\n3. 人流量大时建议避免携带宠物；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("summer-palace".equals(slug)) {
            result.put("description", "颐和园是中国现存规模最大、保存最完整的皇家园林，是世界文化遗产。颐和园始建于清乾隆十五年（1750年），历时15年建成，是清代皇家园林的代表作。颐和园以昆明湖、万寿山为基址，以杭州西湖为蓝本，汲取江南园林的设计手法而建成的一座大型山水园林，也是保存最完整的一座皇家行宫御苑，被誉为'皇家园林博物馆'。");
            result.put("best_season", "春季（4-5月）、秋季（9-10月）");
            result.put("opening_hours", "旺季（4月-10月）：6:00-20:00；淡季（11月-3月）：6:30-19:00");
            result.put("address", "北京市海淀区新建宫门路19号");
            result.put("duration", "3-4小时");
            result.put("ticket_price", "旺季（4月-10月）：30元/人；淡季（11月-3月）：20元/人；联票（含园中园）旺季60元，淡季50元");
            result.put("contact_phone", "010-62881144");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20with%20lake%20and%20pavilions&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20long%20corridor&image_size=landscape_16_9"});
            result.put("latitude", 39.9994);
            result.put("longitude", 116.2755);
            result.put("traffic_guide", "1. 地铁：乘坐地铁4号线到北宫门站，从D出口步行约5分钟到达北宫门；或乘坐地铁4号线到西苑站，从C2出口步行约10分钟到达东宫门；\n2. 公交：乘坐303、330、331、332、346、375、384、393、563、584、594、601、608、626、686、696、697、718、特10、特5、运通106路公交车到颐和园站；\n3. 出租车/网约车：直接导航至颐和园各宫门；\n4. 自驾：景区周边有停车场，但车位紧张，建议公共交通出行。");
            result.put("notice", "1. 开放时间：旺季6:00-20:00，淡季6:30-19:00；\n2. 门票：旺季30元，淡季20元；联票（含园中园）旺季60元，淡季50元；\n3. 园中园：德和园5元、佛香阁10元、文昌院20元、苏州街澹宁堂10元；\n4. 建议游览路线：东宫门→仁寿殿→德和园→玉澜堂→宜芸馆→乐寿堂→长廊→排云殿→佛香阁→石舫→苏州街→北宫门；\n5. 注意事项：景区面积大，建议穿舒适的鞋子；夏季注意防晒；禁止吸烟、乱扔垃圾。");
            result.put("accessibility", "1. 颐和园设有无障碍通道，但部分区域有台阶；\n2. 景区入口处可租赁轮椅；\n3. 设有无障碍卫生间；\n4. 游船设有无障碍通道；\n5. 建议老年人和行动不便游客选择平坦路线游览。");
            result.put("pet_policy", "1. 禁止携带宠物进入颐和园；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入；\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("sanya".equals(slug)) {
            result.put("description", "亚龙湾位于三亚市东南方向，是一个半月形的海湾，全长约7.5公里，是三亚最著名的海滩之一。亚龙湾沙滩绵延7公里且平缓宽阔，浅海区宽达50-60米，沙粒洁白细软，海水清澈澄莹，能见度7-9米，年平均气温25.5°C，海水温度22-25.1°C，终年可游泳，被誉为'天下第一湾'。");
            result.put("best_season", "全年（11月-次年4月最佳）");
            result.put("opening_hours", "全天开放");
            result.put("address", "海南省三亚市吉阳区亚龙湾国家旅游度假区");
            result.put("duration", "1-2天");
            result.put("ticket_price", "亚龙湾海滩免费开放；亚龙湾热带天堂森林公园158元/人；蝴蝶谷26元/人");
            result.put("contact_phone", "0898-88568899");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20tropical%20resort%20with%20palm%20trees%2C%20beach%2C%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3"});
            result.put("latitude", 18.2013);
            result.put("longitude", 109.6387);
            result.put("traffic_guide", "1. 飞机：抵达三亚凤凰国际机场，距亚龙湾约30公里，可乘坐机场大巴或出租车前往（约40分钟）；\n2. 高铁：抵达三亚站，可乘坐公交或出租车前往亚龙湾（约30分钟）；\n3. 公交：乘坐15路、24路、25路、27路公交车到亚龙湾站；\n4. 出租车/网约车：从三亚市区到亚龙湾约30分钟车程；\n5. 自驾：沿海南环岛高速行驶，从亚龙湾出口下高速。");
            result.put("notice", "1. 开放时间：亚龙湾海滩全天开放；\n2. 门票：亚龙湾海滩免费开放，部分酒店沙滩需消费进入；\n3. 最佳季节：11月至次年4月，气候宜人，避开了台风季节；\n4. 防晒：三亚紫外线强烈，务必做好防晒措施，带防晒霜、太阳镜、遮阳帽；\n5. 水上活动：潜水、摩托艇、香蕉船等水上项目需额外付费，注意安全；\n6. 注意事项：游泳时注意安全，不要到深水区；保护海洋环境，不要踩踏珊瑚。");
            result.put("accessibility", "1. 亚龙湾海滩平坦，适合轮椅通行；\n2. 大部分酒店设有无障碍设施；\n3. 海滩入口处设有无障碍通道；\n4. 设有无障碍卫生间；\n5. 建议行动不便游客选择设施完善的酒店入住。");
            result.put("pet_policy", "1. 亚龙湾海滩允许携带宠物进入，但需牵绳；\n2. 部分酒店禁止携带宠物，请提前咨询；\n3. 请自觉清理宠物粪便，保持海滩卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("lijiang".equals(slug)) {
            result.put("description", "丽江古城，又名大研镇，坐落于云南省丽江市，是一座有着800多年历史的古城，也是中国为数不多的保存相当完好的少数民族古镇之一。丽江古城始建于宋末元初（公元13世纪后期），面积为3.8平方公里，古城内的街道依山傍水修建，以红色角砾岩铺就，有着多彩的地方民族习俗和娱乐活动，纳西古乐、东巴仪式、占卜文化、古镇酒吧以及纳西族火把节等，别具一格。丽江古城是中国以整座古城申报世界文化遗产获得成功的两座古城之一。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "全天开放");
            result.put("address", "云南省丽江市古城区");
            result.put("duration", "1-2天");
            result.put("ticket_price", "古城维护费50元/人（有效期7天）；部分景点单独收费：木府40元、狮子山万古楼50元、黑龙潭免费");
            result.put("contact_phone", "0888-5111168");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Lijiang%20ancient%20town%20with%20traditional%20Chinese%20architecture%2C%20stone%20path%2C%20small%20bridge%20over%20stream%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3"});
            result.put("latitude", 26.8671);
            result.put("longitude", 100.2274);
            result.put("traffic_guide", "1. 飞机：抵达丽江三义国际机场，距古城约28公里，可乘坐机场大巴或出租车前往（约40分钟）；\n2. 火车：抵达丽江站，可乘坐公交13路、16路或出租车前往古城（约20分钟）；\n3. 公交：乘坐2路、3路、4路、5路、6路、7路、8路、11路、13路、14路、15路、16路公交车到古城口站；\n4. 出租车/网约车：直接导航至丽江古城各入口；\n5. 步行：古城内禁止机动车通行，建议步行游览。");
            result.put("notice", "1. 开放时间：丽江古城全天开放；\n2. 古城维护费：50元/人，有效期7天，建议保留票据；\n3. 最佳季节：春季赏花，秋季气候宜人，冬季可看玉龙雪山；\n4. 高原反应：丽江海拔约2400米，部分游客可能有轻微高原反应，建议多休息、少运动；\n5. 防晒：高原紫外线强烈，务必做好防晒措施；\n6. 注意事项：古城内石板路较多，建议穿舒适的鞋子；尊重当地民族习俗；夜间酒吧街较吵闹，如需安静住宿建议选择古城外围。");
            result.put("accessibility", "1. 丽江古城大部分区域为石板路，轮椅通行有一定困难；\n2. 古城入口处可租赁轮椅；\n3. 主要街道较为平坦，适合轮椅通行；\n4. 设有无障碍卫生间；\n5. 建议行动不便游客选择古城外围酒店入住，交通更便利。");
            result.put("pet_policy", "1. 丽江古城允许携带宠物进入，但需牵绳；\n2. 部分客栈禁止携带宠物，请提前咨询；\n3. 请自觉清理宠物粪便，保持古城卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("product-1775572079-946-85".equals(slug) || "iguazu-falls".equals(slug)) {
            result.put("description", "伊瓜苏瀑布（Iguazu Falls）是世界上最宽、最壮观的瀑布群，位于巴西与阿根廷的交界处，是联合国世界自然遗产与世界新七大自然奇观之一。");
            result.put("best_season", "12月-3月（南半球夏季）");
            result.put("opening_hours", "阿根廷：8:00-18:00（冬季4-8月至17:00），巴西：9:00-18:00（季节调整）");
            result.put("address", "巴西巴拉那州与阿根廷米西奥内斯省的边界");
            result.put("duration", "1-2天");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20Argentina%20scenic%20view&image_size=landscape_16_9"});
            result.put("latitude", -25.6904);
            result.put("longitude", -54.4367);
            result.put("traffic_guide", "1. 飞机：巴西伊瓜苏市（IGU）或阿根廷伊瓜苏港（IGR）。 2. 陆路：两国景区间有跨境巴士或出租车通行。 3. 景区内交通：阿根廷侧有小火车，巴西侧有观光车。");
            result.put("notice", "1. 开放时间：阿根廷：8:00-18:00（冬季4-8月至17:00），巴西：9:00-18:00（季节调整）。 2. 门票：巴西：约117雷亚尔（≈185元人民币），阿根廷：约11,500比索（≈230元人民币）。 3. 参观须知：建议穿防水鞋和带雨衣，因为瀑布周围水汽很大；带相机时注意防水；建议提前购买门票，避免排队。 4. 最佳观赏时间：上午9-11点，阳光照射角度最佳，容易看到彩虹。");
            result.put("accessibility", "1. 阿根廷侧：主要步道都有扶手，但部分路段较湿滑，建议穿防滑鞋。 2. 巴西侧：观景台有无障碍通道，适合轮椅通行。 3. 景区内有休息区和餐厅，设施完善。");
            result.put("pet_policy", "1. 禁止携带宠物进入景区。 2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。");
        } else {
            // 默认返回基本信息
            result.put("description", "暂无详细信息");
            result.put("best_season", "全年");
            result.put("opening_hours", "全天开放");
            result.put("address", "中国");
            result.put("duration", "1-2小时");
            result.put("images", new String[]{product.getCoverImage()});
            result.put("latitude", 35.8617);
            result.put("longitude", 104.1954);
        }
        
        // 为所有景点添加评价数据
        result.put("reviews", generateReviewsForAttraction(slug, result));

        return result;
    }
    
    // 根据景点特性生成评价内容
    private List<Map<String, Object>> generateReviewsForAttraction(String slug, Map<String, Object> attractionData) {
        List<Map<String, Object>> reviews = new ArrayList<>();
        String attractionName = (String) attractionData.getOrDefault("name", "景点");
        
        // 根据景点slug生成特定评价
        if ("forbidden-city".equals(slug)) {
            reviews.add(createReview("历史爱好者", "故宫的建筑真是宏伟壮观！每一座宫殿都有独特的历史故事，建议租个讲解器，能更深入了解明清两代的历史。太和殿的金碧辉煌让人震撼！", 5, "2024-03-15"));
            reviews.add(createReview("亲子游客", "带孩子来感受中华文化，孩子对皇帝的生活很感兴趣。建议早点去，人少一些，可以慢慢逛。珍宝馆和钟表馆值得一看！", 5, "2024-03-10"));
            reviews.add(createReview("摄影爱好者", "故宫的红墙黄瓦在阳光下特别美，尤其是角楼和御花园。建议下午去，光线更好。记得提前预约，旺季票很紧张！", 4, "2024-02-28"));
        } else if ("huangshan".equals(slug)) {
            reviews.add(createReview("登山爱好者", "黄山的云海和日出真的太美了！住在山顶酒店，凌晨起来看日出，那一刻觉得所有辛苦都值得。迎客松比想象中更壮观！", 5, "2024-04-02"));
            reviews.add(createReview("摄影发烧友", "为了拍黄山的云海，连续去了三次终于如愿！建议秋季去，天气稳定，云海出现概率高。西海大峡谷的景色绝美！", 5, "2024-03-25"));
            reviews.add(createReview("家庭游客", "带着老人和孩子，选择了索道上下山，轻松很多。山顶的酒店条件比想象中好，就是价格有点贵。风景绝对值得！", 4, "2024-03-18"));
        } else if ("great-wall".equals(slug)) {
            reviews.add(createReview("外国游客", "Amazing! The Great Wall is truly one of the world's wonders. The views from the top are breathtaking. Highly recommend taking the cable car if you're not fit.", 5, "2024-04-05"));
            reviews.add(createReview("户外运动爱好者", "爬到好汉坡的感觉太棒了！虽然很累，但是站在烽火台上眺望远方，那种成就感无与伦比。建议穿登山鞋，带足水！", 5, "2024-03-20"));
            reviews.add(createReview("家庭出游", "带着孩子来体验'不到长城非好汉'，孩子爬得很开心。建议选择滑车下山，省力又好玩。人比较多，建议早去！", 4, "2024-03-08"));
        } else if ("the-bund".equals(slug)) {
            reviews.add(createReview("夜景爱好者", "外滩的夜景真的太美了！对岸陆家嘴的摩天大楼灯光秀，配上历史建筑，古今交融的感觉很棒。建议傍晚去，可以看日落和夜景！", 5, "2024-04-10"));
            reviews.add(createReview("建筑爱好者", "万国建筑博览群名不虚传！每一栋建筑都有独特的历史和风格。建议参加建筑导览团，能更深入了解这些建筑背后的故事。", 5, "2024-03-28"));
            reviews.add(createReview("情侣出游", "和TA在外滩吹着江风散步，看着对岸的灯火，浪漫极了！人虽然多，但是氛围很好。推荐晚上去，白天风景一般。", 4, "2024-03-15"));
        } else if ("summer-palace".equals(slug)) {
            reviews.add(createReview("园林爱好者", "颐和园不愧是皇家园林的典范！长廊的彩绘、昆明湖的波光、万寿山的亭台楼阁，处处是景。建议租船游湖，别有风味！", 5, "2024-04-08"));
            reviews.add(createReview("历史研究者", "作为清朝皇家园林，颐和园的历史底蕴深厚。从慈禧太后的故事到园林设计的巧思，每一处都值得细细品味。", 5, "2024-03-22"));
            reviews.add(createReview("休闲游客", "园子很大，走累了可以在湖边休息。十七孔桥和石舫是必打卡点。建议买联票，可以参观佛香阁等园中园。", 4, "2024-03-12"));
        } else if ("sanya".equals(slug)) {
            reviews.add(createReview("度假游客", "亚龙湾的海水真的很清澈，沙滩细腻柔软。在酒店躺了一周，每天游泳晒太阳，太惬意了！绝对是度假首选！", 5, "2024-04-01"));
            reviews.add(createReview("潜水爱好者", "亚龙湾的潜水体验很棒！海底的珊瑚和热带鱼很美，教练也很专业。蝴蝶谷也值得一去，各种蝴蝶太漂亮了！", 5, "2024-03-18"));
            reviews.add(createReview("蜜月旅行", "和爱人来三亚度蜜月，亚龙湾的日落太浪漫了！酒店服务很好，海滩干净。唯一缺点是旺季人太多，建议错峰出行。", 4, "2024-02-25"));
        } else if ("lijiang".equals(slug)) {
            reviews.add(createReview("文艺青年", "丽江古城的夜晚特别有感觉！四方街的纳西古乐、酒吧街的民谣，还有清晨无人的石板路，每个时刻都有不同的美。", 5, "2024-04-05"));
            reviews.add(createReview("民族文化爱好者", "纳西族的文化很独特，东巴文字、纳西古乐都值得了解。木府的历史也很精彩，建议请个导游讲解。古城维护费记得保留票据！", 5, "2024-03-20"));
            reviews.add(createReview("摄影爱好者", "丽江的清晨和黄昏最美！玉龙雪山作为背景，配上古城的青瓦木楼，随手一拍都是大片。建议住古城里，方便早晚拍摄。", 4, "2024-03-10"));
        } else if ("xihu-hangzhou".equals(slug)) {
            reviews.add(createReview("诗词爱好者", "终于见到了'欲把西湖比西子'的美景！苏堤春晓、断桥残雪，每个景点都有诗意。建议租自行车环湖，轻松又惬意！", 5, "2024-04-12"));
            reviews.add(createReview("休闲游客", "西湖真的很适合慢慢逛，湖边柳树成荫，微风拂面特别舒服。雷峰塔可以俯瞰整个西湖，值得上去看看！", 4, "2024-03-25"));
            reviews.add(createReview("美食爱好者", "游完西湖去楼外楼吃西湖醋鱼，味道正宗！西湖龙井也很香，买了一些带回去。杭州真是人间天堂！", 5, "2024-03-15"));
        } else if ("iguazu-falls".equals(slug) || "product-1775572079-946-85".equals(slug)) {
            reviews.add(createReview("自然爱好者", "伊瓜苏瀑布太震撼了！站在观景台上，感受着瀑布的轰鸣和水雾，那种大自然的力量让人敬畏。阿根廷侧和巴西侧都值得去！", 5, "2024-03-28"));
            reviews.add(createReview("探险游客", "乘船冲进瀑布下面的体验终生难忘！全身湿透但是太刺激了。建议带防水袋保护手机和相机。彩虹经常出现，太美了！", 5, "2024-03-15"));
            reviews.add(createReview("摄影师", "为了拍伊瓜苏瀑布的彩虹，在观景台等了两个小时终于如愿！建议上午去，阳光角度最好。巴西侧全景更壮观！", 5, "2024-02-20"));
        } else {
            // 默认评价
            reviews.add(createReview("普通游客", attractionName + "是个不错的景点，环境优美，值得一游。建议提前做好攻略，合理安排时间。", 4, "2024-03-20"));
            reviews.add(createReview("旅行达人", "整体体验很好，服务设施完善。周边餐饮选择也很多，适合家庭出游。", 4, "2024-03-15"));
            reviews.add(createReview("摄影爱好者", "风景很美，适合拍照打卡。建议选择天气好的时候去，效果更好。", 4, "2024-03-10"));
        }
        
        return reviews;
    }
    
    // 创建单条评价
    private Map<String, Object> createReview(String userName, String content, int rating, String date) {
        Map<String, Object> review = new HashMap<>();
        review.put("user_name", userName);
        review.put("user_avatar", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=avatar%20icon%20simple%20design&image_size=square");
        review.put("content", content);
        review.put("rating", rating);
        review.put("date", date);
        review.put("helpful_count", (int)(Math.random() * 100) + 10);
        return review;
    }
    
    // 获取模拟景点数据
    private Map<String, Object> getMockAttractionData(String slug) {
        Map<String, Object> result = new HashMap<>();
        
        if ("xihu-hangzhou".equals(slug)) {
            result.put("id", 3);
            result.put("slug", "xihu-hangzhou");
            result.put("name", "西湖");
            result.put("city", "杭州");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20West%20Lake%20Hangzhou%20with%20pagoda%2C%20bridge%2C%20pavilion%20and%20willow%20trees%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3");
            result.put("rating", 4.7);
            result.put("review_count", 1890);
            result.put("price_start", 0);
            result.put("tags", new String[]{"自然风光", "湖泊"});
            result.put("description", "西湖，位于杭州市西面，是中国首批国家重点风景名胜区。西湖三面环山，面积约6.39平方千米，东西宽约2.8千米，南北长约3.2千米，绕湖一周近15千米。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "全天开放（部分景点有开放时间限制）");
            result.put("address", "浙江省杭州市西湖区");
            result.put("duration", "3-5小时");
            result.put("ticket_price", "免费开放（部分景点收费：雷峰塔40元、三潭印月55元、岳王庙25元）");
            result.put("contact_phone", "0571-87179617");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20scenic%20view%20with%20pagoda%2C%20bridge%20and%20willow%20trees&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%20sunset%20view&image_size=landscape_16_9"});
            result.put("latitude", 30.2429);
            result.put("longitude", 120.1487);
            result.put("traffic_guide", "1. 地铁：乘坐地铁1号线到龙翔桥站，从C出口步行约5分钟到达西湖；\n2. 公交：乘坐K4、Y1、Y2、K7、K27、K31路公交车到西湖周边各站；\n3. 出租车/网约车：直接导航至西湖景区各入口；\n4. 自行车/电动车：景区周边有大量共享单车和电动车，适合环湖骑行。");
            result.put("notice", "1. 开放时间：西湖景区全天开放，部分景点有开放时间限制；\n2. 门票：西湖免费开放，部分景点单独收费；\n3. 游船：手划船150元/小时，电动游船55元/人；\n4. 最佳游览时间：春季赏花、夏季赏荷、秋季赏桂、冬季赏雪；\n5. 注意事项：景区内禁止吸烟、乱扔垃圾，保护环境人人有责。");
            result.put("accessibility", "1. 西湖景区大部分区域平坦，适合轮椅通行；\n2. 景区入口处可租赁轮椅；\n3. 游船设有无障碍通道，方便轮椅上下；\n4. 景区内设有无障碍卫生间。");
            result.put("pet_policy", "1. 西湖景区允许携带宠物进入，但需牵绳；\n2. 宠物禁止进入室内景点和游船；\n3. 请自觉清理宠物粪便，保持景区卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("forbidden-city".equals(slug) || "gugong-beijing".equals(slug)) {
            result.put("id", 1);
            result.put("slug", slug);
            result.put("name", "故宫博物院");
            result.put("city", "北京");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3");
            result.put("rating", 4.8);
            result.put("review_count", 1256);
            result.put("price_start", 60);
            result.put("tags", new String[]{"历史文化", "世界遗产"});
            result.put("description", "故宫博物院，旧称为紫禁城，是中国明清两代的皇家宫殿，是世界上现存规模最大、保存最为完整的木质结构古建筑之一。");
            result.put("best_season", "春季、秋季");
            result.put("opening_hours", "周二至周日 8:30-17:00，周一闭馆");
            result.put("address", "北京市东城区景山前街4号");
            result.put("duration", "3-4小时");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20palace%20complex%20with%20traditional%20Chinese%20architecture&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20太和殿%20throne%20room%20interior&image_size=landscape_16_9"});
            result.put("latitude", 39.9163);
            result.put("longitude", 116.3972);
            result.put("traffic_guide", "1. 地铁：乘坐地铁1号线到天安门东站，从C出口步行约10分钟到达；\n2. 公交：乘坐1、2、52、59、82、99、120、126路公交车到天安门东站或天安门西站；\n3. 出租车：直接前往故宫博物院南门（午门）或北门（神武门）。");
            result.put("notice", "1. 开放时间：周二至周日 8:30-17:00，周一闭馆（法定节假日除外）；\n2. 门票：旺季（4月1日-10月31日）60元，淡季（11月1日-次年3月31日）40元；\n3. 参观须知：禁止携带易燃易爆物品、管制刀具等危险物品；禁止携带大型行李、宠物；禁止在展厅内吸烟、饮食；\n4. 建议提前网上预约门票，避免现场排队。");
            result.put("accessibility", "1. 故宫博物院设有无障碍通道，方便轮椅通行；\n2. 提供轮椅租赁服务，需要押金；\n3. 主要宫殿和展厅都有无障碍设施；\n4. 设有无障碍卫生间。");
            result.put("pet_policy", "1. 禁止携带宠物进入故宫博物院；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。");
        } else if ("huangshan".equals(slug)) {
            result.put("id", 2);
            result.put("slug", "huangshan");
            result.put("name", "黄山风景区");
            result.put("city", "黄山");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3");
            result.put("rating", 4.9);
            result.put("review_count", 2345);
            result.put("price_start", 230);
            result.put("tags", new String[]{"自然风光", "山岳", "世界遗产"});
            result.put("description", "黄山位于安徽省南部，是中国十大名山之一，以奇松、怪石、云海、温泉、冬雪'五绝'著称于世。黄山原名黟山，因峰岩青黑，遥望苍黛而名。传说轩辕黄帝曾在此炼丹，故改名为黄山。黄山风景区面积160.6平方千米，有72峰，主峰莲花峰海拔1864米，与光明顶、天都峰并称三大黄山主峰。黄山是世界文化与自然双重遗产，世界地质公园，国家AAAAA级旅游景区。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "平日：6:30-16:30；旺季：6:00-17:00；淡季：7:00-16:00");
            result.put("address", "安徽省黄山市黄山区汤口镇");
            result.put("duration", "2-3天");
            result.put("ticket_price", "旺季（3月-11月）：190元/人；淡季（12月-2月）：150元/人");
            result.put("contact_phone", "0559-5580302");
            result.put("images", new String[]{
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20peaks%20with%20pine%20trees%20and%20clouds&image_size=landscape_16_9", 
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20view%20with%20sea%20of%20clouds&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Yuping%20Pavilion%20with%20Guest-Greeting%20Pine&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20Flying%20Stone%20rock%20formation&image_size=landscape_16_9"
            });
            result.put("latitude", 30.1333);
            result.put("longitude", 118.1750);
            result.put("traffic_guide", "1. 飞机：抵达黄山屯溪国际机场，距市区约5公里，可乘坐机场大巴或出租车前往市区。\n2. 高铁：抵达黄山北站，可乘坐旅游专线巴士直达黄山风景区（约50分钟）。\n3. 汽车：黄山汽车站有直达风景区的班车，约1小时车程。\n4. 自驾：导航至黄山风景区汤口镇，景区内禁止私家车进入，需换乘景区环保车。\n5. 景区内交通：云谷寺索道、玉屏索道、太平索道可直达山顶各主要景区。");
            result.put("notice", "1. 开放时间：平日6:30-16:30，旺季6:00-17:00，淡季7:00-16:00。\n2. 门票：旺季（3月-11月）190元/人，淡季（12月-2月）150元/人；索道单程80-90元/人。\n3. 预约：建议提前在官方平台预约门票，旺季需提前3-7天。\n4. 住宿：山顶酒店需提前预订，价格较高但可看日出日落。\n5. 装备：建议穿登山鞋，带雨衣、手电筒、保暖衣物。\n6. 安全：雨天路滑注意安全，不要攀爬未开放区域。\n7. 环保：请勿乱扔垃圾，保护自然环境。");
            result.put("accessibility", "1. 景区设有无障碍通道，但山路较多，轮椅通行有一定困难。\n2. 索道可直达山顶，适合行动不便的游客。\n3. 山顶部分观景台设有无障碍设施。\n4. 景区入口处可租赁轮椅。\n5. 建议老年人和行动不便游客选择索道上下山。");
            result.put("pet_policy", "1. 禁止携带宠物进入黄山风景区。\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("great-wall".equals(slug)) {
            result.put("id", 4);
            result.put("slug", "great-wall");
            result.put("name", "长城");
            result.put("city", "北京");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=great%20wall%20of%20china%20winding%20through%20mountains&image_size=landscape_4_3");
            result.put("rating", 4.8);
            result.put("review_count", 3456);
            result.put("price_start", 120);
            result.put("tags", new String[]{"历史文化", "世界遗产"});
            result.put("description", "长城是中国古代的伟大防御工程，是世界上最伟大的建筑之一，也是世界文化遗产。八达岭长城是明长城中保存最好的一段，海拔高度达1015米，被称为'天下九塞'之一。");
            result.put("best_season", "春季（4-5月）、秋季（9-10月）");
            result.put("opening_hours", "旺季（4月-10月）：6:30-19:00；淡季（11月-3月）：7:30-18:00");
            result.put("address", "北京市延庆区八达岭镇");
            result.put("duration", "3-4小时");
            result.put("ticket_price", "旺季（4月-10月）：40元/人；淡季（11月-3月）：35元/人；缆车/滑车单程80元，往返140元");
            result.put("contact_phone", "010-69121226");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20winding%20through%20mountains&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20at%20sunset&image_size=landscape_16_9"});
            result.put("latitude", 40.4319);
            result.put("longitude", 116.5704);
            result.put("traffic_guide", "1. 公交：从德胜门乘坐877路直达八达岭长城（约80分钟）；或乘坐919路到八达岭森林公园站；\n2. 火车：从北京北站或清河站乘坐S2线到八达岭站（约80分钟）；\n3. 自驾：京藏高速（G6）八达岭出口，景区有停车场；\n4. 旅游专线：前门、天安门等地有旅游巴士直达。");
            result.put("notice", "1. 开放时间：旺季6:30-19:00，淡季7:30-18:00；\n2. 门票：旺季40元，淡季35元；建议提前在官网或微信预约购票；\n3. 缆车/滑车：单程80元，往返140元，建议体力不足者乘坐；\n4. 着装建议：穿运动鞋或登山鞋，带防晒用品和充足的水；\n5. 注意事项：景区内禁止吸烟、乱扔垃圾；不要攀爬未开放区域。");
            result.put("accessibility", "1. 景区入口处设有无障碍通道；\n2. 缆车可直达北四楼，适合行动不便游客；\n3. 景区入口处可租赁轮椅；\n4. 设有无障碍卫生间。");
            result.put("pet_policy", "1. 禁止携带宠物进入长城景区；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入；\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("the-bund".equals(slug)) {
            result.put("id", 5);
            result.put("slug", "the-bund");
            result.put("name", "外滩");
            result.put("city", "上海");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=shanghai%20bund%20skyline%20at%20night&image_size=landscape_4_3");
            result.put("rating", 4.6);
            result.put("review_count", 1567);
            result.put("price_start", 0);
            result.put("tags", new String[]{"城市", "夜景"});
            result.put("description", "外滩是上海的标志性景点之一，位于黄浦江畔，拥有众多历史建筑和现代化的摩天大楼。外滩全长1.5公里，被誉为'万国建筑博览群'。");
            result.put("best_season", "全年（夜景最佳）");
            result.put("opening_hours", "全天开放");
            result.put("address", "上海市黄浦区中山东一路");
            result.put("duration", "1-2小时");
            result.put("ticket_price", "免费开放");
            result.put("contact_phone", "021-63261230");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20skyline%20at%20night&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20historical%20buildings&image_size=landscape_16_9"});
            result.put("latitude", 31.2304);
            result.put("longitude", 121.4737);
            result.put("traffic_guide", "1. 地铁：乘坐地铁2号线或10号线到南京东路站，步行约10分钟到达外滩；\n2. 公交：乘坐20、37、33、55、65、123路公交车到外滩站；\n3. 出租车/网约车：直接导航至外滩观景平台；\n4. 轮渡：从浦东乘坐轮渡到外滩，可欣赏黄浦江两岸风光。");
            result.put("notice", "1. 开放时间：全天开放，建议傍晚前往欣赏夜景；\n2. 门票：免费开放；\n3. 最佳观景时间：傍晚至夜间，可同时欣赏日落和夜景；\n4. 最佳拍照点：外白渡桥、陈毅广场、十六铺码头；\n5. 注意事项：人流量大，注意保管好随身物品；禁止攀爬栏杆。");
            result.put("accessibility", "1. 外滩观景平台平坦，适合轮椅通行；\n2. 设有无障碍坡道和电梯；\n3. 设有无障碍卫生间；\n4. 观景平台宽敞，适合行动不便游客。");
            result.put("pet_policy", "1. 外滩允许携带宠物进入，但需牵绳；\n2. 请自觉清理宠物粪便，保持环境整洁；\n3. 人流量大时建议避免携带宠物；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("summer-palace".equals(slug)) {
            result.put("id", 6);
            result.put("slug", "summer-palace");
            result.put("name", "颐和园");
            result.put("city", "北京");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20imperial%20garden%20with%20lake%20and%20pavilions&image_size=landscape_4_3");
            result.put("rating", 4.7);
            result.put("review_count", 1987);
            result.put("price_start", 40);
            result.put("tags", new String[]{"历史文化", "园林"});
            result.put("description", "颐和园是中国现存规模最大、保存最完整的皇家园林，是世界文化遗产。颐和园以昆明湖、万寿山为基址，以杭州西湖为蓝本，被誉为'皇家园林博物馆'。");
            result.put("best_season", "春季（4-5月）、秋季（9-10月）");
            result.put("opening_hours", "旺季（4月-10月）：6:00-20:00；淡季（11月-3月）：6:30-19:00");
            result.put("address", "北京市海淀区新建宫门路19号");
            result.put("duration", "3-4小时");
            result.put("ticket_price", "旺季（4月-10月）：30元/人；淡季（11月-3月）：20元/人；联票旺季60元，淡季50元");
            result.put("contact_phone", "010-62881144");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20with%20lake%20and%20pavilions&image_size=landscape_16_9", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20long%20corridor&image_size=landscape_16_9"});
            result.put("latitude", 39.9994);
            result.put("longitude", 116.2755);
            result.put("traffic_guide", "1. 地铁：乘坐地铁4号线到北宫门站，从D出口步行约5分钟到达北宫门；或乘坐地铁4号线到西苑站，步行约10分钟到达东宫门；\n2. 公交：乘坐303、330、331、332、346、375、384路公交车到颐和园站；\n3. 出租车/网约车：直接导航至颐和园各宫门；\n4. 自驾：景区周边有停车场，但车位紧张，建议公共交通出行。");
            result.put("notice", "1. 开放时间：旺季6:00-20:00，淡季6:30-19:00；\n2. 门票：旺季30元，淡季20元；联票旺季60元，淡季50元；\n3. 园中园：德和园5元、佛香阁10元、文昌院20元、苏州街澹宁堂10元；\n4. 建议游览路线：东宫门→仁寿殿→长廊→排云殿→佛香阁→石舫→苏州街→北宫门；\n5. 注意事项：景区面积大，建议穿舒适的鞋子；禁止吸烟、乱扔垃圾。");
            result.put("accessibility", "1. 颐和园设有无障碍通道，但部分区域有台阶；\n2. 景区入口处可租赁轮椅；\n3. 设有无障碍卫生间；\n4. 游船设有无障碍通道。");
            result.put("pet_policy", "1. 禁止携带宠物进入颐和园；\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入；\n3. 景区入口处设有宠物寄养点，可临时寄养。");
        } else if ("sanya".equals(slug)) {
            result.put("id", 7);
            result.put("slug", "sanya");
            result.put("name", "三亚亚龙湾");
            result.put("city", "三亚");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20tropical%20resort%20with%20palm%20trees%2C%20beach%2C%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3");
            result.put("rating", 4.9);
            result.put("review_count", 3210);
            result.put("price_start", 150);
            result.put("tags", new String[]{"海滩", "度假"});
            result.put("description", "亚龙湾位于三亚市东南方向，是一个半月形的海湾，全长约7.5公里，是三亚最著名的海滩之一。亚龙湾沙滩绵延7公里，沙粒洁白细软，海水清澈澄莹，被誉为'天下第一湾'。");
            result.put("best_season", "全年（11月-次年4月最佳）");
            result.put("opening_hours", "全天开放");
            result.put("address", "海南省三亚市吉阳区亚龙湾国家旅游度假区");
            result.put("duration", "1-2天");
            result.put("ticket_price", "亚龙湾海滩免费开放；亚龙湾热带天堂森林公园158元/人；蝴蝶谷26元/人");
            result.put("contact_phone", "0898-88568899");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20tropical%20resort%20with%20palm%20trees%2C%20beach%2C%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3"});
            result.put("latitude", 18.2013);
            result.put("longitude", 109.6387);
            result.put("traffic_guide", "1. 飞机：抵达三亚凤凰国际机场，距亚龙湾约30公里，可乘坐机场大巴或出租车前往（约40分钟）；\n2. 高铁：抵达三亚站，可乘坐公交或出租车前往亚龙湾（约30分钟）；\n3. 公交：乘坐15路、24路、25路、27路公交车到亚龙湾站；\n4. 出租车/网约车：从三亚市区到亚龙湾约30分钟车程。");
            result.put("notice", "1. 开放时间：亚龙湾海滩全天开放；\n2. 门票：亚龙湾海滩免费开放，部分酒店沙滩需消费进入；\n3. 最佳季节：11月至次年4月，气候宜人，避开了台风季节；\n4. 防晒：三亚紫外线强烈，务必做好防晒措施；\n5. 水上活动：潜水、摩托艇等水上项目需额外付费，注意安全；\n6. 注意事项：游泳时注意安全，不要到深水区；保护海洋环境，不要踩踏珊瑚。");
            result.put("accessibility", "1. 亚龙湾海滩平坦，适合轮椅通行；\n2. 大部分酒店设有无障碍设施；\n3. 海滩入口处设有无障碍通道；\n4. 设有无障碍卫生间。");
            result.put("pet_policy", "1. 亚龙湾海滩允许携带宠物进入，但需牵绳；\n2. 部分酒店禁止携带宠物，请提前咨询；\n3. 请自觉清理宠物粪便，保持海滩卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("lijiang".equals(slug)) {
            result.put("id", 8);
            result.put("slug", "lijiang");
            result.put("name", "丽江古城");
            result.put("city", "丽江");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Lijiang%20ancient%20town%20with%20traditional%20Chinese%20architecture%2C%20stone%20path%2C%20small%20bridge%20over%20stream%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3");
            result.put("rating", 4.7);
            result.put("review_count", 2156);
            result.put("price_start", 80);
            result.put("tags", new String[]{"历史文化", "古镇"});
            result.put("description", "丽江古城，又名大研镇，坐落于云南省丽江市，是一座有着800多年历史的古城，也是中国为数不多的保存相当完好的少数民族古镇之一。丽江古城是中国以整座古城申报世界文化遗产获得成功的两座古城之一。");
            result.put("best_season", "春季（3-5月）、秋季（9-11月）");
            result.put("opening_hours", "全天开放");
            result.put("address", "云南省丽江市古城区");
            result.put("duration", "1-2天");
            result.put("ticket_price", "古城维护费50元/人（有效期7天）；部分景点单独收费：木府40元、狮子山万古楼50元");
            result.put("contact_phone", "0888-5111168");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Lijiang%20ancient%20town%20with%20traditional%20Chinese%20architecture%2C%20stone%20path%2C%20small%20bridge%20over%20stream%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3"});
            result.put("latitude", 26.8671);
            result.put("longitude", 100.2274);
            result.put("traffic_guide", "1. 飞机：抵达丽江三义国际机场，距古城约28公里，可乘坐机场大巴或出租车前往（约40分钟）；\n2. 火车：抵达丽江站，可乘坐公交13路、16路或出租车前往古城（约20分钟）；\n3. 公交：乘坐2路、3路、4路、5路、6路、7路、8路、11路、13路公交车到古城口站；\n4. 出租车/网约车：直接导航至丽江古城各入口；\n5. 步行：古城内禁止机动车通行，建议步行游览。");
            result.put("notice", "1. 开放时间：丽江古城全天开放；\n2. 古城维护费：50元/人，有效期7天，建议保留票据；\n3. 最佳季节：春季赏花，秋季气候宜人，冬季可看玉龙雪山；\n4. 高原反应：丽江海拔约2400米，部分游客可能有轻微高原反应，建议多休息；\n5. 防晒：高原紫外线强烈，务必做好防晒措施；\n6. 注意事项：古城内石板路较多，建议穿舒适的鞋子；尊重当地民族习俗。");
            result.put("accessibility", "1. 丽江古城大部分区域为石板路，轮椅通行有一定困难；\n2. 古城入口处可租赁轮椅；\n3. 主要街道较为平坦，适合轮椅通行；\n4. 设有无障碍卫生间；\n5. 建议行动不便游客选择古城外围酒店入住。");
            result.put("pet_policy", "1. 丽江古城允许携带宠物进入，但需牵绳；\n2. 部分客栈禁止携带宠物，请提前咨询；\n3. 请自觉清理宠物粪便，保持古城卫生；\n4. 导盲犬等服务型动物可进入所有区域。");
        } else if ("iguazu-falls".equals(slug)) {
            result.put("id", 9);
            result.put("slug", "iguazu-falls");
            result.put("name", "伊瓜苏瀑布");
            result.put("city", "阿根廷");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20panoramic%20view%20with%20rainbow&image_size=landscape_4_3");
            result.put("rating", 4.9);
            result.put("review_count", 3567);
            result.put("price_start", 150);
            result.put("tags", new String[]{"自然风光", "世界遗产", "瀑布"});
            result.put("description", "伊瓜苏瀑布（Iguazu Falls）是世界上最宽、最壮观的瀑布群，位于巴西与阿根廷的交界处，是联合国世界自然遗产与世界新七大自然奇观之一。");
            result.put("best_season", "12月-3月（南半球夏季）");
            result.put("opening_hours", "阿根廷：8:00-18:00（冬季4-8月至17:00），巴西：9:00-18:00（季节调整）");
            result.put("address", "巴西巴拉那州与阿根廷米西奥内斯省的边界");
            result.put("duration", "1-2天");
            result.put("images", new String[]{
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20Devil's%20Throat%20Garganta%20del%20Diablo%20panoramic%20view&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20Argentina%20side%20view%20with%20rainforest&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20Brazil%20side%20overhead%20view&image_size=landscape_16_9",
                "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20rainbow%20over%20waterfall&image_size=landscape_16_9"
            });
            result.put("latitude", -25.6904);
            result.put("longitude", -54.4367);
            result.put("traffic_guide", "1. 飞机：巴西伊瓜苏市（IGU）或阿根廷伊瓜苏港（IGR）。\n2. 陆路：两国景区间有跨境巴士或出租车通行。\n3. 景区内交通：阿根廷侧有小火车，巴西侧有观光车。");
            result.put("notice", "1. 开放时间：阿根廷：8:00-18:00（冬季4-8月至17:00），巴西：9:00-18:00（季节调整）。\n2. 门票：巴西：约117雷亚尔（≈185元人民币），阿根廷：约11,500比索（≈230元人民币）。\n3. 参观须知：建议穿防水鞋和带雨衣，因为瀑布周围水汽很大；带相机时注意防水；建议提前购买门票，避免排队。\n4. 最佳观赏时间：上午9-11点，阳光照射角度最佳，容易看到彩虹。");
            result.put("accessibility", "1. 阿根廷侧：主要步道都有扶手，但部分路段较湿滑，建议穿防滑鞋。\n2. 巴西侧：观景台有无障碍通道，适合轮椅通行。\n3. 景区内有休息区和餐厅，设施完善。");
            result.put("pet_policy", "1. 禁止携带宠物进入景区。\n2. 导盲犬等服务型动物需持相关证件，经工作人员同意后可进入。");
        } else {
            // 默认返回基本信息
            result.put("id", 0);
            result.put("slug", slug);
            result.put("name", "未知景点");
            result.put("city", "中国");
            result.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20tourist%20attraction&image_size=landscape_4_3");
            result.put("rating", 4.0);
            result.put("review_count", 0);
            result.put("price_start", 0);
            result.put("tags", new String[]{"景点"});
            result.put("description", "暂无详细信息");
            result.put("best_season", "全年");
            result.put("opening_hours", "全天开放");
            result.put("address", "中国");
            result.put("duration", "1-2小时");
            result.put("images", new String[]{"https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=default%20tourist%20attraction&image_size=landscape_16_9"});
            result.put("latitude", 35.8617);
            result.put("longitude", 104.1954);
        }
        
        Long scenicSpotId = result.get("id") != null ? Long.valueOf(result.get("id").toString()) : null;
        if (scenicSpotId != null && scenicSpotId > 0) {
            int realReviewCount = reviewService.countByScenicSpotId(scenicSpotId);
            result.put("review_count", realReviewCount);
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getNearbyRecommendations(String slug, String type, int limit) {
        List<Map<String, Object>> recommendations = new ArrayList<>();
        
        // 获取景点信息
        Product attraction = productMapper.getProductBySlug(slug);
        if (attraction == null || !"attraction".equals(attraction.getType())) {
            return recommendations;
        }
        
        // 根据类型获取周边推荐
        if ("hotel".equals(type)) {
            List<Product> hotels = productMapper.getNearbyHotels(attraction.getCity(), limit);
            for (Product hotel : hotels) {
                Map<String, Object> hotelMap = new HashMap<>();
                hotelMap.put("id", hotel.getId());
                hotelMap.put("slug", hotel.getSlug());
                hotelMap.put("name", hotel.getName());
                hotelMap.put("cover_image", hotel.getCoverImage());
                hotelMap.put("price_start", hotel.getPriceStart());
                
                // 获取酒店星级
                HotelDetail hotelDetail = hotelDetailMapper.getHotelDetailByProductId(hotel.getId());
                if (hotelDetail != null) {
                    hotelMap.put("star_level", hotelDetail.getStarLevel());
                }
                
                // 模拟距离
                hotelMap.put("distance", "距景点约" + (Math.random() * 5 + 1) + "km");
                recommendations.add(hotelMap);
            }
        } else if ("restaurant".equals(type)) {
            List<Product> restaurants = productMapper.getNearbyRestaurants(attraction.getCity(), limit);
            for (Product restaurant : restaurants) {
                Map<String, Object> restaurantMap = new HashMap<>();
                restaurantMap.put("id", restaurant.getId());
                restaurantMap.put("slug", restaurant.getSlug());
                restaurantMap.put("name", restaurant.getName());
                restaurantMap.put("cover_image", restaurant.getCoverImage());
                restaurantMap.put("price_start", restaurant.getPriceStart());
                
                // 获取餐饮类型
                RestaurantDetail restaurantDetail = restaurantDetailMapper.getRestaurantDetailByProductId(restaurant.getId());
                if (restaurantDetail != null) {
                    restaurantMap.put("cuisine_type", restaurantDetail.getCuisineType());
                }
                
                // 模拟距离
                restaurantMap.put("distance", "距景点约" + (Math.random() * 3 + 0.5) + "km");
                recommendations.add(restaurantMap);
            }
        }
        
        return recommendations;
    }

    @Override
    public List<Map<String, Object>> getRelatedTours(String slug, int limit) {
        List<Map<String, Object>> tours = new ArrayList<>();
        
        // 获取景点信息
        Product attraction = productMapper.getProductBySlug(slug);
        if (attraction == null || !"attraction".equals(attraction.getType())) {
            return tours;
        }
        
        // 获取相关线路（这里简化处理，实际应该根据线路包含的景点来匹配）
        List<Product> routeProducts = productMapper.getRelatedTours(attraction.getCity(), limit);
        for (Product route : routeProducts) {
            Map<String, Object> routeMap = new HashMap<>();
            routeMap.put("id", route.getId());
            routeMap.put("slug", route.getSlug());
            routeMap.put("name", route.getName());
            routeMap.put("cover_image", route.getCoverImage());
            routeMap.put("price_start", route.getPriceStart());
            routeMap.put("rating", route.getRating());
            tours.add(routeMap);
        }
        
        // 如果数据库中没有线路数据，返回模拟数据
        if (tours.isEmpty()) {
            return getMockRelatedTours(slug, limit);
        }
        
        return tours;
    }
    
    private List<Map<String, Object>> getMockRelatedTours(String slug, int limit) {
        List<Map<String, Object>> tours = new ArrayList<>();
        
        if ("huangshan".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1001);
            tour1.put("slug", "huangshan-hongcun-xidi-3day");
            tour1.put("name", "黄山-宏村-西递3日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20with%20traditional%20Hui%20style%20architecture%20ancient%20villages&image_size=landscape_4_3");
            tour1.put("price_start", 1280.0);
            tour1.put("rating", 4.9);
            tours.add(tour1);
            
            Map<String, Object> tour2 = new HashMap<>();
            tour2.put("id", 1002);
            tour2.put("slug", "huangshan-sunrise-2day");
            tour2.put("name", "黄山日出云海2日游");
            tour2.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20sunrise%20sea%20of%20clouds%20dramatic%20landscape&image_size=landscape_4_3");
            tour2.put("price_start", 680.0);
            tour2.put("rating", 4.8);
            tours.add(tour2);
        } else if ("forbidden-city".equals(slug) || "gugong-beijing".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1003);
            tour1.put("slug", "beijing-forbidden-city-great-wall-2day");
            tour1.put("name", "北京故宫-长城经典2日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Forbidden%20City%20and%20Great%20Wall%20classic%20tour&image_size=landscape_4_3");
            tour1.put("price_start", 598.0);
            tour1.put("rating", 4.9);
            tours.add(tour1);
            
            Map<String, Object> tour2 = new HashMap<>();
            tour2.put("id", 1004);
            tour2.put("slug", "beijing-summer-palace-1day");
            tour2.put("name", "北京颐和园-圆明园皇家园林1日游");
            tour2.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Summer%20Palace%20imperial%20garden%20with%20lake%20and%20pavilions&image_size=landscape_4_3");
            tour2.put("price_start", 298.0);
            tour2.put("rating", 4.7);
            tours.add(tour2);
        } else if ("xihu-hangzhou".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1005);
            tour1.put("slug", "hangzhou-westlake-lingyin-2day");
            tour1.put("name", "杭州西湖-灵隐寺-宋城2日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20with%20pagoda%20and%20traditional%20Chinese%20gardens&image_size=landscape_4_3");
            tour1.put("price_start", 458.0);
            tour1.put("rating", 4.8);
            tours.add(tour1);
        } else if ("the-bund".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1006);
            tour1.put("slug", "shanghai-bund-disney-3day");
            tour1.put("name", "上海外滩-迪士尼3日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20skyline%20and%20Disneyland%20castle&image_size=landscape_4_3");
            tour1.put("price_start", 1280.0);
            tour1.put("rating", 4.9);
            tours.add(tour1);
        } else if ("sanya".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1007);
            tour1.put("slug", "sanya-yalong-bay-4day");
            tour1.put("name", "三亚亚龙湾-天涯海角4日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Yalong%20Bay%20tropical%20beach%20with%20palm%20trees%20and%20blue%20water&image_size=landscape_4_3");
            tour1.put("price_start", 1580.0);
            tour1.put("rating", 4.9);
            tours.add(tour1);
        } else if ("lijiang".equals(slug)) {
            Map<String, Object> tour1 = new HashMap<>();
            tour1.put("id", 1008);
            tour1.put("slug", "lijiang-yulong-lugu-5day");
            tour1.put("name", "丽江古城-玉龙雪山-泸沽湖5日游");
            tour1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20with%20Jade%20Dragon%20Snow%20Mountain%20and%20Lugu%20Lake&image_size=landscape_4_3");
            tour1.put("price_start", 2380.0);
            tour1.put("rating", 4.8);
            tours.add(tour1);
        }
        
        return tours.stream().limit(limit).collect(java.util.stream.Collectors.toList());
    }

    @Override
    public List<Product> getRelatedProducts(Long id) {
        Product product = productMapper.getProductById(id);
        if (product == null) {
            return null;
        }

        return productMapper.getRelatedProducts(id, product.getType(), 4);
    }

    @Override
    public List<Product> getHotProducts(String type, int limit) {
        List<Product> products = productMapper.getHotProducts(type, limit);
        
        if ("restaurant".equals(type) && (products == null || products.isEmpty())) {
            return getMockRestaurantProducts(limit);
        }
        
        if (products != null) {
            for (Product product : products) {
                int realReviewCount = reviewService.countByScenicSpotId(product.getId());
                product.setReviewCount(realReviewCount);
            }
        }
        
        return products;
    }
    
    private List<Product> getMockRestaurantProducts(int limit) {
        List<Product> restaurants = new ArrayList<>();
        
        String[][] restaurantData = {
            {"quanjude-beijing", "全聚德烤鸭店", "北京", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Peking%20roast%20duck%20traditional%20Chinese%20restaurant&image_size=landscape_4_3", "4.8", "188"},
            {"donglaishun-beijing", "东来顺饭庄", "北京", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Chinese%20hot%20pot%20copper%20pot&image_size=landscape_4_3", "4.7", "158"},
            {"dintaifung-shanghai", "鼎泰丰", "上海", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Delicious%20xiao%20long%20bao%20soup%20dumplings&image_size=landscape_4_3", "4.9", "128"},
            {"nanxiang-shanghai", "南翔馒头店", "上海", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Shanghai%20xiao%20long%20bao&image_size=landscape_4_3", "4.7", "68"},
            {"chenmapo-chengdu", "陈麻婆豆腐", "成都", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Spicy%20Mapo%20Tofu%20Sichuan%20cuisine&image_size=landscape_4_3", "4.8", "58"},
            {"xiaolongkan-chengdu", "小龙坎火锅", "成都", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sichuan%20hot%20pot%20spicy%20broth&image_size=landscape_4_3", "4.7", "98"},
            {"taotaoju-guangzhou", "陶陶居", "广州", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Cantonese%20dim%20sum%20restaurant&image_size=landscape_4_3", "4.9", "88"},
            {"diandude-guangzhou", "点都德", "广州", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Cantonese%20dim%20sum%20bamboo%20steamers&image_size=landscape_4_3", "4.7", "68"},
            {"laosunjia-xian", "老孙家羊肉泡馍", "西安", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Traditional%20Xian%20lamb%20soup%20paomo&image_size=landscape_4_3", "4.7", "48"},
            {"louwailou-hangzhou", "楼外楼", "杭州", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Historic%20Chinese%20restaurant%20West%20Lake&image_size=landscape_4_3", "4.8", "198"},
            {"xiaotiane-chongqing", "小天鹅火锅", "重庆", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chongqing%20hot%20pot%20spicy%20broth&image_size=landscape_4_3", "4.8", "88"},
            {"sanya-seafood", "三亚海鲜大排档", "三亚", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Fresh%20seafood%20restaurant%20tropical%20beach&image_size=landscape_4_3", "4.6", "158"}
        };
        
        int count = Math.min(limit, restaurantData.length);
        for (int i = 0; i < count; i++) {
            Product product = new Product();
            product.setId((long) (2300 + i));
            product.setType("restaurant");
            product.setSlug(restaurantData[i][0]);
            product.setName(restaurantData[i][1]);
            product.setCity(restaurantData[i][2]);
            product.setCoverImage(restaurantData[i][3]);
            product.setRating(Double.parseDouble(restaurantData[i][4]));
            product.setReviewCount(0);
            product.setPriceStart(Double.parseDouble(restaurantData[i][5]));
            product.setCountry("中国");
            product.setRegion("domestic");
            product.setStatus(1);
            product.setStock(999);
            restaurants.add(product);
        }
        
        return restaurants;
    }

    @Override
    public List<Map<String, Object>> getRelatedPosts(String slug, int limit) {
        List<Map<String, Object>> posts = new ArrayList<>();
        
        // 获取景点信息
        Product attraction = productMapper.getProductBySlug(slug);
        String city = "北京";
        if (attraction != null) {
            city = attraction.getCity();
        } else {
            // 从模拟数据中获取城市
            Map<String, Object> mockData = getMockAttractionData(slug);
            if (mockData.containsKey("city")) {
                city = (String) mockData.get("city");
            }
        }
        
        // 模拟相关游记数据
        if ("gugong-beijing".equals(slug) || "forbidden-city".equals(slug) || "product-1775572079-840-1".equals(slug)) {
            // 故宫相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 1);
            post1.put("title", "故宫一日游，感受千年帝都的魅力");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20travel%20blog%20cover&image_size=landscape_4_3");
            post1.put("summary", "详细记录了故宫的游览路线、必看景点和实用攻略，让你轻松玩转紫禁城。");
            post1.put("likes", 128);
            post1.put("created_at", "2024-05-15");
            post1.put("author", "旅行达人");
            posts.add(post1);
            
            Map<String, Object> post2 = new HashMap<>();
            post2.put("id", 2);
            post2.put("title", "故宫深度游：揭秘紫禁城的前世今生");
            post2.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20historical%20tour&image_size=landscape_4_3");
            post2.put("summary", "深入了解故宫的历史文化，探索不为人知的角落，感受皇家宫殿的宏伟气势。");
            post2.put("likes", 96);
            post2.put("created_at", "2024-04-20");
            post2.put("author", "历史爱好者");
            posts.add(post2);
        } else if ("xihu-hangzhou".equals(slug) || "product-1775572079-273-5".equals(slug)) {
            // 西湖相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 3);
            post1.put("title", "西湖一日游，邂逅人间天堂");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "游览西湖十景，品尝杭州美食，体验江南水乡的独特魅力。");
            post1.put("likes", 156);
            post1.put("created_at", "2024-06-10");
            post1.put("author", "江南游子");
            posts.add(post1);
        } else if ("huangshan".equals(slug) || "product-1775572079-812-7".equals(slug)) {
            // 黄山相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 4);
            post1.put("title", "黄山三日游，领略云海奇观");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细的黄山游览攻略，包括路线规划、住宿推荐和最佳观赏点。");
            post1.put("likes", 203);
            post1.put("created_at", "2024-05-05");
            post1.put("author", "登山爱好者");
            posts.add(post1);
        } else if ("product-1775572079-64-2".equals(slug)) {
            // 八达岭长城相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 5);
            post1.put("title", "八达岭长城一日游，感受中华民族的脊梁");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了八达岭长城的游览路线、历史背景和最佳拍摄点，让你领略长城的雄伟壮观。");
            post1.put("likes", 189);
            post1.put("created_at", "2024-05-20");
            post1.put("author", "户外探险者");
            posts.add(post1);
        } else if ("product-1775572079-801-3".equals(slug)) {
            // 颐和园相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 6);
            post1.put("title", "颐和园一日游，感受皇家园林的魅力");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了颐和园的游览路线、历史背景和最佳观赏点，让你领略皇家园林的精致与宏伟。");
            post1.put("likes", 145);
            post1.put("created_at", "2024-04-25");
            post1.put("author", "文化爱好者");
            posts.add(post1);
        } else if ("product-1775572079-866-9".equals(slug)) {
            // 上海迪士尼乐园相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 7);
            post1.put("title", "上海迪士尼乐园一日游，重温童年梦想");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了上海迪士尼乐园的游玩路线、热门项目和实用攻略，让你玩转迪士尼。");
            post1.put("likes", 234);
            post1.put("created_at", "2024-06-01");
            post1.put("author", "亲子游达人");
            posts.add(post1);
        } else if ("product-1775572079-349-10".equals(slug)) {
            // 秦始皇兵马俑相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 8);
            post1.put("title", "秦始皇兵马俑一日游，感受历史的震撼");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta%20Army%20Xian%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了秦始皇兵马俑的历史背景、参观路线和文物介绍，让你感受秦朝的强大与辉煌。");
            post1.put("likes", 178);
            post1.put("created_at", "2024-05-10");
            post1.put("author", "历史研究者");
            posts.add(post1);
        } else if ("product-1775572079-147-11".equals(slug)) {
            // 三亚亚龙湾相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 9);
            post1.put("title", "三亚亚龙湾三日游，享受阳光沙滩");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Yalong%20Bay%20beach%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了三亚亚龙湾的游玩路线、海滩活动和美食推荐，让你享受完美的海滨度假。");
            post1.put("likes", 215);
            post1.put("created_at", "2024-06-15");
            post1.put("author", "度假达人");
            posts.add(post1);
        } else if ("product-1775572079-687-12".equals(slug)) {
            // 成都大熊猫繁育研究基地相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 10);
            post1.put("title", "成都大熊猫基地一日游，与国宝亲密接触");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20Panda%20Base%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了成都大熊猫基地的参观路线、熊猫生活习性和保护工作，让你了解国宝的可爱与珍贵。");
            post1.put("likes", 198);
            post1.put("created_at", "2024-05-25");
            post1.put("author", "动物爱好者");
            posts.add(post1);
        } else if ("product-1775572079-995-13".equals(slug)) {
            // 苏州园林相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 11);
            post1.put("title", "苏州园林一日游，感受江南园林的精致");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Suzhou%20Classical%20Gardens%20travel%20blog&image_size=landscape_4_3");
            post1.put("summary", "详细记录了苏州园林的历史背景、建筑特色和游览路线，让你感受江南园林的精致与典雅。");
            post1.put("likes", 167);
            post1.put("created_at", "2024-04-30");
            post1.put("author", "园林爱好者");
            posts.add(post1);
        } else if ("iguazu-falls".equals(slug)) {
            // 伊瓜苏瀑布相关游记
            Map<String, Object> post1 = new HashMap<>();
            post1.put("id", 12);
            post1.put("title", "伊瓜苏瀑布三日游，感受大自然的震撼");
            post1.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20travel%20blog%20cover&image_size=landscape_4_3");
            post1.put("summary", "详细记录了伊瓜苏瀑布的游览路线、最佳观赏点和实用攻略，让你感受世界三大瀑布的壮观景象。");
            post1.put("likes", 256);
            post1.put("created_at", "2024-06-20");
            post1.put("author", "自然探索者");
            posts.add(post1);
            
            Map<String, Object> post2 = new HashMap<>();
            post2.put("id", 13);
            post2.put("title", "伊瓜苏瀑布深度游：阿根廷与巴西两侧的不同视角");
            post2.put("cover_image", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Iguazu%20Falls%20both%20sides%20Argentina%20Brazil&image_size=landscape_4_3");
            post2.put("summary", "详细对比了阿根廷和巴西两侧的伊瓜苏瀑布景观，提供了跨国游览的实用建议和最佳拍照地点。");
            post2.put("likes", 189);
            post2.put("created_at", "2024-05-15");
            post2.put("author", "环球旅行家");
            posts.add(post2);
        }
        
        // 限制返回数量
        if (posts.size() > limit) {
            return posts.subList(0, limit);
        }
        
        return posts;
    }

    @Override
    public List<Product> getHotAttractionsByRegion(String type, String region, int limit) {
        List<Product> products = productMapper.getHotAttractionsByRegion(type, region, limit);
        if (products != null) {
            for (Product product : products) {
                int realReviewCount = reviewService.countByScenicSpotId(product.getId());
                product.setReviewCount(realReviewCount);
            }
        }
        return products;
    }

    @Override
    public List<Product> getHotProductsByRegion(String type, String region, int limit) {
        List<Product> products = productMapper.getHotProductsByRegion(type, region, limit);
        if (products != null) {
            for (Product product : products) {
                int realReviewCount = reviewService.countByScenicSpotId(product.getId());
                product.setReviewCount(realReviewCount);
            }
        }
        return products;
    }
}
