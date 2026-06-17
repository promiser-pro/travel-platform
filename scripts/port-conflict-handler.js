// 端口冲突处理脚本
// 检测并终止占用指定端口的进程

const { execSync } = require('child_process');

/**
 * 检测并处理端口冲突
 * @param {number} port - 要检测的端口
 * @returns {boolean} - 处理是否成功
 */
function handlePortConflict(port) {
  try {
    console.log(`检测端口 ${port} 是否被占用...`);
    
    // 在Windows上使用netstat命令检测端口占用
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    
    if (output) {
      console.log(`端口 ${port} 已被占用，正在查找占用进程...`);
      
      // 提取PID
      const lines = output.trim().split('\n');
      const pids = new Set();
      
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && !isNaN(pid)) {
          pids.add(pid);
        }
      });
      
      // 终止占用端口的进程
      pids.forEach(pid => {
        try {
          console.log(`终止占用端口 ${port} 的进程 ${pid}...`);
          execSync(`taskkill /PID ${pid} /F`);
          console.log(`进程 ${pid} 已成功终止`);
        } catch (error) {
          console.error(`终止进程 ${pid} 失败: ${error.message}`);
        }
      });
      
      return true;
    } else {
      console.log(`端口 ${port} 未被占用`);
      return true;
    }
  } catch (error) {
    // 如果没有找到占用端口的进程，netstat命令会返回错误，这是正常的
    if (error.message.includes('命令执行失败')) {
      console.log(`端口 ${port} 未被占用`);
      return true;
    }
    console.error(`处理端口冲突时出错: ${error.message}`);
    return false;
  }
}

// 导出函数
module.exports = handlePortConflict;