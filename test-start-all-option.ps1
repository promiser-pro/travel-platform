# Test script to simulate selecting option 4 in start-all-services.ps1

# Define service configurations
$services = @(
    @{
        name = "Travel Admin Service"
        port = 3000
        path = "."
        script = "start-admin-service.ps1"
    },
    @{
        name = "Travel Website Frontend Service"
        port = 3001
        path = "."
        script = "start-frontend-service.ps1"
    },
    @{
        name = "Backend API Service"
        port = 8080
        path = "."
        script = "start-backend-service.ps1"
    }
)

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

# Start single service
function Start-Service {
    param($service)
    Write-Host "Starting ${service.name}..."
    $scriptPath = Join-Path -Path $service.path -ChildPath $service.script
    Start-Process "powershell" -ArgumentList "-ExecutionPolicy", "Bypass", "-File", $scriptPath -NoNewWindow
    Start-Sleep -Seconds 2
}

# Main test
Write-Host "Testing start all services (option 4)..."

foreach ($service in $services) {
    if (Check-PortOccupied $service.port) {
        Write-Host "${service.name} is already running on port ${service.port}"
    } else {
        Start-Service $service
        Write-Host "${service.name} start command executed"
    }
}

Write-Host "All services start commands executed"
Write-Host "Test completed."
