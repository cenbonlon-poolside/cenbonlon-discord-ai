const { REST, Routes } = require('discord.js');

class DiscordHistoryService {
  constructor(client) {
    this.client = client;
  }

  async getRecentMessages(channelId, limit = 100) {
    const channel = this.client.channels.cache.get(channelId);
    if (!channel) return null;

    try {
      const messages = await channel.messages.fetch({ limit: Math.min(limit, 100) });
      return messages.map(msg => ({
        author: msg.author.tag,
        content: msg.content,
        timestamp: msg.createdTimestamp
      }));
    } catch (error) {
      console.error('Error fetching Discord messages:', error);
      return null;
    }
  }

  async getChannelHistory(channelId, limit = 100) {
    const channel = this.client.channels.cache.get(channelId);
    if (!channel) return null;

    try {
      const messages = await channel.messages.fetch({ limit: Math.min(limit, 100) });
      return messages.map(msg => `${msg.author.tag}: ${msg.content}`).join('\n');
    } catch (error) {
      console.error('Error fetching channel history:', error);
      return null;
    }
  }

  async searchMessages(query, limit = 50) {
    const results = [];
    
    for (const [channelId, channel] of this.client.channels.cache) {
      if (!channel.isTextBased()) continue;
      
      try {
        const messages = await channel.messages.fetch({ limit: 10 });
        const matching = messages.filter(msg => 
          msg.content.toLowerCase().includes(query.toLowerCase())
        );
        
        for (const msg of matching.values()) {
          results.push({
            channel: channel.name,
            author: msg.author.tag,
            content: msg.content,
            link: msg.url
          });
        }
        
        if (results.length >= limit) break;
      } catch (error) {
        // Skip channels we can't read
      }
    }
    
    return results.slice(0, limit);
  }
}

module.exports = DiscordHistoryService;