# Cenbonlon Discord AI Bot

An AI-powered Discord bot with message cleanup and multi-source context capabilities.

## Features

### AI Commands
- **Ask Anything**: Chat with an AI that can access your Discord history, YouTube, Twitter, and Twitch data
- **Playful Teases**: Generate sass-tastic, attitude-filled teases with teen tones
- **Context-Aware Responses**: Include recent server context in AI responses

### Cleanup Commands
- **Cleanup**: Delete multiple messages at once with optional filters
- **Purge**: Delete all messages from a specific user
- **Filter**: Delete messages containing specific text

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

## Commands

### Slash Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/ask <prompt>` | Ask the AI anything | `/ask prompt:"What should I work on today?" [include_context:true]` |
| `/tease [@user]` | Generate a playful tease | `/tease user:@friend topic:"homework"` |
| `/cleanup <amount>` | Delete multiple messages | `/cleanup amount: 10 [user: @user] [contains: text]` |
| `/purge <user>` | Delete all messages from a user | `/purge user:@user [amount:100]` |
| `/filter <text>` | Delete messages containing text | `/filter text:hello [amount:100] [case_sensitive:false]` |
| `/help` | Show all available commands | `/help` |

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