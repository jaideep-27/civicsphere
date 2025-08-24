#!/bin/bash

# Test script to verify blockchain connection
# Run this on your other PC after setting up the tunnel

echo "🧪 Testing MyBlockchain connection..."

RPC_URL="http://localhost:45681/ext/bc/fDjmnK1pyKUGDXW381fbtwBVuuCFUsRqMkpS62TnDv3ZgELNQ/rpc"
EXPECTED_CHAIN_ID="0xa869"

echo "📡 RPC URL: $RPC_URL"
echo ""

# Test 1: Check if port is open
echo "1️⃣ Testing port connectivity..."
timeout 5 bash -c "</dev/tcp/localhost/45681" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✅ Port 45681 is accessible"
else
    echo "❌ Port 45681 is not accessible"
    echo "   Make sure SSH tunnel is running!"
    exit 1
fi

# Test 2: Chain ID check
echo ""
echo "2️⃣ Testing blockchain RPC..."
RESPONSE=$(curl -s -X POST "$RPC_URL" \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' \
    --connect-timeout 10)

if [ $? -eq 0 ] && echo "$RESPONSE" | grep -q "$EXPECTED_CHAIN_ID"; then
    echo "✅ Blockchain RPC is working"
    echo "   Response: $RESPONSE"
else
    echo "❌ Blockchain RPC failed"
    echo "   Response: $RESPONSE"
    exit 1
fi

# Test 3: Block number
echo ""
echo "3️⃣ Getting latest block..."
BLOCK_RESPONSE=$(curl -s -X POST "$RPC_URL" \
    -H "Content-Type: application/json" \
    -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}')

if [ $? -eq 0 ]; then
    echo "✅ Latest block info retrieved"
    echo "   Response: $BLOCK_RESPONSE"
else
    echo "❌ Failed to get block info"
    echo "   Response: $BLOCK_RESPONSE"
fi

# Test 4: Account balance
echo ""
echo "4️⃣ Checking dev account balance..."
DEV_ADDRESS="0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC"
BALANCE_RESPONSE=$(curl -s -X POST "$RPC_URL" \
    -H "Content-Type: application/json" \
    -d "{\"jsonrpc\":\"2.0\",\"method\":\"eth_getBalance\",\"params\":[\"$DEV_ADDRESS\",\"latest\"],\"id\":1}")

if [ $? -eq 0 ]; then
    echo "✅ Account balance retrieved"
    echo "   Response: $BALANCE_RESPONSE"
else
    echo "❌ Failed to get account balance"
    echo "   Response: $BALANCE_RESPONSE"
fi

echo ""
echo "🎉 All tests completed!"
echo ""
echo "📋 Connection Details:"
echo "   RPC URL: $RPC_URL"
echo "   Chain ID: 43113 ($EXPECTED_CHAIN_ID)"
echo "   Dev Address: $DEV_ADDRESS"
echo "   Dev Private Key: 0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027"
echo ""
echo "🚀 Your blockchain is ready for development!"
