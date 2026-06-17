# Main startup script
# Start all services

Write-Host "========================================"
Write-Host "        Starting all services"
Write-Host "========================================"

# Start backend service
Write-Host "\n[Main] Starting backend service..."
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -File .\start-backend.ps1"

# Wait for backend service to start
Start-Sleep -Seconds 5

# Start admin service
Write-Host "\n[Main] Starting admin service..."
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -File .\start-admin.ps1"

# Wait for admin service to start
Start-Sleep -Seconds 2

# Start frontend service
Write-Host "\n[Main] Starting frontend service..."
Start-Process powershell -ArgumentList "-ExecutionPolicy Bypass -File .\start-frontend.ps1"

Write-Host "\n[Main] All services started successfully!"
Write-Host "- Backend service: http://localhost:8080"
Write-Host "- Frontend service: http://localhost:3001"
Write-Host "- Admin service: http://localhost:3000"
