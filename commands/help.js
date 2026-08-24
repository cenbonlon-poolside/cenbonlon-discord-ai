const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Display all available commands'),
  async execute(interaction, client) {
    const commands = [
      {
        name: '/ask',
        description: 'Ask CenBotlon anything about Ben Conlon\'s content'
      },
      {
        name: '/tease',
        description: 'Generate playful teases'
      },
      {
        name: '/cleanup',
        description: 'Delete multiple messages'
      },
      {
        name: '/purge',
        description: 'Delete messages from a user'
      },
      {
        name: '/filter',
        description: 'Delete messages by keyword'
      },
      {
        name: '/lore',
        description: 'Get detailed lore about a topic'
      },
      {
        name: '/timeline',
        description: 'View Ben\'s content journey across platforms'
      },
      {
        name: '/compare',
        description: 'Compare Ben\'s presence across platforms'
      },
      {
        name: '/mention',
        description: 'Get mention instructions'
      },
      {
        name: '/help',
        description: 'Show all commands'
      }
    ];

    const helpText = commands.map(cmd => `**${cmd.name}** - ${cmd.description}`).join('\n');
    
    await interaction.reply({ 
      content: `⭐ **CenBotlon - Your AI Champion** ⭐\n\n${helpText}\n\n**Connect with Ben Conlon:**\n• YouTube: @9barcaboy9 @TheRougeBananas\n• Twitch: cenbonlon\n• Spotify: Ben Conlon (artist)\n• All links: linktr.ee/cenbonlon`,
      ephemeral: true 
    });
  }
};