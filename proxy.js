/**
 * Laguna XS / OpenAI-compatible API Proxy Server
 * 
 * This proxy server forwards chat completions requests to Laguna XS
 * (or OpenAI-compatible endpoints). Run this alongside the Discord bot.
 * 
 * Environment variables:
 * - LAGUNA_XS_API_KEY: Your Laguna XS API key
 * - LAGUNA_XS_URL: Base URL (default: https://inference.poolside.ai/v1)
 * - PORT: Server port (default: 3001)
 */
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3001;

const API_KEY = process.env.LAGUNA_XS_API_KEY;
const BASE_URL = process.env.LAGUNA_XS_URL || 'https://inference.poolside.ai/v1';

app.use(express.json());

// Proxy to Laguna XS / OpenAI-compatible endpoint
app.post('/chat', async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: 'LAGUNA_XS_API_KEY not configured' });
  }

  try {
    const response = await axios.post(
      `${BASE_URL}/chat/completions`,
      {
        model: 'poolside/laguna-s-2.1',
        messages: req.body.messages,
        max_tokens: req.body.max_tokens || 2048,
        temperature: req.body.temperature || 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Proxy error:', error?.response?.status, error?.message);
    res.status(error?.response?.status || 500).json({ 
      error: error?.response?.data || error?.message || 'Unknown error' 
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    provider: 'laguna-xs',
    baseUrl: BASE_URL,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Laguna XS proxy running on port ${PORT}`);
  console.log(`Proxying to: ${BASE_URL}`);
});