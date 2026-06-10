#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "基础 CRUD API 测试"
echo "========================================="
echo ""

echo "1. 门店 API"
echo "-----------------------------------"
echo "1.1 获取所有门店"
curl -s "${BASE_URL}/api/stores" | jq '.data | length'
echo ""

echo "1.2 获取单个门店"
STORE_ID=$(curl -s "${BASE_URL}/api/stores" | jq -r '.data[0].id')
curl -s "${BASE_URL}/api/stores/${STORE_ID}" | jq .
echo ""

echo "1.3 创建门店"
curl -s -X POST "${BASE_URL}/api/stores" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "新测试门店",
    "code": "NEW-TEST-001",
    "region": "新区域",
    "manager": "新管理员"
  }' | jq .
echo ""

echo "1.4 更新门店"
curl -s -X PUT "${BASE_URL}/api/stores/${STORE_ID}" \
  -H "Content-Type: application/json" \
  -d '{"manager": "更新后的管理员"}' | jq .
echo ""

echo "2. 日计划 API"
echo "-----------------------------------"
echo "2.1 获取所有日计划"
curl -s "${BASE_URL}/api/daily-plans" | jq '.data | length'
echo ""

echo "2.2 按状态筛选"
curl -s "${BASE_URL}/api/daily-plans?status=completed" | jq '.data | length'
echo ""

echo "3. 面团批次 API"
echo "-----------------------------------"
echo "3.1 获取所有面团批次"
curl -s "${BASE_URL}/api/dough-batches" | jq '.data | length'
echo ""

echo "3.2 按状态筛选"
curl -s "${BASE_URL}/api/dough-batches?status=completed" | jq '.data | length'
echo ""

echo "4. 烘焙炉次 API"
echo "-----------------------------------"
echo "4.1 获取所有烘焙炉次"
curl -s "${BASE_URL}/api/baking-batches" | jq '.data | length'
echo ""

echo "4.2 按炉次筛选"
curl -s "${BASE_URL}/api/baking-batches?oven_id=OVEN-01" | jq '.data | length'
echo ""

echo "5. 陈列时段 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/display-periods" | jq '.data | length'
echo ""

echo "6. 销售余量 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/sales-surplus" | jq '.data | length'
echo ""

echo "7. 损耗原因 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/loss-reasons" | jq '.data | length'
echo ""

echo "8. 补货建议 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/replenishments" | jq '.data | length'
echo ""

echo "9. 处理记录 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/processing-records" | jq '.data | length'
echo ""

echo "10. 异常事件 API"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/anomalies" | jq '.data | length'
echo ""

echo "========================================="
echo "CRUD API 测试完成"
echo "========================================="