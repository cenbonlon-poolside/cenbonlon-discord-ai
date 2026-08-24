const axios = require('axios');

class TikTokService {
  constructor() {
    this.username = 'cenbonlon';
  }

  async getRecentVideos(maxResults = 5) {
    try {
      // Using a public TikTok scraper API or direct endpoint
      const response = await axios.get(
        `https://tiktok-scraper.com/api/user/posts?username=${this.username}&count=${maxResults}`
      );
      
      return response.data.data.map(video => ({
        id: video.id,
        desc: video.desc,
        videoUrl: video.video_url,
        cover: video.cover,
        create_time: video.create_time,
        plays: video.stats.play_count,
        likes: video.stats.like_count
      }));
    } catch (error) {
      console.error('TikTok API error:', error.message);
      return [];
    }
  }

  async searchVideos(query, maxResults = 5) {
    try {
      const response = await axios.get(
        `https://tiktok-scraper.com/api/search/video?keyword=${encodeURIComponent(query)}&count=${maxResults}`
      );
      
      return response.data.data.map(video => ({
        title: video.desc,
        url: video.video_url
      }));
    } catch (error) {
      console.error('TikTok search error:', error.message);
      return [];
    }
  }
}

module.exports = new TikTokService();