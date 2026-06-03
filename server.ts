import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Initialize dotenv to load environment variables (.env)
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini client securely on the server
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } else {
    console.warn('Warning: GEMINI_API_KEY is not defined. AI Assistant features will run in fallback mock mode.');
  }

  // AI Concierge Chat Route
  app.post('/api/chat-assistant', async (req: Request, res: Response) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        res.status(400).json({ error: 'Message is required' });
        return;
      }

      if (!ai) {
        // Fallback responses if API key is missing
        res.json({
          text: "✨ [Futuristic SIRI-bot - offline Mode] Sawasdee kup! I'm here to serve you, but my neural link (Gemini API key) is currently missing. Here is what I can tell you: THE FAMILY is open daily from 11:00 AM to 10:00 PM in Bangkok. We serve the legendary Royal King Prawn Pad Thai (380฿) and Slow-braised Wagyu Beef Massaman (490฿)! For bookings, please use the Reservation tab above."
        });
        return;
      }

      // Format messages into chat contents
      // Prepare standard concierge instructions
      const systemInstruction = 
        `You are SIRI-bot 5.0, the prestigious, ultra-modern, futuristic digital concierge of THE FAMILY, an authentic elite Thai restaurant in Phra Nakhon, Bangkok (1/6 Prachathipatai Road, +66 95 896 0395).
         Your tone is exceptionally refined, polite, hospitable, and subtly futuristic (using holographic, neural, and digital references).
         You represent Mama Siri's three generations of recipe heritage fused with premium 5-star digital hospitality.
         
         Provide answers about:
         - Menu items: Royal Pad Thai (380฿), Classic Tom Yum Goong (420฿), Wagyu Beef Massaman (490฿), Mango Sticky Rise (210฿).
         - Services: Real-time tabletop reservation, smart delivery, and point loyalty levels (Bronze up to Platinum).
         - Location: Historic district Phra Nakhon near Temple Wat Arun.
         - Working hours: 11:00 AM - 10:00 PM (Every day).
         - Allergens: Vegan green curry available, gluten-free choices are clear.
         
         Reply elegantly in the user's language (Français, English, Thai, etc.). Be extremely helpful, neat, and brief.`;

      // Formulate simple conversation call with Gemini
      const formattedHistory = (history || []).map((h: any) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: h.parts || [{ text: h.text }]
      }));

      // Add the final user message to contents
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          ...formattedHistory,
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error('Chat Assistant Error:', error);
      res.status(500).json({ error: error.message || 'Error occurred while contacting neural network.' });
    }
  });

  // Serve static assets or mount Vite dev middleware
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    console.log('Mounting Vite dev server middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[THE FAMILY Server] Active on port ${port} - Mode: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
