# Frontend service startup script
# Ensure frontend service uses port 3001

$port = 3001
$frontendDir = ".\travel-frontend"

Write-Host "[Frontend] Checking if port $port is occupied..."

# Check if port is occupied
$processes = netstat -ano | findstr ":$port"

if ($processes) {
    Write-Host "[Frontend] Port $port is occupied, terminating conflicting processes..."
    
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
            Write-Host "[Frontend] Terminated process $processId"
        } catch {
            Write-Host "[Frontend] Failed to terminate process $processId"
        }
    }
    
    # Wait for port to be released
    Start-Sleep -Seconds 2
}

Write-Host "[Frontend] Starting frontend service..."

# Change to frontend directory and start service
if (Test-Path $frontendDir) {
    Set-Location $frontendDir
    npm run dev
} else {
    Write-Host "[Frontend] Frontend directory does not exist: $frontendDir"
    Write-Host "[Frontend] Please check directory path"
}