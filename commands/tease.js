const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tease')
    .setDescription('Generate a playful tease')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Who to tease (optional)'))
    .addStringOption(option =>
      option.setName('topic')
        .setDescription('Topic of tease (optional)')),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const topic = interaction.options.getString('topic') || 'random';
    const userTag = user ? user.tag : interaction.user.tag;

    await interaction.deferReply();

    try {
      const prompt = `Create a playful, sassy tease directed at ${userTag} about ${topic}. Keep it fun and lighthearted, not mean-spirited. Include some attitude but be nice. Make it humorous.`;
      
      const response = await client.ai.generateTeenTone(prompt, userTag);

      const target = user ? `<@${user.id}>` : interaction.user;
      await interaction.editReply({ content: `${target} ${response}` });
    } catch (error) {
      console.error(error);
      await interaction.editReply({ content: `Error: ${error.message}` });
    }
  }
};