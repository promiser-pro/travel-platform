/**
 * 代码生成器
 * 根据模块配置文件生成对应的代码文件
 */
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import ModuleTypeDetector from './moduleTypeDetector.js';
import ModuleFactory from './moduleFactory.js';

class CodeGenerator {
  /**
   * 生成模块代码
   * @param {string} modulePath - 模块目录路径
   * @returns {Promise<boolean>} 生成是否成功
   */
  static async generateModule(modulePath) {
    try {
      // 读取配置文件
      const configPath = path.join(modulePath, 'config.yaml');
      if (!fs.existsSync(configPath)) {
        console.error(`配置文件不存在: ${configPath}`);
        return false;
      }

      const configContent = fs.readFileSync(configPath, 'utf8');
      const config = yaml.load(configContent);

      // 提取模块名称
      const moduleName = path.basename(modulePath);

      // 增强模块配置
      const enhancedConfig = ModuleTypeDetector.generateModuleConfig(config, moduleName);

      // 生成模块
      const module = ModuleFactory.createModule(enhancedConfig);

      // 创建必要的目录
      this.createDirectories(modulePath);

      // 生成文件
      await this.generateFiles(modulePath, module, enhancedConfig);

      console.log(`模块 ${moduleName} 生成成功！`);
      return true;
    } catch (error) {
      console.error('生成模块失败:', error);
      return false;
    }
  }

  /**
   * 创建必要的目录结构
   * @param {string} modulePath - 模块目录路径
   */
  static createDirectories(modulePath) {
    const dirs = [
      path.join(modulePath, 'components'),
      path.join(modulePath, 'stores'),
      path.join(modulePath, 'api'),
      path.join(modulePath, 'mock')
    ];

    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  /**
   * 生成模块文件
   * @param {string} modulePath - 模块目录路径
   * @param {Object} module - 模块对象
   * @param {Object} config - 模块配置
   */
  static async generateFiles(modulePath, module, config) {
    const moduleName = path.basename(modulePath);
    const camelName = moduleName.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    const storeName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);

    // 生成 Store 文件
    if (module.store) {
      const storePath = path.join(modulePath, 'stores', `${camelName}Store.js`);
      fs.writeFileSync(storePath, module.store);
      console.log(`生成 Store 文件: ${storePath}`);
    }

    // 生成组件文件
    if (module.components) {
      for (const [componentName, componentCode] of Object.entries(module.components)) {
        const componentPath = path.join(modulePath, 'components', `${storeName}${componentName.charAt(0).toUpperCase() + componentName.slice(1)}.vue`);
        fs.writeFileSync(componentPath, componentCode);
        console.log(`生成组件文件: ${componentPath}`);
      }
    }

    // 生成 API 文件
    if (module.api) {
      const apiPath = path.join(modulePath, 'api', `${camelName}Api.js`);
      fs.writeFileSync(apiPath, module.api);
      console.log(`生成 API 文件: ${apiPath}`);
    }

    // 生成模拟数据文件
    if (module.mockData) {
      const mockPath = path.join(modulePath, 'mock', `${camelName}Mock.js`);
      fs.writeFileSync(mockPath, module.mockData);
      console.log(`生成模拟数据文件: ${mockPath}`);
    }

    // 生成模块入口文件
    const indexPath = path.join(modulePath, 'index.js');
    const indexContent = this.generateModuleIndex(moduleName, camelName, storeName, config.type);
    fs.writeFileSync(indexPath, indexContent);
    console.log(`生成模块入口文件: ${indexPath}`);
  }

  /**
   * 生成模块入口文件内容
   * @param {string} moduleName - 模块名称
   * @param {string} camelName - 驼峰命名的模块名称
   * @param {string} storeName - 首字母大写的模块名称
   * @param {string} type - 模块类型
   * @returns {string} 入口文件内容
   */
  static generateModuleIndex(moduleName, camelName, storeName, type) {
    let imports = '';
    let exports = '';

    // 根据模块类型生成不同的导入和导出
    switch (type) {
      case 'static':
        imports = `import { use${storeName}Store } from './stores/${camelName}Store'
import ${storeName}List from './components/${storeName}List.vue'
`;
        exports = `export {
  use${storeName}Store,
  ${storeName}List
};
`;
        break;
      case 'quasi':
        imports = `import { use${storeName}Store } from './stores/${camelName}Store'
import ${storeName}Detail from './components/${storeName}Detail.vue'
`;
        exports = `export {
  use${storeName}Store,
  ${storeName}Detail
};
`;
        break;
      case 'dynamic':
        imports = `import { use${storeName}Store } from './stores/${camelName}Store'
import ${storeName}List from './components/${storeName}List.vue'
`;
        exports = `export {
  use${storeName}Store,
  ${storeName}List
};
`;
        break;
      default:
        imports = `import { use${storeName}Store } from './stores/${camelName}Store'
`;
        exports = `export {
  use${storeName}Store
};
`;
    }

    return `// ${moduleName} 模块入口
${imports}
${exports}`;
  }

  /**
   * 扫描并生成所有模块
   * @param {string} modulesDir - 模块目录
   */
  static async scanAndGenerateModules(modulesDir) {
    try {
      console.log(`扫描模块目录: ${modulesDir}`);
      
      if (!fs.existsSync(modulesDir)) {
        console.error(`模块目录不存在: ${modulesDir}`);
        return;
      }
      
      const items = fs.readdirSync(modulesDir, { withFileTypes: true });
      console.log(`目录内容: ${items.map(item => item.name).join(', ')}`);
      
      const moduleDirs = items
        .filter(dirent => dirent.isDirectory())
        .map(dirent => path.join(modulesDir, dirent.name));
      
      console.log(`找到模块目录: ${moduleDirs.map(dir => path.basename(dir)).join(', ')}`);

      for (const moduleDir of moduleDirs) {
        const configPath = path.join(moduleDir, 'config.yaml');
        console.log(`检查配置文件: ${configPath}`);
        
        if (fs.existsSync(configPath)) {
          console.log(`正在生成模块: ${path.basename(moduleDir)}`);
          await this.generateModule(moduleDir);
        } else {
          console.log(`配置文件不存在: ${configPath}`);
        }
      }

      console.log('所有模块生成完成！');
    } catch (error) {
      console.error('扫描模块失败:', error);
    }
  }
}

// 导出代码生成器
export default CodeGenerator;

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  const modulesDir = path.join(process.cwd(), 'src', 'modules');
  console.log(`开始扫描模块目录: ${modulesDir}`);
  CodeGenerator.scanAndGenerateModules(modulesDir);
}