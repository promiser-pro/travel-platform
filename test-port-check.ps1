# Test port checking functionality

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

# Test ports
$ports = @(3000, 3001, 8080)

Write-Host "Testing port status..."
foreach ($port in $ports) {
    if (Check-PortOccupied $port) {
        Write-Host "Port ${port}: Occupied"
    } else {
        Write-Host "Port ${port}: Available"
    }
}

Write-Host "Test completed."
