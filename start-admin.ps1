# Admin service startup script
# Ensure admin service uses port 3000

$port = 3000
$adminDir = ".\travel-admin"

Write-Host "[Admin] Checking if port $port is occupied..."

# Check if port is occupied
$processes = netstat -ano | findstr ":$port"

if ($processes) {
    Write-Host "[Admin] Port $port is occupied, terminating conflicting processes..."
    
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
            Write-Host "[Admin] Terminated process $processId"
        } catch {
            Write-Host "[Admin] Failed to terminate process $processId"
        }
    }
    
    # Wait for port to be released
    Start-Sleep -Seconds 2
}

Write-Host "[Admin] Starting admin service..."

# Change to admin directory and start service
if (Test-Path $adminDir) {
    Set-Location $adminDir
    npm run dev
} else {
    Write-Host "[Admin] Admin directory does not exist: $adminDir"
    Write-Host "[Admin] Skipping admin service startup"
}