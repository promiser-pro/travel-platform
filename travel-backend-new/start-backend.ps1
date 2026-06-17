$PORT = 8080

Write-Host "检查端口 $PORT 是否被占用..."
$portInfo = netstat -ano | Select-String ":$PORT" | Select-String "LISTENING"

if ($portInfo) {
    Write-Host "端口 $PORT 已被占用，尝试关闭占用进程..."
    foreach ($line in $portInfo) {
        $processId = $line.ToString().Split()[-1]
        Write-Host "关闭 PID 为 $processId 的进程..."
        try {
            Stop-Process -Id $processId -Force
        } catch {
            Write-Host "关闭进程失败: $_"
        }
    }
    Write-Host "等待 2 秒..."
    Start-Sleep -Seconds 2
}

Write-Host "启动后端服务在端口 $PORT..."
$mavenPath = "..\apache-maven-3.9.12\bin\mvn.cmd"
& "$mavenPath" spring-boot:run