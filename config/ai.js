/**
 * AI Configuration for Poolside/Laguna XS and other providers
 */

require('dotenv').config();

const config = {
  // Primary AI Provider
  provider: process.env.AI_PROVIDER || 'laguna-xs',
  
  // API Keys
  lagunaXs: {
    apiKey: process.env.LAGUNA_XS_API_KEY,
    baseUrl: process.env.LAGUNA_XS_URL || 'https://inference.poolside.ai/v1'
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-3.5-turbo'
  },
  
  // Content Sources - Cenbonlon Lore
  content: {
    // YouTube Channels
    youtube: [
      { name: '9barcaboy9', url: 'https://www.youtube.com/@9barcaboy9', firstVideo: 'https://www.youtube.com/watch?v=LJzHM9ZlMvc' },
      { name: 'TheRougeBananas', url: 'https://www.youtube.com/@TheRougeBananas' },
      { name: 'cenbonlon', url: 'https://www.youtube.com/@cenbonlon', type: 'twitch-clips' }
    ],
    // Music
    spotify: {
      artistId: '3avWnKRof4xMvr5bW0fPxE',
      url: 'https://open.spotify.com/artist/3avWnKRof4xMvr5bW0fPxE'
    },
    soundcloud: {
      url: 'https://soundcloud.com/cenbonlon'
    },
    // YouNow
    younow: {
      url: 'https://www.younow.com/Ben'
    },
    // X (Twitter)
    x: {
      url: 'https://x.com/cenbonlon',
      username: process.env.X_USERNAME || 'cenbonlon'
    },
    // Instagram & TikTok
    instagram: {
      url: 'https://instagram.com/cenbonlon',
      username: 'cenbonlon'
    },
    tiktok: {
      url: 'https://tiktok.com/@cenbonlon',
      username: 'cenbonlon'
    }
  },
  
  // Context Sources
  context: {
    discord: {
      enabled: true,
      maxMessages: 1000,
      channels: []
    },
    twitch: {
      enabled: !!process.env.TWITCH_CLIENT_ID,
      clientId: process.env.TWITCH_CLIENT_ID,
      clientSecret: process.env.TWITCH_CLIENT_SECRET,
      channel: 'cenbonlon'
    },
    tiktok: {
      enabled: true,
      username: 'cenbonlon'
    }
  },
  
  // Excluded Platforms
  excludedPlatforms: ['linkedin', 'facebook'],
  
  // Bot Behavior
  behavior: {
    teenTones: process.env.TEEN_TONES_ENABLED === 'true',
    funModeProbability: parseFloat(process.env.FUN_MODE_PROBABILITY) || 0.1,
    loreMode: true,
    citeSources: true
  }
};

module.exports = config;