import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useProductStore = defineStore('product', () => {
  // 状态
  const currentProductList = ref([]);
  const currentProduct = ref(null);
  const filters = ref({
    city: '',
    priceMin: null,
    priceMax: null,
    rating: '',
    sort: 'default'
  });
  const sort = ref('default');
  const pagination = ref({
    currentPage: 1,
    pageSize: 15,
    total: 0
  });
  const isLoading = ref(false);
  const error = ref(null);

  // 计算属性
  const sortedProducts = computed(() => {
    let sorted = [...currentProductList.value];
    
    switch (sort.value) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating_desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // 默认排序
        break;
    }
    
    return sorted;
  });

  const filteredProducts = computed(() => {
    let filtered = sortedProducts.value;
    
    // 按城市筛选
    if (filters.value.city) {
      filtered = filtered.filter(product => product.location === filters.value.city);
    }
    
    // 按价格范围筛选
    if (filters.value.priceMin !== null) {
      filtered = filtered.filter(product => product.price >= filters.value.priceMin);
    }
    if (filters.value.priceMax !== null) {
      filtered = filtered.filter(product => product.price <= filters.value.priceMax);
    }
    
    // 按评分筛选
    if (filters.value.rating) {
      filtered = filtered.filter(product => product.rating >= parseFloat(filters.value.rating));
    }
    
    return filtered;
  });

  const paginatedProducts = computed(() => {
    const start = (pagination.value.currentPage - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    return filteredProducts.value.slice(start, end);
  });

  // Actions
  const fetchProducts = async (type, page = 1, pageSize = 15) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟产品数据
      const mockProducts = generateMockProducts(type, page, pageSize);
      
      currentProductList.value = mockProducts.items;
      pagination.value = {
        currentPage: page,
        pageSize: pageSize,
        total: mockProducts.total
      };
      
      return mockProducts;
    } catch (err) {
      error.value = err.message || '获取产品列表失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const fetchProductDetail = async (type, slug) => {
    isLoading.value = true;
    error.value = null;
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 模拟产品详情数据
      const mockProduct = generateMockProductDetail(type, slug);
      currentProduct.value = mockProduct;
      
      return mockProduct;
    } catch (err) {
      error.value = err.message || '获取产品详情失败';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const setFilters = (newFilters) => {
    filters.value = { ...filters.value, ...newFilters };
    // 重置页码
    pagination.value.currentPage = 1;
  };

  const setSort = (newSort) => {
    sort.value = newSort;
  };

  const setPage = (newPage) => {
    pagination.value.currentPage = newPage;
  };

  // 辅助函数：生成模拟产品数据
  const generateMockProducts = (type, page, pageSize) => {
    const types = {
      attraction: {
        name: '景点',
        locations: ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20scenic%20spot%2C%20mountain%20landscape%2C%20clear%20sky&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=historical%20attraction%2C%20ancient%20building%2C%20cultural%20heritage&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=nature%20scenery%2C%20lake%2C%20forest%2C%20peaceful&image_size=landscape_16_9'
        ]
      },
      hotel: {
        name: '酒店',
        locations: ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20exterior%2C%20modern%20architecture%2C%20city%20view&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt= boutique%20hotel%2C%20cozy%20atmosphere%2C%20elegant%20design&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=resort%20hotel%2C%20beach%20view%2C%20tropical%20paradise&image_size=landscape_16_9'
        ]
      },
      restaurant: {
        name: '餐饮',
        locations: ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fine%20dining%20restaurant%2C%20elegant%20interior%2C%20gourmet%20food&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=local%20cuisine%20restaurant%2C%20authentic%20atmosphere%2C%20delicious%20dishes&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=street%20food%20stall%2C%20vibrant%20market%2C%20local%20flavors&image_size=landscape_16_9'
        ]
      },
      tour: {
        name: '线路',
        locations: ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=group%20tour%20travel%2C%20tourists%20exploring%20scenic%20spot&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=guided%20tour%2C%20historical%20site%2C%20professional%20guide&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=adventure%20tour%2C%20mountain%20hiking%2C%20outdoor%20activity&image_size=landscape_16_9'
        ]
      }
    };

    const config = types[type] || types.attraction;
    const items = [];
    const total = 100;

    for (let i = (page - 1) * pageSize + 1; i <= page * pageSize && i <= total; i++) {
      const location = config.locations[Math.floor(Math.random() * config.locations.length)];
      const image = config.images[Math.floor(Math.random() * config.images.length)];
      const rating = (4 + Math.random() * 1).toFixed(1);
      const price = Math.floor(50 + Math.random() * 950);
      
      items.push({
        id: i,
        name: `${config.name} ${i} - ${location}`,
        location: location,
        rating: parseFloat(rating),
        reviewCount: Math.floor(100 + Math.random() * 9900),
        price: price,
        unit: type === 'hotel' ? '元/晚' : type === 'tour' ? '元/人' : '元/人',
        image: image,
        slug: `${type}-${i}`,
        type: type,
        isFavorite: Math.random() > 0.7
      });
    }

    return { items, total };
  };

  // 辅助函数：生成模拟产品详情数据
  const generateMockProductDetail = (type, slug) => {
    const id = parseInt(slug.split('-')[1]) || 1;
    const types = {
      attraction: {
        name: '景点',
        description: '这是一个著名的景点，拥有丰富的历史文化和自然景观。游客可以在这里欣赏到美丽的风景，了解当地的历史文化。',
        features: ['历史文化', '自然景观', '适合拍照', '适合家庭'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20scenic%20spot%2C%20mountain%20landscape%2C%20clear%20sky&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=historical%20attraction%2C%20ancient%20building%2C%20cultural%20heritage&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=nature%20scenery%2C%20lake%2C%20forest%2C%20peaceful&image_size=landscape_16_9'
        ]
      },
      hotel: {
        name: '酒店',
        description: '这是一家豪华酒店，提供舒适的住宿环境和优质的服务。酒店设施齐全，包括餐厅、健身房、游泳池等。',
        features: ['免费WiFi', '停车场', '餐厅', '健身房', '游泳池'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20exterior%2C%20modern%20architecture%2C%20city%20view&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20room%20interior%2C%20comfortable%20bed%2C%20modern%20amenities&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%20lobby%2C%20elegant%20design%2C%20concierge%20desk&image_size=landscape_16_9'
        ]
      },
      restaurant: {
        name: '餐饮',
        description: '这是一家著名的餐厅，提供美味的当地特色美食。餐厅环境优雅，服务周到，是品尝当地美食的好去处。',
        features: ['当地特色', '环境优雅', '服务周到', '适合聚餐'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fine%20dining%20restaurant%2C%20elegant%20interior%2C%20gourmet%20food&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=delicious%20local%20food%2C%20authentic%20cuisine%2C%20colorful%20dishes&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=restaurant%20outdoor%20seating%2C%20ambient%20lighting%2C%20cozy%20atmosphere&image_size=landscape_16_9'
        ]
      },
      tour: {
        name: '线路',
        description: '这是一条精心设计的旅游线路，包括多个著名景点和特色体验。专业导游带队，让您的旅程更加丰富多彩。',
        features: ['专业导游', '多个景点', '特色体验', '交通便利'],
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=group%20tour%20travel%2C%20tourists%20exploring%20scenic%20spot&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=guided%20tour%2C%20historical%20site%2C%20professional%20guide&image_size=landscape_16_9',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=adventure%20tour%2C%20mountain%20hiking%2C%20outdoor%20activity&image_size=landscape_16_9'
        ]
      }
    };

    const config = types[type] || types.attraction;
    const location = ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉'][Math.floor(Math.random() * 10)];
    const rating = (4 + Math.random() * 1).toFixed(1);
    const price = Math.floor(50 + Math.random() * 950);
    
    return {
      id: id,
      name: `${config.name} ${id} - ${location}`,
      location: location,
      rating: parseFloat(rating),
      reviewCount: Math.floor(100 + Math.random() * 9900),
      price: price,
      unit: type === 'hotel' ? '元/晚' : type === 'tour' ? '元/人' : '元/人',
      description: config.description,
      features: config.features,
      images: config.images,
      slug: slug,
      type: type,
      isFavorite: Math.random() > 0.5,
      reviews: [
        {
          id: 1,
          username: '用户1',
          avatar: '',
          rating: 5,
          content: '非常棒的体验，强烈推荐！',
          createdAt: '2024-01-01T10:00:00Z'
        },
        {
          id: 2,
          username: '用户2',
          avatar: '',
          rating: 4,
          content: '整体不错，服务态度很好。',
          createdAt: '2024-01-02T14:30:00Z'
        }
      ]
    };
  };

  return {
    // 状态
    currentProductList,
    currentProduct,
    filters,
    sort,
    pagination,
    isLoading,
    error,
    // 计算属性
    sortedProducts,
    filteredProducts,
    paginatedProducts,
    // Actions
    fetchProducts,
    fetchProductDetail,
    setFilters,
    setSort,
    setPage
  };
});