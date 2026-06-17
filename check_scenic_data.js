// 景点数据核查与修正脚本
const mysql = require('mysql2');

// 数据库连接配置
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'travel_db'
});

// 连接数据库
connection.connect((err) => {
  if (err) {
    console.error('数据库连接失败:', err);
    return;
  }
  console.log('数据库连接成功');
  checkScenicData();
});

// 核查景点数据
async function checkScenicData() {
  try {
    console.log('开始核查景点数据...');
    
    // 查询所有景点数据
    const [scenicSpots] = await connection.promise().query(
      'SELECT id, name, description, price, address, region, type, image_url, stock, rating, view_count FROM scenic_spot'
    );
    
    console.log(`共查询到 ${scenicSpots.length} 个景点`);
    
    // 数据一致性核查标准
    const issues = [];
    
    scenicSpots.forEach(spot => {
      // 检查必填字段
      if (!spot.name || spot.name.trim() === '') {
        issues.push({ id: spot.id, issue: '景点名称为空' });
      }
      
      if (spot.price === null || spot.price < 0) {
        issues.push({ id: spot.id, issue: '价格无效' });
      }
      
      if (spot.stock === null || spot.stock < 0) {
        issues.push({ id: spot.id, issue: '库存无效' });
      }
      
      if (spot.rating !== null && (spot.rating < 0 || spot.rating > 5)) {
        issues.push({ id: spot.id, issue: '评分无效' });
      }
      
      if (spot.view_count === null || spot.view_count < 0) {
        issues.push({ id: spot.id, issue: '浏览量无效' });
      }
      
      // 检查数据长度
      if (spot.name && spot.name.length > 100) {
        issues.push({ id: spot.id, issue: '景点名称过长' });
      }
      
      if (spot.address && spot.address.length > 200) {
        issues.push({ id: spot.id, issue: '地址过长' });
      }
      
      if (spot.region && spot.region.length > 50) {
        issues.push({ id: spot.id, issue: '地区过长' });
      }
      
      if (spot.type && spot.type.length > 50) {
        issues.push({ id: spot.id, issue: '类型过长' });
      }
    });
    
    console.log(`发现 ${issues.length} 个数据问题`);
    
    if (issues.length > 0) {
      console.log('问题详情:');
      issues.forEach(issue => {
        console.log(`景点ID: ${issue.id}, 问题: ${issue.issue}`);
      });
      
      // 修正数据
      console.log('开始修正数据...');
      await fixScenicData(issues, scenicSpots);
    } else {
      console.log('未发现数据问题');
    }
    
    // 二次验证
    console.log('进行二次验证...');
    await verifyScenicData();
    
  } catch (error) {
    console.error('核查过程中出错:', error);
  } finally {
    connection.end();
  }
}

// 修正景点数据
async function fixScenicData(issues, scenicSpots) {
  try {
    for (const issue of issues) {
      const spot = scenicSpots.find(s => s.id === issue.id);
      if (!spot) continue;
      
      let updates = [];
      
      switch (issue.issue) {
        case '景点名称为空':
          updates.push('name = CONCAT("景点", id)');
          break;
        case '价格无效':
          updates.push('price = 0');
          break;
        case '库存无效':
          updates.push('stock = 0');
          break;
        case '评分无效':
          updates.push('rating = 0');
          break;
        case '浏览量无效':
          updates.push('view_count = 0');
          break;
        case '景点名称过长':
          updates.push('name = SUBSTRING(name, 1, 100)');
          break;
        case '地址过长':
          updates.push('address = SUBSTRING(address, 1, 200)');
          break;
        case '地区过长':
          updates.push('region = SUBSTRING(region, 1, 50)');
          break;
        case '类型过长':
          updates.push('type = SUBSTRING(type, 1, 50)');
          break;
      }
      
      if (updates.length > 0) {
        const sql = `UPDATE scenic_spot SET ${updates.join(', ')} WHERE id = ?`;
        await connection.promise().query(sql, [issue.id]);
        console.log(`修正景点ID ${issue.id}: ${issue.issue}`);
      }
    }
    
    console.log('数据修正完成');
  } catch (error) {
    console.error('修正数据时出错:', error);
  }
}

// 二次验证景点数据
async function verifyScenicData() {
  try {
    const [scenicSpots] = await connection.promise().query(
      'SELECT id, name, description, price, address, region, type, image_url, stock, rating, view_count FROM scenic_spot'
    );
    
    let validCount = 0;
    let invalidCount = 0;
    
    scenicSpots.forEach(spot => {
      let isValid = true;
      
      if (!spot.name || spot.name.trim() === '') isValid = false;
      if (spot.price === null || spot.price < 0) isValid = false;
      if (spot.stock === null || spot.stock < 0) isValid = false;
      if (spot.rating !== null && (spot.rating < 0 || spot.rating > 5)) isValid = false;
      if (spot.view_count === null || spot.view_count < 0) isValid = false;
      if (spot.name && spot.name.length > 100) isValid = false;
      if (spot.address && spot.address.length > 200) isValid = false;
      if (spot.region && spot.region.length > 50) isValid = false;
      if (spot.type && spot.type.length > 50) isValid = false;
      
      if (isValid) {
        validCount++;
      } else {
        invalidCount++;
        console.log(`验证失败: 景点ID ${spot.id}`);
      }
    });
    
    console.log(`二次验证完成: 有效数据 ${validCount} 条, 无效数据 ${invalidCount} 条`);
    
    if (invalidCount === 0) {
      console.log('所有景点数据验证通过');
    } else {
      console.log('仍存在无效数据，需要进一步处理');
    }
    
  } catch (error) {
    console.error('验证过程中出错:', error);
  }
}
