const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ask')
    .setDescription('Ask CenBotlon anything about Ben Conlon\'s content')
    .addStringOption(option =>
      option.setName('prompt')
        .setDescription('What should the AI help with?')
        .setRequired(true))
    .addBooleanOption(option =>
      option.setName('all_context')
        .setDescription('Include all platform context (Discord, YouTube, Twitch, TikTok)?')),
  async execute(interaction, client) {
    const prompt = interaction.options.getString('prompt');
    const allContext = interaction.options.getBoolean('all_context') || false;

    await interaction.deferReply();

    try {
      const context = {};

      if (allContext) {
        // Get Discord context
        if (interaction.channel) {
          const discHistory = await client.discordHistory.getChannelHistory(interaction.channel.id, 20);
          context.discordHistory = discHistory;
        }

        // Get TikTok context
        context.tiktokData = await client.tiktok.getRecentVideos(5);

        // Get Linktree context
        context.linktreeData = await client.linktree.getLinks();
        context.linktreeBio = await client.linktree.getBio();

        // Get YouTube context
        context.youtubeData = await client.youtube.getChannelVideos('BenConlon', 3);

        // Get Twitch context
        context.twitchData = await client.twitch.getStreamInfo('cenbonlon');
      }

      const response = await client.ai.generateResponse(prompt, context);

      await interaction.editReply({ content: response });
    } catch (error) {
      console.error(error);
      await interaction.editReply({ content: `Error: ${error.message}` });
    }
  }
};