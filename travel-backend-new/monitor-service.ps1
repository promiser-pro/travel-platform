# 监控后端服务脚本

# 配置参数
$serviceName = "TravelBackendService"
$jarPath = "d:\毕业设计\旅游\travel-backend-new\target\travel-backend-new-1.0.0.jar"
$logFile = "d:\毕业设计\旅游\travel-backend-new\monitor.log"
$checkInterval = 30 # 检查间隔（秒）
$maxRestartAttempts = 3 # 最大重启尝试次数
$restartInterval = 60 # 重启间隔（秒）

# 日志函数
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $logFile -Value $logEntry
}

# 检查服务是否运行
function Test-ServiceRunning {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8084/api/health" -Method GET -TimeoutSec 10
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# 启动服务
function Start-Service {
    Write-Log "启动后端服务..."
    try {
        # 在新进程中启动服务
        $process = Start-Process java -ArgumentList "-jar", $jarPath -WorkingDirectory "d:\毕业设计\旅游\travel-backend-new" -PassThru -NoNewWindow
        Write-Log "服务已启动，进程ID: $($process.Id)"
        return $process
    } catch {
        Write-Log "启动服务失败: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

# 监控主循环
Write-Log "启动服务监控..."
$restartCount = 0
$lastRestartTime = Get-Date

while ($true) {
    try {
        if (Test-ServiceRunning) {
            Write-Log "服务运行正常"
            $restartCount = 0 # 重置重启计数
        } else {
            Write-Log "服务未运行，尝试启动..." "WARNING"
            
            # 检查重启次数
            if ($restartCount -lt $maxRestartAttempts) {
                # 检查上次重启时间
                $currentTime = Get-Date
                if (($currentTime - $lastRestartTime).TotalSeconds -ge $restartInterval) {
                    $process = Start-Service
                    if ($process) {
                        $restartCount++
                        $lastRestartTime = $currentTime
                        Write-Log "服务启动成功，重启计数: $restartCount"
                    } else {
                        Write-Log "服务启动失败" "ERROR"
                    }
                } else {
                    Write-Log "重启间隔未到，等待..." "WARNING"
                }
            } else {
                Write-Log "达到最大重启次数，发送告警..." "ERROR"
                # 这里可以添加告警逻辑，如发送邮件或短信
            }
        }
    } catch {
        Write-Log "监控脚本错误: $($_.Exception.Message)" "ERROR"
    }
    
    # 等待下一次检查
    Start-Sleep -Seconds $checkInterval
}