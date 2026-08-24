#!/bin/bash

# Cenbonlon Discord AI Bot - EC2 Launch Script
# This script deploys the bot to AWS EC2

set -e

echo "🚀 Starting Cenbonlon Discord AI Bot on EC2..."

# Install dependencies if not already installed
if ! command -v node &> /dev/null; then
    echo "📦 Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# Install PM2 for process management
if ! command -v pm2 &> /dev/null; then
    echo "📦 Installing PM2..."
    sudo npm install -g pm2
fi

# Install dependencies
echo "📦 Installing npm dependencies..."
npm install

# Start the bot with PM2
echo "🎯 Starting bot with PM2..."
pm2 start index.js --name "cenbonlon-bot" --log logs/bot.log

# Start proxy server
echo "🔗 Starting proxy server..."
pm2 start proxy.js --name "cenbonlon-proxy" --log logs/proxy.log

# Save PM2 processes
pm2 save

# Setup PM2 startup script
pm2 startup

# Configure PM2 to start on boot
pm2 startup | sudo -E bash

# Monitor logs
echo "✅ Bot started successfully!"
echo "📊 PM2 Logs:"
pm2 logs

echo ""
echo "🔗 Access URLs:"
echo "   - Bot: Running on Discord"
echo "   - Proxy: http://localhost:3001"
echo "   - Health Check: curl http://localhost:3001/health"
echo ""
echo "📋 PM2 Commands:"
echo "   pm2 logs              # View logs"
echo "   pm2 restart cenbonlon-bot  # Restart bot"
echo "   pm2 stop cenbonlon-bot     # Stop bot"
echo "   pm2 monit             # Monitor processes"