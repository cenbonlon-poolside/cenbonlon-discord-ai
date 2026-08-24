const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('compare')
    .setDescription('Compare Ben\'s presence across platforms')
    .addStringOption(option =>
      option.setName('topic')
        .setDescription('What to compare (e.g., music, content, growth)')
        .setRequired(true)),
  async execute(interaction, client) {
    const topic = interaction.options.getString('topic');

    await interaction.deferReply();

    try {
      const prompt = `Compare Ben Conlon's ${topic} presence across YouTube, Spotify, Twitch, Instagram, TikTok, and X/Twitter. How does each platform showcase this aspect differently? Be analytical and reference specific content.`;
      
      const response = await client.ai.generateResponse(prompt, {});
      
      await interaction.editReply({ 
        content: `📊 **${topic.toUpperCase()} COMPARISON**\n\n${response || 'Could not generate comparison.'}\n\n- CenBotlon, cross-platform analyst 💫` 
      });
    } catch (error) {
      console.error(error);
      await interaction.editReply({ content: `Error: ${error.message}` });
    }
  }
};