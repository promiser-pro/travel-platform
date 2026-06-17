# Start backend API service
$servicePath = "travel-backend-new\target"

# Function to find the port used by the backend service
function Get-BackendServicePort {
    try {
        # Get all java processes
        $javaProcesses = Get-WmiObject Win32_Process | Where-Object {$_.Name -eq "java.exe"}
        
        foreach ($process in $javaProcesses) {
            # Get ports used by this java process
            $ports = netstat -ano | Select-String "LISTENING" | ForEach-Object {
                $parts = $_.Line -split "\s+"
                if ($parts[-1] -eq $process.ProcessId.ToString()) {
                    $port = $parts[1] -split ":" | Select-Object -Last 1
                    return $port
                }
            }
            
            $processPorts = $ports | Where-Object {$_ -ne $null}
            if ($processPorts) {
                return $processPorts | Select-Object -First 1
            }
        }
        return $null
    } catch {
        return $null
    }
}

# Start service
Write-Host "Starting backend API service..."

# Find jar file
$jarFile = Get-ChildItem -Path "$servicePath" -Filter "*.jar" | Select-Object -First 1
if (-not $jarFile) {
    Write-Host "Jar file not found, please make sure backend service is built"
    exit 1
}

# Start service as background process
Start-Process "java" -ArgumentList "-jar", $jarFile.FullName -NoNewWindow

# Wait for service to start
Start-Sleep -Seconds 15

# Get the actual port used
$actualPort = Get-BackendServicePort
if ($actualPort) {
    Write-Host "Backend API service started successfully on port ${actualPort}"
} else {
    Write-Host "Service start failed, please check error messages"
    exit 1
}

# Monitor service status
Write-Host "Starting service monitoring..."
while ($true) {
    Start-Sleep -Seconds 10
    $currentPort = Get-BackendServicePort
    if (-not $currentPort) {
        Write-Host "Service stopped, restarting..."
        # Restart service
        Start-Process "java" -ArgumentList "-jar", $jarFile.FullName -NoNewWindow
        Start-Sleep -Seconds 15
        $restartedPort = Get-BackendServicePort
        if ($restartedPort) {
            Write-Host "Service restarted successfully on port ${restartedPort}"
            $actualPort = $restartedPort
        } else {
            Write-Host "Service restart failed"
        }
    }
}