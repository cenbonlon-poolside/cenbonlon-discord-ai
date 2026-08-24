/**
 * Achievement System for CenBotlon
 * Tracks user interactions and awards achievements
 */

class AchievementService {
  constructor() {
    this.achievements = new Map();
    this.userAchievements = new Map();
    
    // Define achievements
    this.ACHIEVEMENTS = {
      'FIRST_VIDEO_COLLECTOR': {
        name: '🎯 First Video Collector',
        description: 'Asked about the first video',
        icon: '🎬'
      },
      'MUSIC_SCIENTIST': {
        name: '🎵 Music Scientist',
        description: 'Asked about music or songs',
        icon: '🎧'
      },
      'LARGE_LANGUAGE_MODEL': {
        name: '🤖 Large Language Model',
        description: 'Asked a complex question',
        icon: '🧠'
      },
      'BINGE_WATCHER': {
        name: '📺 Binge Watcher',
        description: 'Asked about multiple videos',
        icon: '📺'
      },
      'LORE_MASTER': {
        name: '📜 Lore Master',
        description: 'Asked detailed lore questions',
        icon: '📚'
      },
      'TREND_SPOTTED': {
        name: '🔥 Trend Spotter',
        description: 'Asked about current trends',
        icon: '🚀'
      },
      'SPAM_DETECTOR': {
        name: '💀 Spam Detector',
        description: 'Avoided the spam filter',
        icon: '👀'
      },
      'EARLY_ADOPTER': {
        name: '✨ Early Adopter',
        description: 'First to test a feature',
        icon: '⭐'
      }
    };
  }

  // Check and award achievements based on prompt
  checkAchievements(userId, prompt) {
    const p = prompt.toLowerCase();
    const achievements = [];
    
    if (p.includes('first') && p.includes('video')) {
      achievements.push('FIRST_VIDEO_COLLECTOR');
    }
    if (p.includes('music') || p.includes('song') || p.includes('spotify') || p.includes('soundcloud')) {
      achievements.push('MUSIC_SCIENTIST');
    }
    if (prompt.length > 100) {
      achievements.push('LARGE_LANGUAGE_MODEL');
    }
    if (p.includes('video') || p.includes('youtube')) {
      achievements.push('BINGE_WATCHER');
    }
    if (p.includes('lore') || p.includes('history') || p.includes('background')) {
      achievements.push('LORE_MASTER');
    }
    if (p.includes('trend') || p.includes('news') || p.includes('current')) {
      achievements.push('TREND_SPOTTED');
    }
    
    // Award achievements
    const awarded = this.awardAchievements(userId, achievements);
    if (awarded.length > 0) {
      return awarded;
    }
    
    return null;
  }

  // Award achievements to user
  awardAchievements(userId, achievementIds) {
    if (!this.userAchievements.has(userId)) {
      this.userAchievements.set(userId, new Set());
    }
    
    const userAchievements = this.userAchievements.get(userId);
    const newlyAwarded = [];
    
    for (const id of achievementIds) {
      if (!userAchievements.has(id)) {
        userAchievements.add(id);
        newlyAwarded.push(id);
      }
    }
    
    return newlyAwarded;
  }

  // Get user's achievements
  getUserAchievements(userId) {
    const userAchievementIds = this.userAchievements.get(userId) || new Set();
    const result = [];
    
    for (const id of userAchievementIds) {
      result.push({
        id,
        ...this.ACHIEVEMENTS[id]
      });
    }
    
    return result;
  }

  // Format achievement message
  formatAchievement(achievementId) {
    const ach = this.ACHIEVEMENTS[achievementId];
    if (!ach) return null;
    
    return `${ach.icon} **Achievement Unlocked: ${ach.name}**\n${ach.description}`;
  }
}

module.exports = new AchievementService();