# 贡献指南

感谢您对本项目的关注！欢迎任何形式的贡献。

## 如何贡献

### 报告问题

如果您发现了bug或有功能建议：

1. 在GitHub Issues中搜索是否已有相关问题
2. 如果没有，创建新Issue
3. 详细描述问题或建议
4. 提供复现步骤（如果是bug）
5. 附上设备信息、系统版本等

### 提交代码

1. **Fork项目**
   ```bash
   git clone https://github.com/yourusername/baishang-tracker.git
   ```

2. **创建分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **编写代码**
   - 遵循现有代码风格
   - 添加必要的注释
   - 确保代码通过lint检查

4. **测试**
   ```bash
   npm run lint
   npm test
   ```

5. **提交**
   ```bash
   git add .
   git commit -m "feat: 添加新功能描述"
   ```

6. **推送**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **创建Pull Request**
   - 详细描述改动
   - 关联相关Issue
   - 等待代码审查

## 代码规范

### 命名规范

- **文件名**：PascalCase（组件）或camelCase（工具）
- **组件名**：PascalCase
- **函数名**：camelCase
- **常量名**：UPPER_SNAKE_CASE
- **类型名**：PascalCase

### 代码风格

- 使用TypeScript
- 使用函数式组件和Hooks
- 遵循ESLint规则
- 使用Prettier格式化

### 注释规范

```typescript
/**
 * 函数功能描述
 * @param param1 参数说明
 * @returns 返回值说明
 */
```

### Commit规范

使用约定式提交：

- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具相关

## 开发流程

1. 从最新的main分支创建功能分支
2. 开发并测试新功能
3. 提交Pull Request
4. 等待代码审查
5. 根据反馈修改
6. 合并到main分支

## 测试要求

- 新功能需要添加单元测试
- 确保所有测试通过
- 在真机上测试（Android和iOS）

## 文档要求

- 更新README.md（如果需要）
- 更新USER_MANUAL.md（如果添加新功能）
- 添加代码注释
- 更新CHANGELOG.md

## 联系方式

- GitHub Issues
- Email: support@example.com

感谢您的贡献！🎉

