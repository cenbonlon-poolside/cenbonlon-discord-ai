require('dotenv').config();
const { Client, IntentsBitField, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.TOKEN;

const client = new Client({
  intents: [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent
  ]
});

// Initialize services
const AiService = require('./services/ai');
const DiscordHistoryService = require('./services/discordHistory');
const TikTokService = require('./services/tiktok');
const LinktreeService = require('./services/linktree');
const YouTubeService = require('./services/youtube');
const TwitchService = require('./services/twitch');

client.ai = AiService;
client.discordHistory = new DiscordHistoryService(client);
client.tiktok = TikTokService;
client.linktree = LinktreeService;
client.youtube = YouTubeService;
client.twitch = TwitchService;

// ERROR HANDLING
process.on('unhandledRejection', (error) => {
  console.error('Warning:', error?.message || error);
});
process.on('uncaughtException', (error) => {
  console.error('Fatal:', error?.message || error);
});

client.on('error', (error) => {
  console.error('Client Error:', error?.message || error);
});
client.on('warn', (warning) => {
  console.warn('Warning:', warning);
});

// Ready
client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}!`);
  console.log('Bot is ready to respond to @ mentions');
  console.log(`Connected to ${client.guilds.cache.size} guilds`);
});

// ONLY handle @ mentions
client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!client.isReady()) return;
  
  const botMention = `<@${client.user.id}>`;
  const botMentionAlt = `<@!${client.user.id}>`;
  
  if (message.content && (message.content.includes(botMention) || message.content.includes(botMentionAlt))) {
    const prompt = message.content
      .replace(botMention, '')
      .replace(botMentionAlt, '')
      .trim();
    
    console.log(`[${new Date().toISOString().substring(11,19)}] Mention: "${prompt.substring(0, 60)}"`);
    
    if (!prompt) {
      try {
        await message.reply('Sup! What want to know about Ben?');
      } catch (e) {
        console.log('Reply failed:', e.message);
      }
      return;
    }
    
    // Immediate acknowledgment so user knows bot is working
    let typing;
    try {
      typing = await message.reply({
        content: '🔍 Fetching data across all platforms...',
        allowedMentions: { repliedUser: false }
      });
    } catch (e) {
      try { await message.channel.sendTyping(); } catch (e2) {}
    }
    
    try {
      const context = {};
      const discHistory = await client.discordHistory.getChannelHistory(message.channel.id, 20);
      context.discordHistory = discHistory;
      
      const response = await client.ai.generateResponse(prompt, context);
      const cleanResponse = response || 'Let me get back to you on that!';
      
      if (cleanResponse.length > 2000) {
        const chunks = cleanResponse.match(/[\s\S]{1,2000}/g) || [cleanResponse];
        for (const chunk of chunks) {
          await message.reply(chunk);
        }
      } else {
        await message.reply(cleanResponse);
      }
      
      // Delete the typing acknowledgment
      if (typing) {
        try { await typing.delete(); } catch (e) {}
      }
      
      console.log(`[${new Date().toISOString().substring(11,19)}] Done`)
    } catch (error) {
      console.error('Handler error:', error?.message || error);
      try {
        await message.reply('Had a hiccup - try again in a sec!');
      } catch (e) {}
    }
  }
});

client.login(TOKEN).catch(err => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
