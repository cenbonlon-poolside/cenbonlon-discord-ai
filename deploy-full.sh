#!/bin/bash

# 🚀 Cenbonlon Discord AI Bot - Full Deploy Script
# Run this on your EC2 instance

# Exit on error
set -e

echo "🚀 Starting Cenbonlon Discord AI Bot deployment..."
echo "=============================================="

# 1. Install system dependencies
echo "📦 Installing system dependencies..."
sudo apt-get update -y
sudo apt-get install -y curl wget git

# 2. Install Node.js 20 LTS
echo "📦 Installing Node.js 20..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# 3. Install PM2 globally
echo "📦 Installing PM2..."
sudo npm install -g pm2

# 4. Create app directory
APP_DIR="/home/ubuntu/cenbonlon-discord"
sudo mkdir -p $APP_DIR
sudo chown -R ubuntu:ubuntu $APP_DIR

# 5. Clone repository
echo "📥 Cloning repository..."
if [ -d "$APP_DIR" ]; then
    cd $APP_DIR
    git pull origin main
else
    cd /home/ubuntu
    git clone https://github.com/cenbonlon-poolside/cenbonlon-discord-ai.git
    cd cenbonlon-discord-ai
fi

# 6. Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install --production

# 7. Create .env file with tokens
echo "🔐 Setting up environment variables..."
cat > .env << 'EOF'
# Discord Bot Token (replace TOKEN_HERE with your actual token)
TOKEN=TOKEN_HERE

# Laguna XS API (replace with your key)
LAGUNA_XS_API_KEY=LAGUNA_KEY_HERE
LAGUNA_XS_URL=https://inference.poolside.ai/v1

# Optional
OPENAI_API_KEY=
TEEN_TONES_ENABLED=true
FUN_MODE_PROBABILITY=0.1
EOF

echo "⚠️  Please edit .env file with your actual tokens:"
echo "   nano .env"
echo "then re-run: npm start"

# 8. Create logs directory
mkdir -p logs

# 9. Stop existing processes
echo "🛑 Stopping existing processes..."
pm2 stop cenbonlon-bot 2>/dev/null || true
pm2 stop cenbonlon-proxy 2>/dev/null || true

# 10. Start the bot
echo "🎯 Starting Cenbonlon bot..."
pm2 start index.js --name "cenbonlon-bot" --log logs/bot.log --max-memory-restart 512M

# 11. Start proxy
echo "🔗 Starting Laguna XS proxy..."
pm2 start proxy.js --name "cenbonlon-proxy" --log logs/proxy.log --max-memory-restart 256M

# 12. Save PM2 configuration
pm2 save

# 13. Setup startup script
echo "⚙️  Setting up auto-restart..."
pm2 startup | sudo -E bash 2>/dev/null || true

# 14. Wait and verify
sleep 5
echo ""
echo "=============================================="
echo "✅ DEPLOYMENT COMPLETE!"
echo "=============================================="
pm2 status
echo ""
echo "🔗 Testing proxy..."
curl -s http://localhost:3001/health || echo "Proxy not responding yet"
echo ""
echo ""
echo "📊 Useful commands:"
echo "   pm2 logs                 # View logs"
echo "   pm2 restart cenbonlon-bot # Restart bot"
echo "   pm2 stop cenbonlon-bot    # Stop bot"
echo "   pm2 monit                 # Monitor processes"
echo ""
echo "🎉 CenBotlon is live on Discord!"