#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "统计聚合测试"
echo "========================================="
echo ""

echo "1. 按日期统计聚合"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/aggregate?date=2025-05-25" | jq .
echo ""

echo "2. 按日期范围统计"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/aggregate?start_date=2025-05-01&end_date=2025-05-31" | jq .
echo ""

echo "3. 按状态统计"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/aggregate?status=open" | jq .
echo ""

echo "4. 按异常类型统计"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/aggregate?anomaly_type=stockout" | jq .
echo ""

echo "5. 归档快照"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/statistics/archive-snapshot?date=2025-05-25" | jq .
echo ""

echo "6. 批量重算"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/statistics/recalculate" \
  -H "Content-Type: application/json" \
  -d '{
    "entity_type": "daily_plan",
    "entity_ids": ["id1", "id2", "id3"]
  }' | jq .
echo ""

echo "========================================="
echo "统计聚合测试完成"
echo "========================================="