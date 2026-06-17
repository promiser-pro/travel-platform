# 监控服务状态并自动重启

function Check-Service {
    param (
        [string]$port,
        [string]$serviceName,
        [string]$startCommand
    )
    
    $status = netstat -ano | findstr ":$port"
    if ($status) {
        Write-Host "$serviceName 正在运行 (端口 $port)"
        return $true
    } else {
        Write-Host "$serviceName 未运行，正在启动..."
        Invoke-Expression $startCommand
        Start-Sleep -Seconds 5
        $status = netstat -ano | findstr ":$port"
        if ($status) {
            Write-Host "$serviceName 已成功启动"
            return $true
        } else {
            Write-Host "$serviceName 启动失败"
            return $false
        }
    }
}

# 启动命令
$backendStart = "Start-Process -FilePath 'javaw' -ArgumentList '-jar', 'travel-backend-new\target\travel-backend-1.0-SNAPSHOT.jar' -WindowStyle Hidden -WorkingDirectory 'D:\毕业设计\旅游'"
$frontendStart = "Start-Process -FilePath 'npm' -ArgumentList 'run', 'dev' -WorkingDirectory 'D:\毕业设计\旅游\travel-frontend' -WindowStyle Minimized"
$adminStart = "Start-Process -FilePath 'npm' -ArgumentList 'run', 'dev' -WorkingDirectory 'D:\毕业设计\旅游\travel-admin' -WindowStyle Minimized"

# 监控循环
while ($true) {
    Write-Host "`n开始检查服务状态..."
    Check-Service -port "54093" -serviceName "后端服务" -startCommand $backendStart
    Check-Service -port "62902" -serviceName "前端服务" -startCommand $frontendStart
    Check-Service -port "54279" -serviceName "后台服务" -startCommand $adminStart
    Write-Host "检查完成，5分钟后再次检查..."
    Start-Sleep -Seconds 300
}
