@echo off

set PORT=3000

echo 检查端口 %PORT% 是否被占用...
netstat -ano | findstr :%PORT% | findstr LISTENING
if %errorlevel% == 0 (
    echo 端口 %PORT% 已被占用，尝试关闭占用进程...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%PORT% ^| findstr LISTENING') do (
        echo 关闭 PID 为 %%a 的进程...
        taskkill /F /PID %%a
    )
    echo 等待 2 秒...
    timeout /t 2 /nobreak >nul
)

echo 启动后台管理系统在端口 %PORT%...
npm run dev