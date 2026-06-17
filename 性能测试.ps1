# Performance Test Script

# Test endpoints
$endpoints = @(
    "http://localhost:8083/api/scenic-spot/list",
    "http://localhost:8083/api/food/list",
    "http://localhost:8083/api/hotel/list",
    "http://localhost:8083/api/route/list"
)

# Test count
$testCount = 5

# Results storage
$results = @()

foreach ($endpoint in $endpoints) {
    Write-Host "Testing endpoint: $endpoint"
    $totalTime = 0
    
    for ($i = 1; $i -le $testCount; $i++) {
        $startTime = Get-Date
        try {
            $response = Invoke-WebRequest -Uri $endpoint -Method GET -UseBasicParsing
            $endTime = Get-Date
            $responseTime = ($endTime - $startTime).TotalMilliseconds
            $totalTime += $responseTime
            Write-Host "  Test $i`: $responseTime ms"
        } catch {
            Write-Host "  Test $i`: Error - $($_.Exception.Message)"
        }
    }
    
    $averageTime = $totalTime / $testCount
    $results += [PSCustomObject]@{ 
        Endpoint = $endpoint
        AverageResponseTime = $averageTime
    }
    
    Write-Host "  Average response time: $averageTime ms"
    Write-Host ""
}

# Output results
Write-Host "===== Performance Test Results ====="
$results | Format-Table -AutoSize

# Check system resource usage
Write-Host ""
Write-Host "===== System Resource Usage ====="
Get-Process | Where-Object { $_.ProcessName -eq "java" } | Select-Object ProcessName, CPU, WorkingSet
