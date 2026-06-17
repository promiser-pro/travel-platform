# Test script to start all services

# Check if port is occupied
function Check-PortOccupied {
    param($port)
    try {
        $result = netstat -ano | findstr ":$port"
        return $result -ne $null
    } catch {
        return $false
    }
}

# Main test
Write-Host "Testing start all services..."

# Start admin service
if (Check-PortOccupied 3000) {
    Write-Host "Travel Admin Service is already running on port 3000"
} else {
    Write-Host "Starting Travel Admin Service..."
    Start-Process "powershell" -ArgumentList "-ExecutionPolicy", "Bypass", "-File", "start-admin-service.ps1" -NoNewWindow
    Start-Sleep -Seconds 2
    Write-Host "Travel Admin Service start command executed"
}

# Start frontend service
if (Check-PortOccupied 3001) {
    Write-Host "Travel Website Frontend Service is already running on port 3001"
} else {
    Write-Host "Starting Travel Website Frontend Service..."
    Start-Process "powershell" -ArgumentList "-ExecutionPolicy", "Bypass", "-File", "start-frontend-service.ps1" -NoNewWindow
    Start-Sleep -Seconds 2
    Write-Host "Travel Website Frontend Service start command executed"
}

# Start backend service
if (Check-PortOccupied 8080) {
    Write-Host "Backend API Service is already running on port 8080"
} else {
    Write-Host "Starting Backend API Service..."
    Start-Process "powershell" -ArgumentList "-ExecutionPolicy", "Bypass", "-File", "start-backend-service.ps1" -NoNewWindow
    Start-Sleep -Seconds 2
    Write-Host "Backend API Service start command executed"
}

Write-Host "All services start commands executed"
Write-Host "Test completed."
