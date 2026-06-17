# Unified startup script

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

# Show menu
function Show-Menu {
    Write-Host "===== Travel Management System Service Startup Menu ===="
    Write-Host "1. Start Travel Admin Service (Port 3000)"
    Write-Host "2. Start Travel Website Frontend Service (Port 3001)"
    Write-Host "3. Start Backend API Service (Port 8080)"
    Write-Host "4. Start All Services"
    Write-Host "5. Check Service Status"
    Write-Host "6. Exit"
    Write-Host "======================================================"
}

# Start single service
function Start-Service {
    param($service)
    Write-Host "Starting ${service.name}..."
    $scriptPath = Join-Path -Path $service.path -ChildPath $service.script
    Start-Process "powershell" -ArgumentList "-ExecutionPolicy", "Bypass", "-File", $scriptPath -NoNewWindow
    Start-Sleep -Seconds 2
}

# Check service status
function Check-ServiceStatus {
    Write-Host "===== Service Status ===="
    foreach ($service in $services) {
        if (Check-PortOccupied $service.port) {
            Write-Host "${service.name}: Running (Port ${service.port})"
        } else {
            Write-Host "${service.name}: Not Running (Port ${service.port})"
        }
    }
    Write-Host "===================="
}

# Main loop
while ($true) {
    Show-Menu
    $choice = Read-Host "Please select an operation"
    
    switch ($choice) {
        "1" {
            $service = $services[0]
            if (Check-PortOccupied $service.port) {
                Write-Host "${service.name} is already running on port ${service.port}"
            } else {
                Start-Service $service
                Write-Host "${service.name} start command executed"
            }
        }
        "2" {
            $service = $services[1]
            if (Check-PortOccupied $service.port) {
                Write-Host "${service.name} is already running on port ${service.port}"
            } else {
                Start-Service $service
                Write-Host "${service.name} start command executed"
            }
        }
        "3" {
            $service = $services[2]
            if (Check-PortOccupied $service.port) {
                Write-Host "${service.name} is already running on port ${service.port}"
            } else {
                Start-Service $service
                Write-Host "${service.name} start command executed"
            }
        }
        "4" {
            Write-Host "Starting all services..."
            foreach ($service in $services) {
                if (Check-PortOccupied $service.port) {
                    Write-Host "${service.name} is already running on port ${service.port}"
                } else {
                    Start-Service $service
                }
            }
            Write-Host "All services start commands executed"
        }
        "5" {
            Check-ServiceStatus
        }
        "6" {
            Write-Host "Exiting..."
            exit 0
        }
        default {
            Write-Host "Invalid choice, please try again"
        }
    }
    
    Read-Host "Press Enter to continue..."
}