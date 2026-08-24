const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('filter')
    .setDescription('Delete messages containing specific text')
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Text to search for in messages')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Maximum number of messages to check (1-1000, default: 100)')
        .setMinValue(1)
        .setMaxValue(1000))
    .addBooleanOption(option =>
      option.setName('case_sensitive')
        .setDescription('Make the search case-sensitive')),
  async execute(interaction, client) {
    const text = interaction.options.getString('text');
    const amount = interaction.options.getInteger('amount') || 100;
    const caseSensitive = interaction.options.getBoolean('case_sensitive') || false;

    // Check bot permissions
    const requiredPermissions = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages];
    if (!interaction.channel.permissionsFor(client.user).has(requiredPermissions)) {
      return interaction.reply({ content: 'I need the **Manage Messages** permission to delete messages.', ephemeral: true });
    }

    try {
      // Fetch messages
      const messages = await interaction.channel.messages.fetch({ limit: amount });
      
      // Filter by text
      const searchContent = caseSensitive ? text : text.toLowerCase();
      const filteredMessages = messages.filter(msg => {
        if (msg.author.id === client.user.id) return false;
        const msgContent = caseSensitive ? msg.content : msg.content.toLowerCase();
        return msgContent.includes(searchContent);
      });

      if (filteredMessages.size === 0) {
        return interaction.reply({ content: `No messages found containing "${text}".`, ephemeral: true });
      }

      // Delete messages
      const deleted = await interaction.channel.bulkDelete(filteredMessages.values(), true);
      
      await interaction.reply({ 
        content: `Deleted ${deleted.size} message${deleted.size !== 1 ? 's' : ''} containing "${text}".`,
        ephemeral: true 
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'There was an error deleting messages!', ephemeral: true });
    }
  }
};