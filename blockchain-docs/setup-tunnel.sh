#!/bin/bash

# SSH Tunnel Setup Script for Remote Blockchain Access
# Run this script on your other PC

echo "🚀 Setting up SSH tunnel to MyBlockchain..."

# Configuration
BLOCKCHAIN_HOST="10.10.11.71"
BLOCKCHAIN_USER="admindeb"
LOCAL_PORT="45681"
REMOTE_PORT="45681"

echo "📡 Creating SSH tunnel..."
echo "   Local port: $LOCAL_PORT"
echo "   Remote host: $BLOCKCHAIN_HOST:$REMOTE_PORT"
echo ""

# Test if SSH connection is possible
echo "🔐 Testing SSH connection..."
ssh -o ConnectTimeout=5 -o BatchMode=yes $BLOCKCHAIN_USER@$BLOCKCHAIN_HOST exit
if [ $? -eq 0 ]; then
    echo "✅ SSH connection successful"
else
    echo "❌ SSH connection failed!"
    echo "   Make sure:"
    echo "   - SSH key is set up"
    echo "   - Host $BLOCKCHAIN_HOST is reachable"
    echo "   - User $BLOCKCHAIN_USER exists"
    exit 1
fi

echo ""
echo "🔗 Starting SSH tunnel..."
echo "   Keep this terminal open while working with the blockchain"
echo "   Press Ctrl+C to stop the tunnel"
echo ""

# Create the tunnel
ssh -L $LOCAL_PORT:127.0.0.1:$REMOTE_PORT $BLOCKCHAIN_USER@$BLOCKCHAIN_HOST -N

echo ""
echo "📡 SSH tunnel closed"
