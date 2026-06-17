# 旅行后端服务

## 项目概述

旅行后端服务是一个基于Spring Boot的RESTful API服务，提供旅游相关的核心功能，包括用户管理、景点管理、订单管理等。

## 核心功能

- **用户认证与授权**：基于JWT的用户认证系统
- **景点管理**：景点信息的增删改查
- **订单管理**：订单的创建、查询、更新
- **数据同步**：前后端数据同步功能
- **健康检查**：系统健康状态监控
- **内存监控**：内存使用情况监控和内存泄漏检测
- **日志管理**：详细的日志记录和错误追踪

## 技术栈

- Spring Boot 2.5+
- MyBatis Plus
- MySQL
- JWT
- Slf4j (日志)

## 系统架构

### 目录结构

```
travel-backend-new/
├── src/
│   ├── main/java/com/travel/
│   │   ├── controller/     # 控制器
│   │   ├── service/        # 服务层
│   │   ├── mapper/         # 数据访问层
│   │   ├── entity/         # 实体类
│   │   ├── common/         # 公共组件
│   │   ├── utils/          # 工具类
│   │   └── TravelApplication.java  # 应用入口
│   └── main/resources/     # 资源文件
├── pom.xml                 # Maven配置
├── start-service.bat       # 服务启动脚本
└── README.md               # 项目说明
```

## 部署与运行

### 环境要求

- JDK 8+
- Maven 3.6+
- MySQL 5.7+

### 启动服务

1. **配置数据库**
   - 确保MySQL服务已启动
   - 创建名为 `travel_db` 的数据库
   - 运行 `src/main/resources/init.sql` 初始化数据库结构

2. **启动服务**
   - 双击 `start-service.bat` 脚本启动服务
   - 脚本会自动构建项目（如果需要）并启动服务
   - 服务会在端口 8082 上运行

3. **服务监控**
   - 健康检查：`http://localhost:8082/api/health/status`
   - 详细健康信息：`http://localhost:8082/api/health/details`

### 服务管理

- **自动重启**：服务崩溃时会自动重启
- **日志管理**：日志文件位于 `logs/travel-backend.log`
- **内存监控**：定期检查内存使用情况，检测潜在内存泄漏

## 安全配置

- JWT密钥：在 `application.yml` 中配置
- 数据库连接信息：在 `application.yml` 中配置
- 生产环境部署时请修改默认配置

## 监控与维护

### 健康检查

- **基本健康状态**：`GET /api/health/status`
- **详细健康信息**：`GET /api/health/details`

### 内存监控

- 系统会每60秒检查一次内存使用情况
- 当内存使用超过80%时会发出警告
- 当内存连续增长5次时会检测为潜在内存泄漏

### 日志管理

- 日志级别：`application.yml` 中配置
- 日志文件：`logs/travel-backend.log`
- 日志轮转：最大10MB，保留7天

## 故障排查

1. **服务无法启动**
   - 检查数据库连接是否正确
   - 检查端口是否被占用
   - 查看 `logs/travel-backend.log` 中的错误信息

2. **内存泄漏**
   - 查看日志中的内存监控警告
   - 使用 `jmap` 和 `jstack` 分析内存使用情况

3. **数据库连接问题**
   - 检查数据库服务是否运行
   - 检查数据库连接配置是否正确
   - 查看健康检查接口的数据库状态

## 性能优化

- **连接池配置**：`application.yml` 中配置 HikariCP
- **线程池配置**：`application.yml` 中配置 Tomcat 线程池
- **日志级别**：生产环境建议设置为 `info`

## 版本历史

- v1.0.0：初始版本，实现基本功能
- v1.1.0：添加健康检查和内存监控
- v1.2.0：添加自动重启和日志管理
