# Cenbonlon Discord AI Bot

An AI-powered Discord bot with message cleanup and multi-source context capabilities.

## Features

### 🎯 AI Commands
- **Ask Anything**: Chat with CenBotlon, an AI with distinct personality and multi-source context
- **Playful Teases**: Generate sass-tastic, attitude-filled teases with teen tones
- **Context-Aware Responses**: Include recent server context in AI responses

### 🌟 New CenBotlon Features
- **Achievement System**: Unlock badges like "First Video Collector", "Music Scientist", "Lore Master"
- **Easter Eggs**: Secret responses to special keywords like "sigma", "ping", "gpt"
- **Reaction Emojis**: Bot reacts to your questions with relevant emojis (📚, 🎵, 🎬)
- **User Memory**: Remembers your conversation topics for continuity

### 🧹 Moderation Commands
- **Cleanup**: Delete multiple messages at once with optional filters
- **Purge**: Delete all messages from a specific user
- **Filter**: Delete messages containing specific text
- **Anti-Spam**: Automatic spam/cooldown detection

### 📊 New Slash Commands
- **/lore** - Get detailed lore about any topic
- **/timeline** - View Ben's content journey across platforms
- **/compare** - Compare Ben's presence across platforms

## Setup

### 1. Create a Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" tab and click "Add Bot"
4. Click "Copy" to copy the bot token - save this for your `.env` file
5. Go to "OAuth2" > "URL Generator"
6. Select the following scopes:
   - `bot`
   - `applications.commands`
7. Under Bot Permissions, select:
   - `View Channel`
   - `Read Message History`
   - `Manage Messages`
8. Use the generated URL to add the bot to your server

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and configure your API keys:

```
TOKEN=your_discord_bot_token_here
LAGUNA_XS_API_KEY=your_laguna_xs_api_key
OPENAI_API_KEY=your_openai_api_key  # Optional alternative
YOUTUBE_API_KEY=your_youtube_api_key  # Optional
TWITTER_BEARER_TOKEN=your_twitter_bearer_token  # Optional
TWITCH_CLIENT_ID=your_twitch_client_id  # Optional
TWITCH_CLIENT_SECRET=your_twitch_client_secret  # Optional
```

### 4. Start the Bot

```bash
npm start
```

### 5. Run the Laguna XS Proxy (Optional)

The proxy server forwards requests to Laguna XS API:

```bash
npm run proxy
```

The proxy runs on port 3001 by default. You can set a custom port with `PORT` env var.

### 6. Deploy to EC2 (Optional)

For production deployment on AWS EC2:

```bash
# SSH into your EC2 instance
ssh ubuntu@your-ec2-ip

# Clone and deploy
git clone https://github.com/cenbonlon-poolside/cenbonlon-discord-ai.git
cd cenbonlon-discord-ai
chmod +x deploy.sh
./deploy.sh
```

Or use the launch script:

```bash
chmod +x ec2-launch.sh
./ec2-launch.sh
```

**EC2 Requirements:**
- Node.js 20+
- npm
- PM2 (installed automatically)
- Discord token in `.env`

**EC2 Ports to Open:**
- SSH (22)
- HTTP (80) - optional for proxy
- Custom TCP (3001) - for proxy health checks

## Commands

### Slash Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/ask <prompt>` | Ask CenBotlon anything | `/ask prompt:"What should I work on today?" [include_context:true]` |
| `/tease [@user]` | Generate a playful tease | `/tease user:@friend topic:"homework"` |
| `/cleanup <amount>` | Delete multiple messages | `/cleanup amount: 10 [user: @user] [contains: text]` |
| `/purge <user>` | Delete all messages from a user | `/purge user:@user [amount:100]` |
| `/filter <text>` | Delete messages containing text | `/filter text:hello [amount:100] [case_sensitive:false]` |
| `/lore <topic>` | Get detailed lore about a topic | `/lore topic:"first video" [deep_dive:true]` |
| `/timeline [platform]` | View content journey | `/timeline platform:youtube` |
| `/compare <topic>` | Compare across platforms | `/compare topic:"music"` |
| `/help` | Show all available commands | `/help` |

### Easter Eggs
Try these secret prompts:
- `ping` - Classic response
- `sigma` - Get the sigma rizz
- `gpt` - AI bot roast
- `cenary` - Special response
- `first video` - The legend

### Achievements
Unlock badges by asking specific questions:
- 🎬 **First Video Collector** - Ask about the first video
- 🎵 **Music Scientist** - Ask about music/songs
- 📚 **Lore Master** - Ask about lore/history
- 🔥 **Trend Spotter** - Ask about trends/current events

## API Keys

### Laguna XS (Primary AI Provider)
1. Go to https://laguna-xs.com
2. Sign up and go to API Keys section
3. Create a new API key

### YouTube Data API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable YouTube Data API v3
4. Create credentials (API Key)

### Twitter/X API
1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Create a Project and App
3. Generate Bearer Token

### Twitch API
1. Go to [Twitch Developer Dashboard](https://dev.twitch.tv/)
2. Create a new application
3. Get Client ID and Client Secret

## Permissions Required

The bot needs the following permissions:
- **View Channels** - To see the channel
- **Read Message History** - To fetch messages for context
- **Manage Messages** - To delete messages
- **Send Messages** - To respond to commands

## Context Sources

The AI can pull context from:
- **Discord**: Recent messages from the current channel
- **YouTube**: Recent videos from configured channels
- **Twitter/X**: Recent tweets from configured accounts
- **Twitch**: Current stream info for configured channels

Enable context in commands with `[include_context:true]`

## License

ISC