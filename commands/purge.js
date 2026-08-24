const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete all messages from a specific user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user whose messages to delete')
        .setRequired(true))
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Maximum number of messages to check (1-1000, default: 100)')
        .setMinValue(1)
        .setMaxValue(1000)),
  async execute(interaction, client) {
    const user = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount') || 100;

    // Check bot permissions
    const requiredPermissions = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages];
    if (!interaction.channel.permissionsFor(client.user).has(requiredPermissions)) {
      return interaction.reply({ content: 'I need the **Manage Messages** permission to delete messages.', ephemeral: true });
    }

    try {
      // Fetch messages
      const messages = await interaction.channel.messages.fetch({ limit: amount });
      
      // Filter by user
      const userMessages = messages.filter(msg => msg.author.id === user.id && msg.author.id !== client.user.id);

      if (userMessages.size === 0) {
        return interaction.reply({ content: `No messages found from ${user.tag}.`, ephemeral: true });
      }

      // Delete messages
      const deleted = await interaction.channel.bulkDelete(userMessages.values(), true);
      
      await interaction.reply({ 
        content: `Deleted ${deleted.size} message${deleted.size !== 1 ? 's' : ''} from ${user.tag}.`,
        ephemeral: true 
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'There was an error deleting messages!', ephemeral: true });
    }
  }
};