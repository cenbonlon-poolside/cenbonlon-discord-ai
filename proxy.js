const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3001;

const API_KEY = process.env.LAGUNA_XS_API_KEY;

app.use(express.json());

// Proxy to OpenAI-compatible endpoint
app.post('/chat', async (req, res) => {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: req.body.messages,
        max_tokens: 2048
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Laguna XS proxy running on port ${PORT}`);
});