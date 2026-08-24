require('dotenv').config();
const { Client, IntentsBitField, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.TOKEN;
const TARGET_CHANNEL_ID = process.env.TARGET_CHANNEL_ID || null; // Optional: restrict to specific channel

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
const AchievementService = require('./services/achievements');
const EasterEggService = require('./services/easterEggs');

client.ai = AiService;
client.discordHistory = new DiscordHistoryService(client);
client.tiktok = TikTokService;
client.linktree = LinktreeService;
client.youtube = YouTubeService;
client.twitch = TwitchService;
client.achievements = AchievementService;
client.easterEggs = EasterEggService;

// User memory and cooldown tracking
client.userMemory = new Collection();
client.cooldownMap = new Collection();

// Anti-spam map
const SPAM_COOLDOWN = 5000; // 5 seconds
const MAX_SPAM_MESSAGES = 3;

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
  
  // Log first guild's first channel
  const firstGuild = client.guilds.cache.first();
  if (firstGuild) {
    const firstChannel = firstGuild.channels.cache.first();
    console.log(`First channel: ${firstChannel?.name || 'N/A'} (${firstChannel?.id || 'N/A'})`);
    if (firstChannel && !TARGET_CHANNEL_ID) {
      process.env.TARGET_CHANNEL_ID = firstChannel.id;
      console.log(`Auto-setting target channel to: ${firstChannel.name}`);
    }
  }
});

// ONLY handle @ mentions in target channel
client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!client.isReady()) return;
  
  // Restrict to target channel if set
  if (TARGET_CHANNEL_ID && message.channel.id !== TARGET_CHANNEL_ID) return;
  
  const userId = message.author.id;
  const now = Date.now();
  
  // === Spam/Cooldown Detection ===
  const userCooldowns = client.cooldownMap.get(userId) || [];
  userCooldowns.push(now);
  client.cooldownMap.set(userId, userCooldowns.slice(-MAX_SPAM_MESSAGES));
  
  if (userCooldowns.length >= MAX_SPAM_MESSAGES) {
    const timeDiff = now - userCooldowns[0];
    if (timeDiff < SPAM_COOLDOWN) {
      return; // Silently ignore spam
    }
  }
  
  const botMention = `<@${client.user.id}>`;
  const botMentionAlt = `<@!${client.user.id}>`;
  
  if (message.content && (message.content.includes(botMention) || message.content.includes(botMentionAlt))) {
    const prompt = message.content
      .replace(botMention, '')
      .replace(botMentionAlt, '')
      .trim();
    
    console.log(`[${new Date().toISOString().substring(11,19)}] Mention: "${prompt.substring(0, 60)}"`);
    
    // Check achievements
    const newAchievements = client.achievements.checkAchievements(userId, prompt);
    
    // Check Easter eggs first
    const egg = client.easterEggs.checkEgg(prompt);
    if (egg) {
      // Award achievement for finding egg
      client.achievements.awardAchievements(userId, ['EARLY_ADOPTER']);
    }
    
    if (!prompt) {
      try {
        const reply = await message.reply({
          content: 'Sup! What want to know about Ben? 🎯',
          allowedMentions: { repliedUser: false }
        });
        // Award early adopter achievement for first interaction
        client.achievements.awardAchievements(userId, ['EARLY_ADOPTER']);
      } catch (e) {
        console.log('Reply failed:', e.message);
      }
      return;
    }
    
    // User memory - track conversation topics
    const memory = client.userMemory.get(userId) || { topics: [], lastQuestion: null };
    memory.topics.push(prompt.toLowerCase().substring(0, 50));
    memory.lastQuestion = prompt;
    memory.topicCount = (memory.topicCount || 0) + 1;
    client.userMemory.set(userId, memory);
    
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
      
      let cleanResponse;
      
      // Easter egg priority
      if (egg) {
        cleanResponse = egg.response;
      } else {
        const response = await client.ai.generateResponse(prompt, context);
        cleanResponse = response || 'Let me get back to you on that!';
      }
      
      // Add achievement notification if unlocked
      if (newAchievements && newAchievements.length > 0) {
        const achMsg = newAchievements.map(id => client.achievements.formatAchievement(id)).join('\n\n');
        cleanResponse += `\n\n${achMsg}`;
      }
      
      if (cleanResponse.length > 2000) {
        const chunks = cleanResponse.match(/[\s\S]{1,2000}/g) || [cleanResponse];
        for (const chunk of chunks) {
          try { await message.reply(chunk); } catch (e) { await message.channel.send(chunk); }
        }
      } else {
        try { await message.reply(cleanResponse); } catch (e) { await message.channel.send(cleanResponse); }
      }
      
      // Add reaction emoji for good questions
      const userMessage = await message.fetch().catch(() => message);
      const lowerPrompt = prompt.toLowerCase();
      if (lowerPrompt.includes('lore') || lowerPrompt.includes('history')) {
        try { await userMessage.react('📚'); } catch (e) {}
      } else if (lowerPrompt.includes('music') || lowerPrompt.includes('song')) {
        try { await userMessage.react('🎵'); } catch (e) {}
      } else if (lowerPrompt.includes('video') || lowerPrompt.includes('youtube')) {
        try { await userMessage.react('🎬'); } catch (e) {}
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
      } catch (e) {
        try { await message.channel.send('Had a hiccup - try again in a sec!'); } catch (e2) {}
      }
    }
  }
});

client.login(TOKEN).catch(err => {
  console.error('Login failed:', err.message);
  process.exit(1);
});
