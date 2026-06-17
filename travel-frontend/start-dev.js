#!/usr/bin/env node

import { execSync, spawn } from 'child_process';
import os from 'os';
import readline from 'readline';

// 配置端口
const PRIMARY_PORT = 3001;
const BACKUP_PORT = 2006;

// 检查端口是否被占用
function checkPort(port) {
  try {
    const platform = os.platform();
    let command;
    
    if (platform === 'win32') {
      // Windows系统
      command = `netstat -ano | findstr :${port}`;
    } else {
      // macOS/Linux系统
      command = `lsof -i :${port}`;
    }
    
    execSync(command, { stdio: 'ignore' });
    return true; // 端口被占用
  } catch (error) {
    return false; // 端口未被占用
  }
}

// 获取占用端口的进程ID
function getProcessId(port) {
  try {
    const platform = os.platform();
    
    if (platform === 'win32') {
      // Windows系统
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      // 尝试多种匹配模式
      const pidMatch = output.match(/LISTENING\s+(\d+)/) || output.match(/\s+(\d+)$/m);
      return pidMatch ? pidMatch[1] : null;
    } else {
      // macOS/Linux系统
      const output = execSync(`lsof -i :${port}`, { encoding: 'utf8' });
      const pidMatch = output.match(/\s+(\d+)\s+/);
      return pidMatch ? pidMatch[1] : null;
    }
  } catch (error) {
    console.error('获取进程ID失败:', error);
    return null;
  }
}

// 尝试关闭占用端口的进程
function tryCloseProcess(port) {
  try {
    const pid = getProcessId(port);
    
    if (pid) {
      // 如果获取到了进程ID，使用taskkill关闭
      const platform = os.platform();
      
      if (platform === 'win32') {
        // Windows系统
        execSync(`taskkill /F /PID ${pid}`);
      } else {
        // macOS/Linux系统
        execSync(`kill -9 ${pid}`);
      }
      return true;
    } else {
      // 如果没有获取到进程ID，尝试使用其他方法
      console.log('尝试使用其他方法关闭占用端口的进程...');
      
      if (os.platform() === 'win32') {
        // Windows系统：尝试使用netstat和taskkill的组合
        try {
          const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
          // 尝试从输出中提取所有可能的PID
          const lines = output.split('\n');
          for (const line of lines) {
            if (line.includes('LISTENING')) {
              const parts = line.trim().split(/\s+/);
              const pid = parts[parts.length - 1];
              if (pid && !isNaN(pid)) {
                execSync(`taskkill /F /PID ${pid}`);
                return true;
              }
            }
          }
        } catch (error) {
          console.error('关闭进程失败:', error);
        }
      }
      return false;
    }
  } catch (error) {
    console.error('关闭进程失败:', error);
    return false;
  }
}

// 启动Vite开发服务器
function startVite(port) {
  console.log(`启动Vite开发服务器，使用端口 ${port}...`);
  
  // 检查npm是否可用
  try {
    execSync('npm --version', { stdio: 'ignore' });
  } catch (error) {
    console.error('错误: 无法找到npm命令，请确保Node.js已正确安装');
    console.error('请按照以下步骤操作:');
    console.error('1. 安装Node.js: https://nodejs.org/');
    console.error('2. 重新打开终端');
    console.error('3. 再次尝试运行启动脚本');
    process.exit(1);
  }
  
  // 构建vite命令参数
  const viteArgs = ['--port', port.toString()];
  
  try {
    // 直接使用npm run dev命令
    console.log('使用 npm run dev 启动开发服务器...');
    
    // 设置环境变量
    const env = {
      ...process.env,
      VITE_PORT: port.toString()
    };
    
    // 执行npm命令
    const child = spawn('npm', ['run', 'dev'], {
      stdio: 'inherit',
      env: env,
      shell: true // 使用shell来执行命令，确保环境变量正确传递
    });
    
    child.on('error', (error) => {
      console.error('启动开发服务器失败:', error);
      console.log('尝试直接使用vite命令...');
      
      // 尝试直接使用vite命令
      try {
        const viteChild = spawn('npx', ['vite', ...viteArgs], {
          stdio: 'inherit',
          shell: true
        });
        
        viteChild.on('error', (viteError) => {
          console.error('启动vite失败:', viteError);
          console.log('请尝试手动启动开发服务器:');
          console.log(`  npm run dev -- --port ${port}`);
        });
      } catch (viteError) {
        console.error('启动vite失败:', viteError);
        console.log('请尝试手动启动开发服务器:');
        console.log(`  npm run dev -- --port ${port}`);
      }
    });
    
    return child;
  } catch (error) {
    console.error('启动开发服务器失败:', error);
    console.log('请尝试手动启动开发服务器:');
    console.log(`  npm run dev -- --port ${port}`);
    return null;
  }
}

// 主函数
async function main() {
  console.log('=== 前端开发服务器启动脚本 ===');
  console.log(`主端口: ${PRIMARY_PORT}`);
  console.log(`备用端口: ${BACKUP_PORT}`);
  console.log('==============================\n');
  
  // 检查主端口
  if (!checkPort(PRIMARY_PORT)) {
    console.log(`端口 ${PRIMARY_PORT} 可用，启动Vite服务器...`);
    startVite(PRIMARY_PORT);
    return;
  }
  
  // 端口被占用
  console.log(`端口 ${PRIMARY_PORT} 已被占用！`);
  const pid = getProcessId(PRIMARY_PORT);
  console.log(`占用进程ID: ${pid || '无法获取'}`);
  
  // 自动尝试关闭占用进程
  console.log('尝试关闭占用进程...');
  const success = tryCloseProcess(PRIMARY_PORT);
  
  if (success) {
    console.log(`成功关闭占用端口 ${PRIMARY_PORT} 的进程`);
    console.log(`启动Vite服务器，使用端口 ${PRIMARY_PORT}...`);
    startVite(PRIMARY_PORT);
  } else {
    console.log(`无法关闭占用端口 ${PRIMARY_PORT} 的进程`);
    console.log(`使用备用端口 ${BACKUP_PORT} 启动Vite服务器...`);
    startVite(BACKUP_PORT);
  }
}

// 执行主函数
main().catch((error) => {
  console.error('启动脚本出错:', error);
  process.exit(1);
});
