const axios = require('axios');

async function checkData() {
  try {
    // 检查线路数据
    const routeResponse = await axios.get('http://localhost:8083/api/route/list');
    console.log('线路数据数量:', routeResponse.data.data.length);
    
    // 检查酒店数据
    const hotelResponse = await axios.get('http://localhost:8083/api/hotel/list');
    console.log('酒店数据数量:', hotelResponse.data.data.length);
    
    // 检查餐饮数据
    const foodResponse = await axios.get('http://localhost:8083/api/food/list');
    console.log('餐饮数据数量:', foodResponse.data.data.length);
    
  } catch (error) {
    console.error('检查数据时出错:', error.message);
  }
}

checkData();