@echo off
cd /d D:\毕业设计\旅游
echo Starting backend service (residing on port 8080)...
start "Travel Backend" cmd /c "travel-backend-new\start-service.bat"
echo Backend service started at http://localhost:8080
echo The service will automatically monitor port 8080 usage and restart on crash
echo Press any key to exit...
pause