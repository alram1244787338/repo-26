#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "销售余量追溯测试"
echo "========================================="
echo ""

echo "1. 获取追溯链（按批次）"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/sales-surplus/trace?batch_id=B2025-001&status=normal" | jq .
echo ""

echo "2. 获取追溯链（按时间段）"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/sales-surplus/trace?batch_id=B2025-001&start_date=2025-05-01&end_date=2025-05-31" | jq .
echo ""

echo "========================================="
echo "追溯测试完成"
echo "========================================="