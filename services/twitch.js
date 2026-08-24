const axios = require('axios');
const config = require('../config/ai');

class TwitchService {
  constructor() {
    this.clientId = config.context?.twitch?.clientId || process.env.TWITCH_CLIENT_ID;
    this.clientSecret = config.context?.twitch?.clientSecret || process.env.TWITCH_CLIENT_SECRET;
    this.channel = config.context?.twitch?.channel || 'cenbonlon';
    this.token = null;
  }

  async getAccessToken() {
    if (!this.clientId || !this.clientSecret) return null;
    if (this.token) return this.token;

    try {
      const response = await axios.post(
        'https://id.twitch.tv/oauth2/token',
        null,
        {
          params: {
            client_id: this.clientId,
            client_secret: this.clientSecret,
            grant_type: 'client_credentials'
          }
        }
      );

      this.token = response.data.access_token;
      return this.token;
    } catch (error) {
      console.error('Twitch auth error:', error.message);
      return null;
    }
  }

  async getChannelInfo(channelName) {
    const token = await this.getAccessToken();
    if (!token) return null;

    try {
      const response = await axios.get(
        `https://api.twitch.tv/helix/channels?broadcaster_id=${encodeURIComponent(channelName)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Client-Id': this.clientId
          }
        }
      );

      return response.data.data[0];
    } catch (error) {
      console.error('Twitch API error:', error.message);
      return null;
    }
  }

  async getStreamInfo(channelName) {
    const token = await this.getAccessToken();
    if (!token) return null;

    try {
      const response = await axios.get(
        `https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(channelName)}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Client-Id': this.clientId
          }
        }
      );

      return response.data.data[0] || null;
    } catch (error) {
      console.error('Twitch stream error:', error.message);
      return null;
    }
  }
}

module.exports = new TwitchService();