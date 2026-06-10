# 烘焙日计划损耗批量导入校验服务

## 项目简介

烘焙连锁门店日计划与余量损耗复盘运营中，门店店长、烘焙师、区域运营需要把门店日计划、面团批次、烘焙炉次、陈列时段、销售余量沉淀为可计算、可追溯、可复核的 REST API，重点处理热销断档、余量过高、炉次延误。

**项目定位**：领域规则 API 服务，重点是面向销售余量、炉次延误和计划命中率的批量校验、归档和聚合。

## 技术栈

- **运行时**: Node.js >= 18.0.0
- **框架**: Express.js
- **语言**: TypeScript
- **数据库**: SQLite (better-sqlite3)
- **验证**: Joi

## 安装依赖

```bash
npm install
```

## 初始化数据库

```bash
# 初始化数据库结构
npm run dev

# 或手动运行
npx ts-node src/scripts/resetDatabase.ts
```

## 导入种子数据

```bash
npm run seed
```

种子数据包含：
- 8 家门店
- 8 个面团批次
- 5 个烘焙炉次
- 4 个陈列时段
- 8 条销售余量记录
- 6 条损耗原因
- 5 条补货建议
- 5 条处理记录
- 5 条异常事件

## 启动服务

```bash
# 开发模式（热重载）
npm run dev

# 生产模式
npm run build
npm start
```

服务启动后访问：`http://localhost:3000`

## API 文档

### 健康检查

```bash
GET /health
```

### 基础 REST API

| 资源 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 门店 | GET | /api/stores | 获取所有门店 |
| 门店 | GET | /api/stores/:id | 获取单个门店 |
| 门店 | POST | /api/stores | 创建门店 |
| 门店 | PUT | /api/stores/:id | 更新门店 |
| 门店 | DELETE | /api/stores/:id | 删除门店 |
| 日计划 | GET | /api/daily-plans | 获取所有日计划 |
| 日计划 | GET | /api/daily-plans/:id | 获取单个日计划 |
| 日计划 | POST | /api/daily-plans | 创建日计划 |
| 日计划 | PUT | /api/daily-plans/:id | 更新日计划 |
| 日计划 | GET | /api/daily-plans/stats/summary | 日计划统计 |
| 面团批次 | GET | /api/dough-batches | 获取所有面团批次 |
| 面团批次 | GET | /api/dough-batches/:id | 获取单个面团批次 |
| 面团批次 | POST | /api/dough-batches | 创建面团批次 |
| 面团批次 | PUT | /api/dough-batches/:id | 更新面团批次 |
| 烘焙炉次 | GET | /api/baking-batches | 获取所有烘焙炉次 |
| 烘焙炉次 | GET | /api/baking-batches/:id | 获取单个烘焙炉次 |
| 烘焙炉次 | POST | /api/baking-batches | 创建烘焙炉次 |
| 烘焙炉次 | PUT | /api/baking-batches/:id | 更新烘焙炉次 |
| 烘焙炉次 | GET | /api/baking-batches/conflicts/check | 检查资源冲突 |
| 烘焙炉次 | GET | /api/baking-batches/slots/available | 获取可用时段 |
| 陈列时段 | GET | /api/display-periods | 获取所有陈列时段 |
| 陈列时段 | POST | /api/display-periods | 创建陈列时段 |
| 陈列时段 | PUT | /api/display-periods/:id | 更新陈列时段 |
| 销售余量 | GET | /api/sales-surplus | 获取所有销售余量 |
| 销售余量 | POST | /api/sales-surplus | 创建销售余量 |
| 销售余量 | PUT | /api/sales-surplus/:id | 更新销售余量 |
| 损耗原因 | GET | /api/loss-reasons | 获取所有损耗原因 |
| 损耗原因 | POST | /api/loss-reasons | 创建损耗原因 |
| 补货建议 | GET | /api/replenishments | 获取所有补货建议 |
| 补货建议 | POST | /api/replenishments | 创建补货建议 |
| 处理记录 | GET | /api/processing-records | 获取所有处理记录 |
| 处理记录 | GET | /api/processing-records/entity/:type/:id | 获取实体历史 |
| 异常事件 | GET | /api/anomalies | 获取所有异常事件 |
| 异常事件 | POST | /api/anomalies | 创建异常事件 |
| 异常事件 | PUT | /api/anomalies/:id | 更新异常事件 |
| 异常事件 | POST | /api/anomalies/:id/close | 关闭异常事件 |
| 异常事件 | GET | /api/anomalies/stats/summary | 异常统计 |

### 领域规则 API

| 功能 | 方法 | 端点 | 描述 |
|------|------|------|------|
| 日计划状态流转 | POST | /api/domain/daily-plans/:id/status/transition | 状态变更（带校验） |
| 状态历史 | GET | /api/domain/daily-plans/:id/status/history | 获取状态变更历史 |
| 批量导入校验 | POST | /api/domain/baking-batches/batch-import | 批量导入烘焙炉次 |
| 关闭前校验 | GET | /api/domain/baking-batches/:id/close-validation | 校验是否可关闭 |
| 热销断档检测 | POST | /api/domain/anomalies/stockout/detect | 检测断档风险 |
| 断档次数计算 | POST | /api/domain/anomalies/stockout/count | 加权计算断档分数 |
| 归档前验证 | POST | /api/domain/anomalies/validate-before-archive | 验证是否可归档 |
| 销售追溯 | GET | /api/domain/sales-surplus/trace | 追溯供应链路 |
| 统计聚合 | GET | /api/domain/statistics/aggregate | 按条件聚合统计 |
| 批量重算 | POST | /api/domain/statistics/recalculate | 重新计算统计 |
| 归档快照 | GET | /api/domain/statistics/archive-snapshot | 生成归档快照 |

## 运行测试

```bash
# 运行所有测试
npm test

# 运行测试并查看覆盖率
npm test -- --coverage
```

## HTTP 测试脚本

```bash
# 给脚本添加执行权限
chmod +x scripts/*.sh

# 基础 API 测试
./scripts/test-api.sh

# CRUD 测试
./scripts/test-crud.sh

# 批量导入测试
./scripts/test-batch-import.sh

# 异常检测测试
./scripts/test-anomaly.sh

# 追溯测试
./scripts/test-trace.sh

# 统计聚合测试
./scripts/test-statistics.sh
```

## 环境变量

创建 `.env` 文件：

```env
PORT=3000
DB_PATH=./data/bakery.db
STOCKOUT_THRESHOLD=30
TIME_WINDOW_MINUTES=60
HIGH_PRIORITY_ANOMALY=true
MAX_RETRY_ATTEMPTS=3
CORS_ORIGIN=*
NODE_ENV=development
```

## 核心领域规则

### 1. 热销断档高优先级异常生成
当热销断档出现且持续超过配置阈值时，系统必须生成高优先级异常，并禁止直接归档。

### 2. 断档次数加权计算
断档次数根据门店日计划状态、面团批次完整性、编制日生产计划准时情况和异常次数加权计算。

### 3. 关闭前校验
调整炉次时段完成前不能进入最终关闭状态，若存在余量过高必须先生成复核任务。

### 4. 资源冲突检测
同一烘焙炉次在同一时间窗口内不能重复占用关键资源，冲突时给出替代建议。

### 5. 损耗率变化来源拆分
统计页必须能解释损耗率变化来源，拆分为正常、异常、超时和人工调整四类。

## 数据库重置

```bash
npm run reset-db
```
