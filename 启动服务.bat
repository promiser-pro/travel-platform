@echo off
chcp 65001
echo 正在启动旅游管理系统服务...
powershell -ExecutionPolicy Bypass -File start-all-services.ps1
pause