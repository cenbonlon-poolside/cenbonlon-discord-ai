const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cleanup')
    .setDescription('Delete multiple messages at once')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Number of messages to delete (1-100)')
        .setRequired(true))
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Delete only messages from this user (optional)'))
    .addStringOption(option =>
      option.setName('contains')
        .setDescription('Delete only messages containing this text (optional)')),
  async execute(interaction, client) {
    const amount = interaction.options.getInteger('amount');
    const user = interaction.options.getUser('user');
    const contains = interaction.options.getString('contains');

    // Validate amount
    if (amount < 1 || amount > 100) {
      return interaction.reply({ content: 'You can only delete between 1 and 100 messages.', ephemeral: true });
    }

    // Check bot permissions
    const requiredPermissions = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages];
    if (!interaction.channel.permissionsFor(client.user).has(requiredPermissions)) {
      return interaction.reply({ content: 'I need the **Manage Messages** permission to delete messages.', ephemeral: true });
    }

    try {
      // Fetch messages
      const messages = await interaction.channel.messages.fetch({ limit: amount + 1 });
      
      // Filter messages
      let messagesToDelete = messages.filter(msg => msg.author.id !== client.user.id);
      
      if (user) {
        messagesToDelete = messagesToDelete.filter(msg => msg.author.id === user.id);
      }
      
      if (contains) {
        messagesToDelete = messagesToDelete.filter(msg => 
          msg.content.toLowerCase().includes(contains.toLowerCase())
        );
      }
      
      // Convert to array and limit to amount
      const messagesArray = Array.from(messagesToDelete.values()).slice(0, amount);

      if (messagesArray.length === 0) {
        return interaction.reply({ content: 'No messages found matching the criteria.', ephemeral: true });
      }

      // Delete messages
      const deleted = await interaction.channel.bulkDelete(messagesArray, true);
      
      await interaction.reply({ 
        content: `Deleted ${deleted.size} message${deleted.size !== 1 ? 's' : ''}.${user ? ` from ${user.tag}.` : ''}${contains ? ` containing "${contains}".` : ''}`,
        ephemeral: true 
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({ content: 'There was an error deleting messages!', ephemeral: true });
    }
  }
};