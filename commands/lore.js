const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lore')
    .setDescription('Get detailed lore about a specific topic')
    .addStringOption(option =>
      option.setName('topic')
        .setDescription('What lore do you want to explore?')
        .setRequired(true))
    .addBooleanOption(option =>
      option.setName('deep_dive')
        .setDescription('Deep dive with extensive context')),
  async execute(interaction, client) {
    const topic = interaction.options.getString('topic');
    const deepDive = interaction.options.getBoolean('deep_dive') || false;

    await interaction.deferReply();

    try {
      let prompt = `Tell me everything about "${topic}" in Ben's content. `;
      if (deepDive) {
        prompt += ` Include cross-platform connections, specific video references, and detailed context. Format as a lore entry.`;
      }
      
      const response = await client.ai.generateResponse(prompt, {});
      
      // Add lore emoji based on topic
      const emojis = {
        'music': '🎵',
        'video': '🎬',
        'twitch': '📺',
        'youtube': '📺',
        'spotify': '🎧',
        'instagram': '📸',
        'tiktok': '🎷',
        'twitter': '🐦',
        'x': '🐦'
      };
      
      const emoji = Object.keys(emojis).some(k => topic.toLowerCase().includes(k)) 
        ? emojis[Object.keys(emojis).find(k => topic.toLowerCase().includes(k))] 
        : '📜';
      
      await interaction.editReply({ 
        content: `${emoji} **${topic.toUpperCase()} LORE**\n\n${response || 'No lore found. Ask about specific content!'} - CenBotlon 💫` 
      });
      
      // Check for achievements
      const achievements = client.achievements.checkAchievements(interaction.user.id, topic);
      if (achievements && achievements.length > 0) {
        const achMsg = achievements.map(id => client.achievements.formatAchievement(id)).join('\n');
        await interaction.followUp({ content: achMsg, ephemeral: true });
      }
    } catch (error) {
      console.error(error);
      await interaction.editReply({ content: `Error: ${error.message}` });
    }
  }
};