# 模块生成系统使用说明

## 一、系统概述

本系统旨在实现旅游网站的模块化开发，通过自动识别和同类化设计，减少重复代码，提高开发效率。系统支持三种核心模块类型：

- **静态内容模块**：内容变化极低，如热门目的地列表、国家/地区字典等
- **准静态模块**：偶尔变化，需要缓存，如景点详情、用户评价列表等
- **动态交互模块**：强用户关联，频繁读写，如订单、收藏夹、个人信息等

## 二、快速开始

### 1. 新增模块流程

1. **创建模块目录**：在 `src/modules/` 下新建文件夹，如 `hotel_recommend`
2. **编写配置文件**：创建 `config.yaml` 文件，填写模块基本信息
3. **运行生成器**：执行 `node generate-module.js` 生成模块代码
4. **集成到应用**：在需要的页面中导入并使用生成的模块

### 2. 配置文件示例

```yaml
# modules/hotel_recommend/config.yaml
name: "hotel_recommend"
type: "static"          # 模块类型：static, quasi, dynamic
uiTemplate: "cardGrid"   # UI模板：cardGrid, detailPage, formList
fields: ["name", "image", "price", "rating", "tags"]  # 模块字段
pollingInterval: 7200    # 轮询间隔（秒）
api:
  list: "/api/hotels/recommend"  # API接口

description: "热门酒店推荐模块"  # 模块描述
```

## 三、核心组件

### 1. 模块类型检测器 (ModuleTypeDetector)

- **功能**：根据配置文件和模块特征自动判断模块类型
- **识别依据**：开发者显式声明、命名约定、数据特征分析
- **使用方式**：
  ```javascript
  import ModuleTypeDetector from './utils/moduleTypeDetector.js';
  
  const config = { /* 模块配置 */ };
  const moduleName = 'hotel_recommend';
  const type = ModuleTypeDetector.detectModuleType(config, moduleName);
  ```

### 2. 模块工厂 (ModuleFactory)

- **功能**：根据模块类型生成对应的 Store、组件和 API 调用代码
- **支持的模块类型**：static, quasi, dynamic
- **使用方式**：
  ```javascript
  import ModuleFactory from './utils/moduleFactory.js';
  
  const config = { /* 模块配置 */ };
  const module = ModuleFactory.createModule(config);
  ```

### 3. 代码生成器 (CodeGenerator)

- **功能**：根据模块配置文件生成对应的代码文件
- **生成的文件**：
  - Store 文件（含模拟数据和轮询逻辑）
  - 组件文件（根据模块类型生成不同的组件）
  - API 调用文件
  - 模块入口文件
- **使用方式**：
  ```bash
  # 运行代码生成器
  node generate-module.js
  ```

## 四、模块类型说明

### 1. 静态内容模块

- **特征**：内容变化极低，可内置模拟数据
- **数据策略**：内置模拟 + 定时轮询（默认2小时）
- **UI模板**：卡片网格布局
- **示例**：热门目的地列表、国家/地区字典、景点分类标签

### 2. 准静态模块

- **特征**：偶尔变化，允许短时延迟，需要缓存
- **数据策略**：缓存优先 + 轮询（默认30分钟）
- **UI模板**：详情页 + 评价区
- **示例**：景点详情、用户评价列表、行程模板

### 3. 动态交互模块

- **特征**：强用户关联，频繁读写，需实时同步
- **数据策略**：实时API，无缓存
- **UI模板**：表单、列表、操作按钮
- **示例**：订单、收藏夹、个人信息、支付

## 五、集成示例

### 在首页集成酒店推荐模块

```vue
<template>
  <div class="home">
    <!-- 其他内容 -->
    <section class="hotel-section">
      <h2>热门酒店推荐</h2>
      <HotelRecommendList />
    </section>
  </div>
</template>

<script setup>
import { HotelRecommendList } from './modules/hotel_recommend';
</script>
```

## 六、扩展点

### 1. 自定义UI模板

- 允许开发者注册新的UI组件模板
- 在模块配置中通过 `uiTemplate` 引用

### 2. 自定义数据源

- 支持配置数据来源（第三方API、WebSocket、本地数据库）
- 系统自动生成对应的适配器代码

### 3. 自定义同步策略

- 除轮询、实时外，可添加“推送”（WebSocket）、“手动刷新”等策略

### 4. 钩子函数

- 在模块生命周期（加载前、数据更新后、操作成功/失败）预留钩子
- 便于插入业务特定逻辑

## 七、技术实现

- **前端架构**：Vue 3 + Pinia + 毛玻璃UI组件
- **状态管理**：Pinia Store，根据模块类型生成不同的Store结构
- **数据同步**：轮询机制 + 本地缓存
- **API设计**：RESTful API，统一响应格式
- **代码生成**：基于配置文件自动生成代码结构

## 八、注意事项

1. **配置文件格式**：使用 YAML 格式，确保字段正确
2. **模块命名**：建议使用小写字母和下划线，如 `hotel_recommend`
3. **字段定义**：根据模块类型定义适当的字段
4. **轮询间隔**：根据模块类型设置合理的轮询间隔
5. **性能优化**：静态模块建议使用较长的轮询间隔，动态模块不使用轮询

## 九、故障排除

1. **模块生成失败**：检查配置文件格式是否正确
2. **组件不显示**：检查模块是否正确导入，Store 是否初始化
3. **数据不更新**：检查轮询配置和API接口是否正确
4. **样式问题**：确保模块组件使用了正确的CSS类名和样式

## 十、未来规划

- 支持更多UI模板类型
- 集成后端自动生成API接口
- 提供可视化配置界面
- 支持模块间数据关联
- 实现更智能的模块类型识别算法
