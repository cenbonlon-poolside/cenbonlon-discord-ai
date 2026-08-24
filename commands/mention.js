const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mention')
    .setDescription('Get instructions for mentioning the bot'),
  async execute(interaction, client) {
    const mentionInstructions = `To chat with me directly, use:
    
**Prefix:** \`${process.env.PREFIX || '!'}\` + message (e.g., \`!hello\`)

Or use the slash commands:
• \`/ask\` - Chat with CenBotlon
• \`/tease\` - Get playful teases

**Note:** To enable @mentions, you need to:
1. Go to Discord Developer Portal
2. Enable "Message Content Intent" under Privileged Gateway Intents
3. Restart the bot

Current prefix: \`${process.env.PREFIX || '!'}\`
`;
    
    await interaction.reply({ content: mentionInstructions, ephemeral: true });
  }
};