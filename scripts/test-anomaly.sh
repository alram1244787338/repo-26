#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "异常检测领域规则测试"
echo "========================================="
echo ""

echo "1. 热销断档检测"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/anomalies/stockout/detect" \
  -H "Content-Type: application/json" \
  -d '{
    "store_id": "STORE-HD-002",
    "threshold_minutes": 30,
    "time_window_start": "2025-05-25 12:00:00",
    "time_window_end": "2025-05-25 13:30:00",
    "expected_demand": 80
  }' | jq .
echo ""

echo "2. 断档次数计算"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/anomalies/stockout/count" \
  -H "Content-Type: application/json" \
  -d '{
    "daily_plan_id": "plan-id-placeholder",
    "dough_batch_ids": ["batch-1", "batch-2"]
  }' | jq .
echo ""

echo "3. 归档前验证（检测到高优先级异常）"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/anomalies/validate-before-archive" \
  -H "Content-Type: application/json" \
  -d '{
    "anomaly_type": "stockout",
    "store_id": "STORE-HD-002",
    "affected_batch_id": "B2025-004",
    "time_window_start": "2025-05-25 12:00:00",
    "time_window_end": "2025-05-25 13:30:00",
    "responsible_person": "陈静"
  }' | jq .
echo ""

echo "4. 日计划状态流转"
echo "-----------------------------------"
echo "4.1 提交日计划（draft -> submitted）"
curl -s -X POST "${BASE_URL}/api/domain/daily-plans/{plan_id}/status/transition" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "submitted",
    "operator": "张伟"
  }' | jq .
echo ""

echo "4.2 非法流转测试（draft -> closed）"
curl -s -X POST "${BASE_URL}/api/domain/daily-plans/{plan_id}/status/transition" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "closed",
    "operator": "张伟"
  }' | jq .
echo ""

echo "5. 关闭前校验"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/baking-batches/{batch_id}/close-validation" | jq .
echo ""

echo "========================================="
echo "异常检测测试完成"
echo "========================================="