@echo off

:: 服务监控脚本
set "MONITOR_SCRIPT=%~dp0monitor-services.ps1"

:: 启动监控
powershell -ExecutionPolicy Bypass -File "%MONITOR_SCRIPT%"

pause