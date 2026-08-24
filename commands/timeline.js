const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeline')
    .setDescription('Show Ben\'s content journey across platforms')
    .addStringOption(option =>
      option.setName('platform')
        .setDescription('Platform to show timeline for (default: all)')
        .addChoices(
          { name: 'all', value: 'all' },
          { name: 'youtube', value: 'youtube' },
          { name: 'spotify', value: 'spotify' },
          { name: 'twitch', value: 'twitch' },
          { name: 'instagram', value: 'instagram' },
          { name: 'tiktok', value: 'tiktok' },
          { name: 'twitter', value: 'twitter' }
        )),
  async execute(interaction, client) {
    const platform = interaction.options.getString('platform') || 'all';

    await interaction.deferReply();

    try {
      let timelineText = '';
      
      switch (platform) {
        case 'youtube':
          timelineText = 'YouTube Timeline:\n• First video: https://www.youtube.com/watch?v=LJzHM9ZlMvc (9barcaboy9)\n• Channels: @9barcaboy9, @TheRougeBananas, @cenbonlon (Twitch clips)\n• Content: Gaming, vlogs, collaborations';
          break;
        case 'spotify':
          timelineText = 'Spotify Journey:\n• Artist: https://open.spotify.com/artist/3avWnKRof4xMvr5bW0fPxE\n• Content: Music releases, playlists\n• Audience: Growing fanbase';
          break;
        case 'twitch':
          timelineText = 'Twitch Presence:\n• Channel: https://twitch.tv/cenbonlon\n• Content: Live streaming, IRL, gaming\n• Status: Offline (check for streams!)';
          break;
        case 'instagram':
          timelineText = 'Instagram Journey:\n• Handle: @cenbonlon\n• Content: Daily life, BTS content\n• Aesthetic: Colorful, vibrant';
          break;
        case 'tiktok':
          timelineText = 'TikTok Presence:\n• Handle: @cenbonlon\n• Content: Short-form videos, trends\n• Style: Quick cuts, viral hooks';
          break;
        case 'twitter':
          timelineText = 'X/Twitter Journey:\n• Handle: @cenbonlon\n• Content: Real-time thoughts, announcements\n• Engagement: Community building';
          break;
        default:
          timelineText = `**Cenbonlon's Digital Journey Across Platforms:**\n\n` +
            `🎬 **YouTube**: First video (9barcaboy9) → Channels @9barcaboy9, @TheRougeBananas, @cenbonlon\n` +
            `🎧 **Spotify**: Artist profile with growing listeners\n` +
            `📺 **Twitch**: Live streaming channel @cenbonlon\n` +
            `📸 **Instagram**: Visual storytelling @cenbonlon\n` +
            `🎷 **TikTok**: Trend participation @cenbonlon\n` +
            `🐦 **X/Twitter**: Real-time updates @cenbonlon\n\n` +
            `*Note: This is a cumulative timeline. Each platform has its own evolution!*`;
      }
      
      await interaction.editReply({ 
        content: `⏳ **${platform === 'all' ? 'FULL' : platform.toUpperCase()} TIMELINE**\n\n${timelineText}\n\n- CenBotlon, tracking the journey 💫` 
      });
    } catch (error) {
      console.error(error);
      await interaction.editReply({ content: `Error: ${error.message}` });
    }
  }
};