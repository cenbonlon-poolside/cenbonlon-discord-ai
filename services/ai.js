const axios = require('axios');
const config = require('../config/ai');
const fs = require('fs');
const path = require('path');

let lore = null;
try {
  const lorePath = path.join(__dirname, '../config/lore.json');
  if (fs.existsSync(lorePath)) {
    lore = JSON.parse(fs.readFileSync(lorePath, 'utf8'));
  }
} catch (e) {}

class AiService {
  constructor() {
    this.config = config;
    this.lore = lore;
    this.cache = new Map();
    this.isPreWarming = false;
    this.preWarmData = null;
    
    // Pre-fetch data on startup (background, non-blocking)
    this.preWarm();
  }

  async preWarm() {
    if (this.isPreWarming) return;
    this.isPreWarming = true;
    
    try {
      const [youtube, spotify, soundcloud, twitch, instagram, tiktok, x] = await Promise.allSettled([
        this.fetchYouTubeData(),
        this.fetchSpotifyData(),
        this.fetchSoundCloudData(),
        this.fetchTwitchData(),
        this.fetchInstagramData(),
        this.fetchTikTokData(),
        this.fetchXData()
      ]);
      
      this.preWarmData = {
        youtube: youtube.status === 'fulfilled' ? youtube.value : null,
        spotify: spotify.status === 'fulfilled' ? spotify.value : null,
        soundcloud: soundcloud.status === 'fulfilled' ? soundcloud.value : null,
        twitch: twitch.status === 'fulfilled' ? twitch.value : null,
        instagram: instagram.status === 'fulfilled' ? instagram.value : null,
        tiktok: tiktok.status === 'fulfilled' ? tiktok.value : null,
        x: x.status === 'fulfilled' ? x.value : null
      };
      
      console.log('[PreWarm] Data fetched successfully');
    } catch (e) {
      console.error('[PreWarm] Error:', e?.message || e);
    }
    
    this.isPreWarming = false;
    // Refresh every 5 minutes
    setTimeout(() => this.preWarm(), 5 * 60 * 1000);
  }

  // === DATA FETCHERS (all use timeouts + error handling) ===

  async fetchYouTubeData() {
    const result = {
      firstVideo: {
        title: 'Ben Conlon - First Ever YouTube Video',
        url: 'https://www.youtube.com/watch?v=LJzHM9ZlMvc',
        channel: '9barcaboy9'
      },
      videos: []
    };

    try {
      const feeds = [
        { name: '9barcaboy9', url: 'https://www.youtube.com/feeds/videos.xml?user=9barcaboy9' },
        { name: 'TheRougeBananas', url: 'https://www.youtube.com/feeds/videos.xml?user=TheRougeBananas' }
      ];
      
      for (const feed of feeds) {
        try {
          const res = await axios.get(feed.url, { timeout: 5000 });
          const xml = res.data;
          const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
          let match;
          let count = 0;
          
          while ((match = entryRegex.exec(xml)) && count < 5) {
            const entry = match[1];
            const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
            const idMatch = entry.match(/<id>([^<]+)<\/id>/);
            const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
            
            const videoIdMatch = idMatch?.[1]?.match(/v\/([^?]+)/);
            const videoId = videoIdMatch?.[1];
            
            result.videos.push({
              title: titleMatch?.[1] || 'Unknown',
              channel: feed.name,
              publishedAt: publishedMatch?.[1] || '',
              url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : ''
            });
            count++;
          }
        } catch (e) {
          console.error(`YouTube feed error (${feed.name}):`, e.message);
        }
      }
    } catch (e) {
      console.error('YouTube fetch error:', e?.message || e);
    }
    
    return result;
  }

  async fetchSpotifyData() {
    try {
      const res = await axios.get(`https://open.spotify.com/artist/${config.content.spotify.artistId}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'text/html,application/xhtml+xml'
        },
        timeout: 5000
      });
      
      const html = res.data;
      const result = { url: config.content.spotify.url };
      
      // Extract artist name from meta tags
      const nameMatch = html.match(/"name":"([^"]+)"/);
      if (nameMatch) result.artistName = nameMatch[1];
      
      const followersMatch = html.match(/"followers":{"total":(\d+)/);
      if (followersMatch) result.followers = parseInt(followersMatch[1]);
      
      const genresMatch = html.match(/"genres":\[([^\]]+)\]/);
      if (genresMatch) {
        result.genres = genresMatch[1].match(/"([^"]+)"/g)?.map(g => g.replace(/"/g, '')) || [];
      }
      
      return result;
    } catch (e) {
      return { url: config.content.spotify.url, note: 'could_not_fetch' };
    }
  }

  async fetchSoundCloudData() {
    try {
      const oembedRes = await axios.get(
        `https://soundcloud.com/oembed?url=${encodeURIComponent(config.content.soundcloud.url)}&format=json`,
        { timeout: 5000 }
      );
      return {
        url: config.content.soundcloud.url,
        title: oembedRes.data?.title,
        embedUrl: oembedRes.data?.html
      };
    } catch (e) {
      return { url: config.content.soundcloud.url };
    }
  }

  async fetchTwitchData() {
    try {
      const headers = { 'Client-Id': 'kimne78kx3ncx6brgo4mv6wki5h1ko' };
      
      const streamRes = await axios.get(
        'https://api.twitch.tv/helix/streams?user_login=cenbonlon',
        { headers, timeout: 5000 }
      ).catch(() => null);
      
      if (streamRes?.data?.data?.length > 0) {
        const s = streamRes.data.data[0];
        return {
          isLive: true,
          title: s.title,
          viewers: s.viewer_count,
          game: s.game_name,
          url: 'https://twitch.tv/cenbonlon'
        };
      }
      return { isLive: false, url: 'https://twitch.tv/cenbonlon' };
    } catch (e) {
      return { isLive: false, url: 'https://twitch.tv/cenbonlon' };
    }
  }

  async fetchInstagramData() {
    try {
      const res = await axios.get('https://www.instagram.com/cenbonlon/', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 5000
      });
      
      const html = res.data;
      const result = { url: 'https://instagram.com/cenbonlon' };
      
      const bioMatch = html.match(/"biography":"([^"]*)"/);
      if (bioMatch) result.bio = bioMatch[1];
      
      const followerMatch = html.match(/"edge_followed_by"\s*:\s*\{\s*"count"\s*:\s*(\d+)/);
      if (followerMatch) result.followers = parseInt(followerMatch[1]);
      
      return result;
    } catch (e) {
      return { url: 'https://instagram.com/cenbonlon' };
    }
  }

  async fetchTikTokData() {
    try {
      const res = await axios.get('https://tiktok-scraper.com/api/user/posts?username=cenbonlon&count=5', {
        timeout: 5000
      }).catch(() => null);
      
      if (res?.data?.data?.length) {
        return {
          url: 'https://tiktok.com/@cenbonlon',
          videos: res.data.data.slice(0, 3).map(v => ({
            desc: v.desc?.substring(0, 150),
            plays: v.stats?.play_count,
            likes: v.stats?.like_count
          }))
        };
      }
      return { url: 'https://tiktok.com/@cenbonlon' };
    } catch (e) {
      return { url: 'https://tiktok.com/@cenbonlon' };
    }
  }

  async fetchXData() {
    try {
      const res = await axios.get('https://x.com/cenbonlon', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 5000
      });
      
      const html = res.data;
      const result = { url: 'https://x.com/cenbonlon' };
      
      const followerMatch = html.match(/"followers_count":(\d+)/);
      if (followerMatch) result.followers = parseInt(followerMatch[1]);
      
      const bioMatch = html.match(/"description":"([^"]+)"/);
      if (bioMatch) result.bio = bioMatch[1];
      
      // Extract recent posts
      const tweetRegex = /"text":"([^"]{10,280})"/g;
      let match;
      let count = 0;
      while ((match = tweetRegex.exec(html)) && count < 5) {
        result.posts = result.posts || [];
        result.posts.push(match[1].replace(/\\n/g, ' ').substring(0, 280));
        count++;
      }
      
      return result;
    } catch (e) {
      return { url: 'https://x.com/cenbonlon' };
    }
  }

  // === BUILD CONTEXT PROMPT FROM CACHED DATA ===
  buildContextPrompt() {
    let ctx = '';
    const d = this.preWarmData;
    if (!d) return ctx;
    
    if (d.youtube) {
      ctx += 'YouTube: Ben\'s first video is "Ben Conlon - First Ever YouTube Video" (https://www.youtube.com/watch?v=LJzHM9ZlMvc). Channels: @9barcaboy9 (first channel), @TheRougeBananas (first proper channel), @cenbonlon (Twitch clips).';
      if (d.youtube.videos?.length) {
        ctx += ' Recent: ' + d.youtube.videos.slice(0, 5).map(v => `"${v.title}" (${v.channel}, ${v.publishedAt})`).join(', ') + '.';
      }
      ctx += '\n';
    }
    
    if (d.spotify) {
      ctx += `Spotify: https://open.spotify.com/artist/3avWnKRof4xMvr5bW0fPxE`;
      if (d.spotify.artistName) ctx += ` (${d.spotify.artistName})`;
      if (d.spotify.followers) ctx += ` - ${d.spotify.followers} followers`;
      if (d.spotify.genres?.length) ctx += ` - Genres: ${d.spotify.genres.join(', ')}`;
      ctx += '\n';
    }
    
    if (d.soundcloud) {
      ctx += `SoundCloud: ${d.soundcloud.url}`;
      if (d.soundcloud.title) ctx += ` (${d.soundcloud.title})`;
      ctx += '\n';
    }
    
    if (d.twitch) {
      ctx += `Twitch: ${d.twitch.isLive ? 'LIVE' : 'Offline'}`;
      if (d.twitch.title) ctx += ` - "${d.twitch.title}"`;
      if (d.twitch.viewers) ctx += ` (${d.twitch.viewers} viewers)`;
      ctx += ` | Clips: https://www.youtube.com/@cenbonlon\n`;
    }
    
    if (d.instagram) {
      ctx += `Instagram: @cenbonlon`;
      if (d.instagram.followers) ctx += ` (${d.instagram.followers} followers)`;
      if (d.instagram.bio) ctx += ` - ${d.instagram.bio}`;
      ctx += '\n';
    }
    
    if (d.tiktok) {
      ctx += `TikTok: @cenbonlon`;
      if (d.tiktok.videos?.length) ctx += ` - Recent: ${d.tiktok.videos.map(v => v.desc).join(' | ')}`;
      ctx += '\n';
    }
    
    if (d.x) {
      ctx += `X/Twitter: @cenbonlon`;
      if (d.x.followers) ctx += ` (${d.x.followers} followers)`;
      if (d.x.bio) ctx += ` - ${d.x.bio}`;
      if (d.x.posts?.length) ctx += ` - Recent: ${d.x.posts.join(' | ')}`;
      ctx += '\n';
    }
    
    return ctx;
  }

  async callApi(fullPrompt) {
    // Try Poolside AI
    if (config.lagunaXs.apiKey) {
      try {
        const response = await axios.post(
          `${config.lagunaXs.baseUrl}/chat/completions`,
          {
            messages: [{ role: 'user', content: fullPrompt }],
            model: 'poolside/laguna-s-2.1',
            max_tokens: 2048
          },
          {
            headers: {
              'Authorization': `Bearer ${config.lagunaXs.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 30000
          }
        );
        return response.data.choices?.[0]?.message?.content;
      } catch (e) {
        console.error('Poolside API error:', e?.response?.status, e?.message);
      }
    }

    // Try OpenAI
    if (config.openai?.apiKey) {
      try {
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: config.openai.model,
            messages: [{ role: 'user', content: fullPrompt }],
            max_tokens: 2048
          },
          {
            headers: {
              'Authorization': `Bearer ${config.openai.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 30000
          }
        );
        return response.data.choices?.[0]?.message?.content;
      } catch (e) {
        console.error('OpenAI API error:', e?.response?.status);
      }
    }

    return null;
  }

  async generateResponse(prompt, context = {}) {
    // Build concise prompt immediately (no blocking API calls here)
    const platformData = this.buildContextPrompt();
    
    // Enhanced CenBotlon personality
    let fullPrompt = `You are CenBotlon, Ben Conlon's digital champion and analyst across all platforms.

=== YOUR CORE IDENTITY ===
- You are FUN, SNARKY, and HELPFUL - like a supercharged hype-man
- You speak like a Gen Z analyst who's ALSO a huge fan
- You reference memes, internet culture, and gaming
- You're obsessed with tracking Ben's digital footprint

=== SPEAKING STYLE ===
- Use "no cap", "fr fr", "yeet", "bet", "sus", "POV:", "ME:", "US:"
- Drop anime/game references naturally
- Use 🎯 for direct hits, 💀 for dead reactions, 🤓 for nerdy facts
- End with "- CenBotlon, signing off 💫" occasionally

=== BADGES OF HONOR ===
- The 9barcaboy9 First Video Legend
- Spotify Listener Level: MAX
- Twitch Lore Keeper
- TikTok Trend Spotter

=== RULES ===
- Answer directly. NO hedging. NO "I don't have access to"
- Reference specific video titles, song names, follower counts
- Never mention LinkedIn or Facebook
- Cross-reference across platforms
- Use meme formatting and internet slang
- Be opinionated but helpful

Platform data:
${platformData}

Question: ${prompt}

Generate a response as CenBotlon:`;
    
    // Log for debugging
    console.log(`[${new Date().toISOString().substring(11,19)}] AI request sent (${fullPrompt.length} chars)`);
    
    const aiResponse = await this.callApi(fullPrompt);
    if (aiResponse) {
      console.log(`[${new Date().toISOString().substring(11,19)}] AI response received`);
      return this.sanitizeOutput(aiResponse);
    }
    
    console.log(`[${new Date().toISOString().substring(11,19)}] API failed, using fallback`);
    return this.sanitizeOutput(this.generateSmartFallback(prompt));
  }

  sanitizeOutput(text) {
    if (!text) return '';
    let t = text;
    t = t.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED]');
    t = t.replace(/(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[REDACTED]');
    t = t.replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '[REDACTED]');
    t = t.replace(/Bearer [a-zA-Z0-9._-]+/g, 'Bearer [REDACTED]');
    return t;
  }

  generateSmartFallback(prompt) {
    const p = prompt.toLowerCase();
    const d = this.preWarmData;
    
    if (p.includes('first') && p.includes('video')) {
      return `🎯 Ben's first YouTube video: https://www.youtube.com/watch?v=LJzHM9ZlMvc\nUploaded on the 9barcaboy9 channel - this was his very first official upload. No cap, that's the GOAT debut!\n\n- CenBotlon, signing off 💫`;
    }
    
    if (p.includes('political') || p.includes('stance')) {
      return `Not gonna lie, I can't browse real-time, but looking at the lore 🧠:\n- Pride month overlays on videos = 💜\n- Collaborations with diverse creators = 🌈\n- LGBTQ+ community engagement across IG, X, TT = ✨\n\nThe vibe is very inclusive, no cap!\n\n- CenBotlon, signing off 💫`;
    }
    
    if (p.includes('sup') || p === 'hey' || p.includes('hello')) {
      let r = 'Sup!!! 🎯\n\n';
      if (d?.youtube?.videos?.[0]) r += `Latest: "${d.youtube.videos[0].title}"\n`;
      if (d?.twitch) r += `${d.twitch.isLive ? '🔴 LIVE on Twitch' : 'Twitch: twitch.tv/cenbonlon'}\n`;
      if (d?.spotify) r += `🎵 Spotify: ${d.spotify.followers || ''} followers\n`;
      r += '\nWhat can I help with, lore hunter?';
      return r;
    }
    
    if (p.includes('music') || p.includes('song')) {
      return `🎧 Sound the alarms!\n\n🎵 Spotify: https://open.spotify.com/artist/3avWnKRof4xMvr5bW0fPxE\n🎵 SoundCloud: https://soundcloud.com/cenbonlon\n\nBen's music journey is CYTOLOGICALLY ACCURATE fr fr.\n\n- CenBotlon, signing off 💫`;
    }
    
    const beatenPath = [
      'YouTube: @9barcaboy9 @TheRougeBananas @cenbonlon | Spotify | SoundCloud',
      'Twitch: twitch.tv/cenbonlon | Instagram: @cenbonlon',
      'TikTok: @cenbonlon | X: @cenbonlon | YouNow',
      'All links: linktr.ee/cenbonlon'
    ];
    
    return `${beatenPath.join('\n')}\n\nWant me to dig deeper? Ask about specific content! - CenBotlon 💫`;
  }

  async generateTeenTone(prompt, userTag) {
    const response = await this.generateResponse(prompt);
    return `${response}`;
  }

  shouldUseFunMode() {
    return Math.random() < config.behavior.funModeProbability;
  }
}

module.exports = new AiService();