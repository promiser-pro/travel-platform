@echo off

rem 旅行后端服务启动脚本
rem 自动监控服务状态，在服务崩溃时自动重启
rem 确保8080端口被独占使用

echo =====================================
echo 旅行后端服务启动脚本
echo 启动时间: %date% %time%
echo =====================================

:start

echo 正在启动旅行后端服务...

rem 切换到项目目录
cd /d "%~dp0"

rem 检查8080端口是否被占用
netstat -ano | findstr :8080 >nul
if %errorlevel% equ 0 (
    echo 错误: 8080端口已被占用！
    echo 正在检查占用端口的进程...
    netstat -ano | findstr :8080
    echo 请停止占用8080端口的进程后重试，或手动指定其他端口。
    pause
    exit /b 1
) else (
    echo 8080端口可用
)

rem 检查是否存在target目录，如果不存在则构建项目
if not exist "target" (
    echo 未找到构建文件，正在构建项目...
    mvn clean package -DskipTests
    if %errorlevel% neq 0 (
        echo 构建失败，5秒后重试...
        timeout /t 5 >nul
        goto start
    )
)

rem 查找可执行的jar文件
for /f "delims=" %%i in ('dir /b "target\travel-backend-*.jar" 2^>nul') do set jarfile=target\%%i
if not defined jarfile (
    for /f "delims=" %%i in ('dir /b "target\*.jar" 2^>nul') do set jarfile=target\%%i
)

if not defined jarfile (
    echo 未找到可执行的jar文件，正在构建项目...
    mvn clean package -DskipTests
    if %errorlevel% neq 0 (
        echo 构建失败，5秒后重试...
        timeout /t 5 >nul
        goto start
    )
    for /f "delims=" %%i in ('dir /b "target\travel-backend-*.jar" 2^>nul') do set jarfile=target\%%i
)

if not defined jarfile (
    echo 仍然未找到可执行的jar文件，无法启动服务
    pause
    exit /b 1
)

echo 找到可执行文件: %jarfile%
echo 正在启动服务...

rem 启动服务并监控其状态
java -jar "%jarfile%" --server.port=8080

rem 服务退出后，检查退出码
if %errorlevel% neq 0 (
    echo 服务异常退出，退出码: %errorlevel%
    echo 5秒后重新启动服务...
    timeout /t 5 >nul
    goto start
) else (
    echo 服务正常退出
    pause
    exit /b 0
)
