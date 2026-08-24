const axios = require('axios');
const config = require('../config/ai');

class TwitterService {
  constructor() {
    this.bearerToken = config.context?.twitter?.bearerToken || process.env.TWITTER_BEARER_TOKEN;
    this.username = config.context?.twitter?.username || process.env.TWITTER_USERNAME;
  }

  async getUserTweets(username, maxResults = 10) {
    if (!this.bearerToken) return null;

    try {
      // Get user ID
      const userResponse = await axios.get(
        `https://api.twitter.com/2/users/by/username/${username}`,
        { headers: { Authorization: `Bearer ${this.bearerToken}` } }
      );

      const userId = userResponse.data.data.id;

      // Get tweets
      const tweetsResponse = await axios.get(
        `https://api.twitter.com/2/users/${userId}/tweets?max_results=${maxResults}&exclude=retweets,replies&tweet.fields=created_at`,
        { headers: { Authorization: `Bearer ${this.bearerToken}` } }
      );

      return tweetsResponse.data.data?.map(tweet => ({
        text: tweet.text,
        createdAt: tweet.created_at,
        url: `https://twitter.com/${username}/status/${tweet.id}`
      })) || [];
    } catch (error) {
      console.error('Twitter API error:', error.message);
      return null;
    }
  }

  async searchTweets(query, maxResults = 10) {
    if (!this.bearerToken) return null;

    try {
      const response = await axios.get(
        `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(query)}&max_results=${maxResults}`,
        { headers: { Authorization: `Bearer ${this.bearerToken}` } }
      );

      return response.data.data?.map(tweet => tweet.text) || [];
    } catch (error) {
      console.error('Twitter search error:', error.message);
      return null;
    }
  }
}

module.exports = new TwitterService();