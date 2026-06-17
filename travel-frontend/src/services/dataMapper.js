const DEFAULT_IMAGE = '/default-image.jpg';
const DEFAULT_RATING = 0;
const DEFAULT_PRICE = 0;
const DEFAULT_REVIEW_COUNT = 0;

export const mapProductData = (apiData) => {
  if (!apiData) {
    return createEmptyProduct();
  }

  return {
    id: apiData.id || null,
    name: apiData.name || '未知景点',
    slug: apiData.slug || apiData.id?.toString() || '',
    type: apiData.type || 'attraction',
    productType: apiData.type || 'attraction',
    product_type: apiData.type || 'attraction',
    
    image: apiData.cover_image || apiData.coverImage || DEFAULT_IMAGE,
    coverImage: apiData.cover_image || apiData.coverImage || DEFAULT_IMAGE,
    cover_image: apiData.cover_image || apiData.coverImage || DEFAULT_IMAGE,
    
    rating: parseRating(apiData.rating),
    reviewCount: parseReviewCount(apiData.review_count, apiData.reviewCount),
    review_count: parseReviewCount(apiData.review_count, apiData.reviewCount),
    
    price: parsePrice(apiData.price_start, apiData.priceStart, apiData.price),
    priceStart: parsePrice(apiData.price_start, apiData.priceStart, apiData.price),
    price_start: parsePrice(apiData.price_start, apiData.priceStart, apiData.price),
    
    city: apiData.city || '',
    country: apiData.country || '',
    region: apiData.region || '',
    
    tags: parseTags(apiData.tags),
    status: apiData.status ?? 1,
    stock: apiData.stock ?? 0,
    soldCount: apiData.sold_count ?? apiData.soldCount ?? 0,
    sold_count: apiData.sold_count ?? apiData.soldCount ?? 0,
    
    hot: isHotProduct(apiData),
    
    description: apiData.description || '',
    createdAt: apiData.created_at || apiData.createdAt || null,
    updatedAt: apiData.updated_at || apiData.updatedAt || null
  };
};

export const mapProductList = (apiDataList) => {
  if (!Array.isArray(apiDataList)) {
    console.warn('mapProductList: 输入不是数组，返回空数组');
    return [];
  }
  return apiDataList.map(mapProductData);
};

export const mapAttractionData = (apiData) => {
  const base = mapProductData(apiData);
  
  return {
    ...base,
    images: apiData.images || [base.image],
    description: apiData.description || apiData.introduction || '',
    address: apiData.address || '',
    openTime: apiData.open_time || apiData.openTime || '',
    ticketInfo: apiData.ticket_info || apiData.ticketInfo || '',
    latitude: apiData.latitude || null,
    longitude: apiData.longitude || null,
    scenicSpotId: apiData.scenic_spot_id || apiData.scenicSpotId || apiData.id
  };
};

export const mapHotelData = (apiData) => {
  const base = mapProductData(apiData);
  
  return {
    ...base,
    starRating: apiData.star_rating || apiData.starRating || 0,
    facilities: apiData.facilities || [],
    checkInTime: apiData.check_in_time || apiData.checkInTime || '14:00',
    checkOutTime: apiData.check_out_time || apiData.checkOutTime || '12:00',
    address: apiData.address || '',
    phone: apiData.phone || ''
  };
};

export const mapRestaurantData = (apiData) => {
  const base = mapProductData(apiData);
  
  return {
    ...base,
    cuisine: apiData.cuisine || '',
    avgPrice: apiData.avg_price || apiData.avgPrice || apiData.price || 0,
    openHours: apiData.open_hours || apiData.openHours || '',
    address: apiData.address || '',
    phone: apiData.phone || '',
    features: apiData.features || []
  };
};

export const mapTourData = (apiData) => {
  const base = mapProductData(apiData);
  
  return {
    ...base,
    duration: apiData.duration || '',
    itinerary: apiData.itinerary || [],
    includes: apiData.includes || [],
    excludes: apiData.excludes || [],
    departureCity: apiData.departure_city || apiData.departureCity || '',
    destinations: apiData.destinations || []
  };
};

function createEmptyProduct() {
  return {
    id: null,
    name: '未知景点',
    slug: '',
    type: 'attraction',
    productType: 'attraction',
    product_type: 'attraction',
    image: DEFAULT_IMAGE,
    coverImage: DEFAULT_IMAGE,
    cover_image: DEFAULT_IMAGE,
    rating: DEFAULT_RATING,
    reviewCount: DEFAULT_REVIEW_COUNT,
    review_count: DEFAULT_REVIEW_COUNT,
    price: DEFAULT_PRICE,
    priceStart: DEFAULT_PRICE,
    price_start: DEFAULT_PRICE,
    city: '',
    country: '',
    region: '',
    tags: [],
    status: 1,
    stock: 0,
    soldCount: 0,
    sold_count: 0,
    hot: false,
    description: ''
  };
}

function parseRating(rating) {
  if (rating === null || rating === undefined) {
    return DEFAULT_RATING;
  }
  const parsed = parseFloat(rating);
  if (isNaN(parsed)) {
    return DEFAULT_RATING;
  }
  return Math.max(0, Math.min(5, parsed));
}

function parseReviewCount(reviewCount, reviewCountAlt) {
  const count = reviewCount ?? reviewCountAlt;
  if (count === null || count === undefined) {
    return DEFAULT_REVIEW_COUNT;
  }
  const parsed = parseInt(count, 10);
  if (isNaN(parsed)) {
    return DEFAULT_REVIEW_COUNT;
  }
  return Math.max(0, parsed);
}

function parsePrice(priceStart, priceStartAlt, priceAlt) {
  const price = priceStart ?? priceStartAlt ?? priceAlt;
  if (price === null || price === undefined) {
    return DEFAULT_PRICE;
  }
  const parsed = parseFloat(price);
  if (isNaN(parsed)) {
    return DEFAULT_PRICE;
  }
  return Math.max(0, parsed);
}

function parseTags(tags) {
  if (!tags) {
    return [];
  }
  if (Array.isArray(tags)) {
    return tags.filter(tag => tag && typeof tag === 'string');
  }
  if (typeof tags === 'string') {
    return tags.split(',').map(t => t.trim()).filter(t => t);
  }
  return [];
}

function isHotProduct(apiData) {
  const reviewCount = parseReviewCount(apiData.review_count, apiData.reviewCount);
  const rating = parseRating(apiData.rating);
  return reviewCount > 100 || rating >= 4.8;
}

export const getRegionLabel = (item) => {
  if (!item) return '未知';
  
  const region = item.region || '';
  const country = item.country || '';
  
  if (region === 'domestic' || country === '中国') {
    return '国内';
  }
  if (region === 'international' || (country && country !== '中国')) {
    return '国外';
  }
  return '国内';
};

export const getRegionTagClass = (item) => {
  const label = getRegionLabel(item);
  return label === '国内' ? 'tag-domestic' : 'tag-international';
};

export const formatPrice = (price) => {
  const parsed = parseFloat(price);
  if (isNaN(parsed)) {
    return '0';
  }
  return parsed.toFixed(0);
};

export const formatReviewCount = (count) => {
  const parsed = parseInt(count, 10);
  if (isNaN(parsed) || parsed === 0) {
    return '0条评价';
  }
  if (parsed >= 10000) {
    return (parsed / 10000).toFixed(1) + '万条评价';
  }
  return parsed + '条评价';
};

export default {
  mapProductData,
  mapProductList,
  mapAttractionData,
  mapHotelData,
  mapRestaurantData,
  mapTourData,
  getRegionLabel,
  getRegionTagClass,
  formatPrice,
  formatReviewCount
};
