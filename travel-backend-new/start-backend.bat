@echo off

set PORT=8080

echo 检查端口 %PORT% 是否被占用...
netstat -ano | findstr :%PORT% | findstr LISTENING
if %errorlevel% == 0 (
    echo 错误: 端口 %PORT% 已被占用，请释放该端口后重试。
    pause
    exit /b 1
)

echo 启动后端服务在端口 %PORT%...
echo 服务将运行在 http://localhost:%PORT%/api
mvn spring-boot:run