const axios = require('axios');
const config = require('../config/ai');

class YouTubeService {
  constructor() {
    this.apiKey = config.context?.youtube?.apiKey || process.env.YOUTUBE_API_KEY;
    this.baseUrl = 'https://www.googleapis.com/youtube/v3';
  }

  async getChannelVideos(channelId, maxResults = 5) {
    if (!this.apiKey) return null;

    try {
      // First get channel info
      const channelResponse = await axios.get(
        `${this.baseUrl}/channels?part=snippet,contentDetails&ids=channelId&key=${this.apiKey}`,
        { params: { id: channelId } }
      );

      if (!channelResponse.data.items?.length) return null;

      const uploadsPlaylistId = channelResponse.data.items[0].contentDetails.relatedPlaylists.uploads;

      // Get recent videos
      const videosResponse = await axios.get(
        `${this.baseUrl}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${maxResults}&key=${this.apiKey}`
      );

      return videosResponse.data.items.map(item => ({
        title: item.snippet.title,
        description: item.snippet.description.substring(0, 200),
        videoUrl: `https://youtube.com/watch?v=${item.snippet.resourceId.videoId}`,
        publishedAt: item.snippet.publishedAt
      }));
    } catch (error) {
      console.error('YouTube API error:', error.message);
      return null;
    }
  }

  async searchVideos(query, maxResults = 5) {
    if (!this.apiKey) return null;

    try {
      const response = await axios.get(
        `${this.baseUrl}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=${maxResults}&key=${this.apiKey}`
      );

      return response.data.items.map(item => ({
        title: item.snippet.title,
        videoUrl: `https://youtube.com/watch?v=${item.id.videoId}`,
        description: item.snippet.description.substring(0, 200)
      }));
    } catch (error) {
      console.error('YouTube search error:', error.message);
      return null;
    }
  }
}

module.exports = new YouTubeService();