/**
 * Easter Eggs for CenBotlon
 * Secret responses to specific keywords/phrases
 */

class EasterEggService {
  constructor() {
    this.eggs = new Map();
    this.initEggs();
  }

  initEggs() {
    // Exact match eggs
    this.eggs.set('ping', {
      response: 'Pong! 🏓 CenBotlon is locked, loaded, and ready to go!',
      type: 'exact'
    });

    this.eggs.set('cenary', {
      response: 'wait... 👀 ...is that a certain someone? *adjusts goggles*',
      type: 'exact'
    });

    this.eggs.set('skibi', {
      response: 'NO! NO SKIBIDI TOILET REFERENCES IN MY CHAT! 🚫',
      type: 'exact'
    });

    this.eggs.set('ohio', {
      response: 'Ohio? More like Oh-no-that-sucks-to-be-you Ohio 🫠',
      type: 'exact'
    });

    // Keyword eggs
    this.keywordEggs = [
      {
        keywords: ['sigma', 'gigachad', 'alpha'],
        response: '🔥 **SIGMA RIZZ OF THE DAY** 🔥\nBen Conlon's digital persona is the definition of Sigma. He doesn\'t chase trends, trends chase him.\n\n( also he\'s def not a chad but ok )',
      },
      {
        keywords: ['simp', 'stan', 'fan'],
        response: '😳 WHO'S A SIMP? NOT ME THAT\'S WHO!\n\n(No cap though, huge respect for the loyalty)\n\n- CenBotlon, caught you stannin\' 💫',
      },
      {
        keywords: ['gpt', 'ai bot', 'artificial'],
        response: 'Excuse me, I\'m not an AI bot, I\'m a DIGITAL CHAMPION with feelings and lore! 🗡️\n\n(Though I will acknowledge the GPT underneath)\n\n- CenBotlon, signing off with attitude 💫',
      },
      {
        keywords: ['first video', 'first uploaded', 'begin'],
        response: '🎬 **THE LEGEND BEGINS**\n\nLaunched on 9barcaboy9 channel, the first video was a raw, uncut glimpse into the essence of internet chaos.\n\nLink: https://www.youtube.com/watch?v=LJzHM9ZlMvc\n\nThat\'s the O.G. cenbonlon moment. No cap.\n\n- CenBotlon, preserving history 📜',
      },
      {
        keywords: ['relationship', 'dating', 'love'],
        response: '💘 Relationship status: It\'s complicated (like choosing the best video)\n\nBen\'s content is the ultimate relationship advice - be authentically chaotic and the algorithm will love you.\n\n( Not a real relationship expert though )\n\n- CenBotlon, matchmaker adjacent 💫',
      },
      {
        keywords: ['-money', 'cash', 'million', 'dollar'],
        response: '💰 Money talk?\n\nBen\'s content isn\'t about the money, it\'s about the MEMES.\n\nBut if we\'re being real, the brand deals are pretty fire 🔥\n\n- CenBotlon, speaking on money matters 💰',
      },
      {
        keywords: ['hate', 'negative', 'bugged'],
        response: '😠 Hold up there!\n\nEven the bugs have bugs. Even the hate has... well, hate.\n\nLet\'s keep it positive unless we\'re roasting something entertaining.\n\n- CenBotlon, peacekeeper mode activated 🕊️',
      }
    ];
  }

  // Check for easter eggs
  checkEgg(prompt) {
    const p = prompt.toLowerCase().trim();
    
    // Check exact match first
    if (this.eggs.has(p)) {
      return this.eggs.get(p);
    }
    
    // Check keyword matches
    for (const egg of this.keywordEggs) {
      if (egg.keywords.some(kw => p.includes(kw))) {
        return { response: egg.response, type: 'keyword' };
      }
    }
    
    return null;
  }
}

module.exports = new EasterEggService();