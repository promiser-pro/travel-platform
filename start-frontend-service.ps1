# Start travel website frontend service
$servicePath = "travel-frontend"

# Function to find the port used by the frontend service
function Get-FrontendServicePort {
    try {
        # Get all node.js processes
        $nodeProcesses = Get-WmiObject Win32_Process | Where-Object {$_.Name -eq "node.exe" -and $_.CommandLine -like "*vite*" -and $_.CommandLine -like "*$servicePath*"}
        
        if ($nodeProcesses) {
            # Get ports used by node.js processes
            $ports = netstat -ano | Select-String "LISTENING" | ForEach-Object {
                $parts = $_.Line -split "\s+"
                if ($parts[-1] -eq $nodeProcesses[0].ProcessId.ToString()) {
                    $port = $parts[1] -split ":" | Select-Object -Last 1
                    return $port
                }
            }
            return $ports | Where-Object {$_ -ne $null} | Select-Object -First 1
        }
        return $null
    } catch {
        return $null
    }
}

# Start service
Write-Host "Starting travel website frontend service..."

# Start service as background process
Start-Process "cmd.exe" -ArgumentList "/c", "npm run dev" -WorkingDirectory "$PWD\$servicePath" -NoNewWindow

# Wait for service to start
Start-Sleep -Seconds 8

# Get the actual port used
$actualPort = Get-FrontendServicePort
if ($actualPort) {
    Write-Host "Travel website frontend service started successfully on port ${actualPort}"
} else {
    Write-Host "Service start failed, please check error messages"
    exit 1
}

# Monitor service status
Write-Host "Starting service monitoring..."
while ($true) {
    Start-Sleep -Seconds 10
    $currentPort = Get-FrontendServicePort
    if (-not $currentPort) {
        Write-Host "Service stopped, restarting..."
        # Restart service
        Start-Process "cmd.exe" -ArgumentList "/c", "npm run dev" -WorkingDirectory "$PWD\$servicePath" -NoNewWindow
        Start-Sleep -Seconds 8
        $restartedPort = Get-FrontendServicePort
        if ($restartedPort) {
            Write-Host "Service restarted successfully on port ${restartedPort}"
            $actualPort = $restartedPort
        } else {
            Write-Host "Service restart failed"
        }
    }
}