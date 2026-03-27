#!/bin/bash

# API Test Script for Waste Management Project
# Usage: bash api-test.sh

API_URL="http://localhost:5000/api"

echo "🧪 Starting API Tests..."
echo "================================"

# Test 1: Health Check
echo -e "\n📋 Test 1: Health Check"
curl -s -X GET "$API_URL/health" | jq .

# Test 2: Sign Up
echo -e "\n\n📋 Test 2: Sign Up"
curl -s -X POST "$API_URL/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }' | jq .

# Test 3: Sign In
echo -e "\n\n📋 Test 3: Sign In"
SIGNIN_RESPONSE=$(curl -s -X POST "$API_URL/signin" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

echo $SIGNIN_RESPONSE | jq .
USER_ID=$(echo $SIGNIN_RESPONSE | jq -r '.user.id')

# Test 4: Create Pickup
echo -e "\n\n📋 Test 4: Create Pickup Request"
PICKUP_RESPONSE=$(curl -s -X POST "$API_URL/pickups" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $USER_ID,
    \"type\": \"organic\",
    \"date\": \"2026-04-15\",
    \"notes\": \"Please ring the doorbell\"
  }")

echo $PICKUP_RESPONSE | jq .

# Test 5: Get Pickups
echo -e "\n\n📋 Test 5: Get User Pickups"
curl -s -X GET "$API_URL/pickups/$USER_ID" | jq .

# Test 6: Create Complaint
echo -e "\n\n📋 Test 6: Create Complaint"
COMPLAINT_RESPONSE=$(curl -s -X POST "$API_URL/complaints" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": $USER_ID,
    \"type\": \"missed-pickup\",
    \"details\": \"Garbage was not picked up on the scheduled date\"
  }")

echo $COMPLAINT_RESPONSE | jq .

# Test 7: Get Complaints
echo -e "\n\n📋 Test 7: Get User Complaints"
curl -s -X GET "$API_URL/complaints/$USER_ID" | jq .

# Test 8: Forgot Password
echo -e "\n\n📋 Test 8: Forgot Password"
curl -s -X POST "$API_URL/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }' | jq .

echo -e "\n\n✅ All tests completed!"