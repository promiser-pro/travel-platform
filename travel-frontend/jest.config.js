// Jest 配置文件
module.exports = {
  // 测试环境
  testEnvironment: 'jsdom',
  // 测试文件匹配模式
  testMatch: [
    '<rootDir>/src/__tests__/**/*.test.js'
  ],
  // 模块名称映射
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  // 测试覆盖率报告
  collectCoverage: true,
  collectCoverageFrom: [
    'src/services/**/*.js',
    'src/utils/**/*.js'
  ],
  // 覆盖率阈值
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
