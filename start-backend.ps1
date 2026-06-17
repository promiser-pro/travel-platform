# Backend service startup script
# Ensure backend service uses port 8080

$port = 8080
$backendDir = ".\travel-backend-new"

Write-Host "[Backend] Checking if port $port is occupied..."

# Check if port is occupied
$processes = netstat -ano | findstr ":$port"

if ($processes) {
    Write-Host "[Backend] Port $port is occupied, terminating conflicting processes..."
    
    # Extract process IDs
    $processIds = $processes | ForEach-Object {
        $parts = $_.Split(' ').Where({ $_ -ne '' })
        $processId = $parts[-1]
        return $processId
    }
    
    # Deduplicate and terminate processes
    $uniqueProcessIds = $processIds | Select-Object -Unique
    foreach ($processId in $uniqueProcessIds) {
        try {
            Stop-Process -Id $processId -Force
            Write-Host "[Backend] Terminated process $processId"
        } catch {
            Write-Host "[Backend] Failed to terminate process $processId"
        }
    }
    
    # Wait for port to be released
    Start-Sleep -Seconds 2
}

Write-Host "[Backend] Starting backend service..."

# Change to backend directory and start service
if (Test-Path $backendDir) {
    Set-Location $backendDir
    & ".\apache-maven-3.9.1\bin\mvn" spring-boot:run
} else {
    Write-Host "[Backend] Backend directory does not exist: $backendDir"
    Write-Host "[Backend] Please check directory path"
}