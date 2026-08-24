const axios = require('axios');
const cheerio = require('cheerio');

class LinktreeService {
  constructor() {
    this.url = 'https://linktr.ee/cenbonlon';
  }

  async getLinks() {
    try {
      const response = await axios.get(this.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const links = [];
      
      // Linktree typically has links in specific elements
      $('a[href*=\"http\"]').each((i, elem) => {
        const href = $(elem).attr('href');
        const text = $(elem).text().trim();
        if (href && text && !href.includes('linktr.ee')) {
          links.push({ title: text, url: href });
        }
      });
      
      return links;
    } catch (error) {
      console.error('Linktree scraping error:', error.message);
      return [];
    }
  }

  async getBio() {
    try {
      const response = await axios.get(this.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      
      // Try to get the bio/description
      const bio = $('meta[name=\"description\"]').attr('content') || 
                  $('.bio').text().trim() ||
                  'Check out all my links!';
      
      return bio;
    } catch (error) {
      console.error('Linktree bio error:', error.message);
      return '';
    }
  }
}

module.exports = new LinktreeService();