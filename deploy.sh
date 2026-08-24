#!/bin/bash

# Deploy script for Cenbonlon Discord AI Bot on EC2
# Run this script on your EC2 instance

set -e

APP_DIR="/home/ubuntu/cenbonlon-discord"

echo "🚀 Deploying Cenbonlon Discord AI Bot..."

# Clone or update the repository
if [ -d "$APP_DIR" ]; then
    echo "📥 Updating existing repository..."
    cd $APP_DIR
    git pull origin main
else
    echo "📥 Cloning repository..."
    git clone https://github.com/cenbonlon-poolside/cenbonlon-discord-ai.git $APP_DIR
    cd $APP_DIR
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install --production

# Create logs directory
mkdir -p logs

# Stop existing services
echo "🛑 Stopping existing services..."
pm2 stop cenbonlon-bot 2>/dev/null || true
pm2 stop cenbonlon-proxy 2>/dev/null || true

# Start the bot
echo "🎯 Starting bot..."
pm2 start index.js --name "cenbonlon-bot" --log logs/bot.log --max-memory-restart 512M

# Start proxy
echo "🔗 Starting proxy..."
pm2 start proxy.js --name "cenbonlon-proxy" --log logs/proxy.log --max-memory-restart 256M

# Save PM2
pm2 save

# Setup startup
pm2 startup | sudo -E bash 2>/dev/null || true

# Wait and check
sleep 3
pm2 status

echo ""
echo "✅ Deployment complete!"
echo "📊 Bot logs: pm2 logs cenbonlon-bot"
echo "📊 Proxy logs: pm2 logs cenbonlon-proxy"
echo ""
echo "🔗 Test proxy: curl http://localhost:3001/health"