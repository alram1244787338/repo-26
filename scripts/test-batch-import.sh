#!/bin/bash

BASE_URL="http://localhost:3000"

echo "========================================="
echo "批量导入校验测试"
echo "========================================="
echo ""

echo "1. 批量导入烘焙炉次（正确数据）"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/baking-batches/batch-import" \
  -H "Content-Type: application/json" \
  -d '{
    "batches": [
      {
        "batch_number": "B2025-IMPORT-001",
        "name": "导入测试批次1",
        "oven_id": "OVEN-01",
        "start_time": "2025-05-26 06:00:00",
        "end_time": "2025-05-26 08:00:00",
        "planned_quantity": 100,
        "responsible_person": "张测试"
      },
      {
        "batch_number": "B2025-IMPORT-002",
        "name": "导入测试批次2",
        "oven_id": "OVEN-02",
        "start_time": "2025-05-26 08:00:00",
        "end_time": "2025-05-26 10:00:00",
        "planned_quantity": 150,
        "responsible_person": "李测试"
      }
    ]
  }' | jq .
echo ""

echo "2. 批量导入烘焙炉次（包含错误数据）"
echo "-----------------------------------"
curl -s -X POST "${BASE_URL}/api/domain/baking-batches/batch-import" \
  -H "Content-Type: application/json" \
  -d '{
    "batches": [
      {
        "batch_number": "B2025-IMPORT-003",
        "name": "正常批次",
        "oven_id": "OVEN-03",
        "start_time": "2025-05-26 10:00:00",
        "end_time": "2025-05-26 12:00:00",
        "planned_quantity": 80
      },
      {
        "batch_number": "",
        "name": "空批次号",
        "oven_id": "OVEN-01",
        "start_time": "2025-05-26 10:00:00",
        "end_time": "2025-05-26 12:00:00",
        "planned_quantity": 100
      },
      {
        "batch_number": "B2025-IMPORT-004",
        "name": "时间冲突",
        "oven_id": "OVEN-01",
        "start_time": "2025-05-26 06:00:00",
        "end_time": "2025-05-26 08:00:00",
        "planned_quantity": 100
      }
    ]
  }' | jq .
echo ""

echo "3. 检测资源冲突"
echo "-----------------------------------"
curl -s "${BASE_URL}/api/domain/baking-batches/conflicts/check?oven_id=OVEN-01&start_time=2025-05-26 06:00:00&end_time=2025-05-26 08:00:00" | jq .
echo ""

echo "========================================="
echo "批量导入测试完成"
echo "========================================="