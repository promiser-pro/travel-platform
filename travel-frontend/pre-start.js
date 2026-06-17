import { execSync } from 'child_process';
import net from 'net';
import http from 'http';

const TARGET_PORT = 3001;
const EXPECTED_SERVICE = 'Vite';

// 检测端口是否被占用
function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
      .once('error', (err) => {
        if (err.code === 'EADDRINUSE') resolve(true);
        else resolve(false);
      })
      .once('listening', () => {
        server.close();
        resolve(false);
      })
      .listen(port);
  });
}

// 获取占用端口的进程 PID（跨平台）
function getProcessIdByPort(port) {
  try {
    let cmd;
    if (process.platform === 'win32') {
      cmd = `netstat -ano | findstr :${port} | findstr LISTENING`;
      const output = execSync(cmd, { encoding: 'utf8' });
      const match = output.match(/\s+(\d+)\s*$/m);
      if (match) return parseInt(match[1], 10);
    } else {
      cmd = `lsof -i :${port} -t`;
      const output = execSync(cmd, { encoding: 'utf8' }).trim();
      if (output) return parseInt(output, 10);
    }
  } catch (e) {
    return null;
  }
  return null;
}

// 检测进程是否为前端服务（通过进程名或发送 HTTP 请求验证响应特征）
async function isFrontendService(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // 检查响应中是否包含 Vite 或 Vue 特征
        if (data.includes('vite') || data.includes('__vite') || data.includes('vue')) {
          resolve(true);
        } else {
          resolve(false);
        }
      });
    });
    req.on('error', () => resolve(false));
    req.setTimeout(2000, () => resolve(false));
  });
}

// 杀掉指定 PID 的进程
function killProcess(pid) {
  try {
    if (process.platform === 'win32') {
      execSync(`taskkill /F /PID ${pid}`);
    } else {
      execSync(`kill -9 ${pid}`);
    }
    console.log(`已终止进程 PID: ${pid}`);
  } catch (e) {
    console.error(`终止进程失败: ${e.message}`);
  }
}

async function main() {
  const inUse = await isPortInUse(TARGET_PORT);
  if (!inUse) {
    console.log(`端口 ${TARGET_PORT} 空闲，可以直接启动。`);
    return;
  }

  console.log(`端口 ${TARGET_PORT} 已被占用，正在检测...`);
  const pid = getProcessIdByPort(TARGET_PORT);
  if (!pid) {
    console.error(`无法获取占用进程的 PID，请手动检查端口 ${TARGET_PORT}`);
    process.exit(1);
  }

  const isFrontend = await isFrontendService(TARGET_PORT);
  if (isFrontend) {
    console.log(`端口 ${TARGET_PORT} 已运行前端服务，将直接复用（不重启）。`);
    console.log(`请确认前端服务已在运行，如需重启请手动停止。`);
    process.exit(0);
  } else {
    console.log(`端口 ${TARGET_PORT} 被非前端服务占用 (PID: ${pid})，将终止该进程。`);
    killProcess(pid);
    // 等待进程完全退出
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`现在端口 ${TARGET_PORT} 已释放，可以启动前端服务。`);
  }
}

main().catch(console.error);