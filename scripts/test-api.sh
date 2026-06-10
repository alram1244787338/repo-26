#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "烘焙日计划损耗批量导入校验服务 - HTTP 测试"
echo "========================================="
echo ""

echo "1. 健康检查"
echo "-----------------------------------"
curl -s "${BASE_URL}/health" | jq .
echo ""

echo "2. 获取所有门店"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/stores" | jq .
echo ""

echo "3. 创建门店"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/stores" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试门店",
    "code": "TEST-001",
    "region": "测试区域",
    "manager": "测试管理员"
  }' | jq .
echo ""

echo "4. 获取所有日计划"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/daily-plans" | jq .
echo ""

echo "5. 获取日计划统计"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/daily-plans/stats/summary" | jq .
echo ""

echo "6. 获取所有面团批次"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/dough-batches" | jq .
echo ""

echo "7. 获取所有烘焙炉次"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/baking-batches" | jq .
echo ""

echo "8. 获取所有异常事件"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/anomalies" | jq .
echo ""

echo "9. 获取异常统计"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/anomalies/stats/summary" | jq .
echo ""

echo "10. 获取销售余量追溯链（示例batch_id）"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/sales-surplus/trace?batch_id=test-batch-id" | jq .
echo ""

echo "11. 统计聚合"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/aggregate?date=2025-05-25" | jq .
echo ""

echo "12. 归档快照"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/archive-snapshot?date=2025-05-25" | jq .
echo ""

echo "========================================="
echo "测试完成"
echo "========================================="