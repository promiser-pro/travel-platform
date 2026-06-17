@echo off

rem 前端开发服务启动脚本
rem 自动检查并释放端口3004，确保服务能够正常启动

echo =====================================
echo 前端开发服务启动脚本
echo 启动时间: %date% %time%
echo =====================================

rem 切换到项目目录
cd /d "%~dp0"

rem 检查端口3004是否被占用
netstat -ano | findstr :3004 > nul
if %errorlevel% equ 0 (
    echo 端口3004已被占用，正在查找占用进程...
    
    rem 查找占用端口的进程PID
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3004') do set PID=%%a
    
    echo 占用端口3004的进程PID: %PID%
    
    rem 终止占用端口的进程
    echo 正在终止占用端口的进程...
    taskkill /PID %PID% /F > nul
    
    if %errorlevel% equ 0 (
        echo 成功终止占用端口的进程
    ) else (
        echo 终止进程失败，尝试使用其他端口
    )
) else (
    echo 端口3004未被占用，可以正常使用
)

rem 启动前端开发服务
echo 正在启动前端开发服务...
echo 服务将运行在 http://localhost:3004/
npm run dev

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