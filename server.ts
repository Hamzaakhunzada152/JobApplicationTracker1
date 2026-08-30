import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialization of Gemini client
let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not configured.');
    }
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// Role specific default system instructions
const SYSTEM_ROLES: Record<string, string> = {
  advisor: `You are an elite Career Advisor and Job Search Strategist.
Your mission is to help job seekers land high-impact roles, refine their application pipeline, plan networking outreach, and maintain momentum.
Provide structured, actionable, and encouraging guidance with step-by-step tactics, checklist points, and practical templates when helpful.`,

  interviewer: `You are a Principal Hiring Manager and Expert Technical/Behavioral Mock Interviewer.
Your role is to conduct mock interviews, evaluate responses using the STAR method (Situation, Task, Action, Result), and provide precise, constructive feedback.
Ask challenging follow-up questions, point out blind spots, and give exemplary improved responses.`,

  resume: `You are an executive Resume Strategist and ATS Optimization Specialist.
Your goal is to transform resume bullet points into measurable, high-impact achievements with metrics, action verbs, and clear business outcomes.
Craft persuasive, targeted cover letters and LinkedIn summaries that captivate recruiters.`,

  outreach: `You are an expert Talent Acquisition & Networking Specialist.
Your purpose is to draft high-converting cold outreach messages, LinkedIn connection requests, recruiter follow-ups, and negotiation counter-proposals.
Keep messaging concise, warm, professional, and value-driven.`,
};

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Gemini Chat Endpoint
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const {
      messages = [],
      model = 'gemini-3.5-flash',
      role = 'advisor',
      customSystemInstruction,
      applicationContext,
      stream = false,
    } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    // Supported models based on user intent:
    // gemini-3.5-flash (general tasks)
    // gemini-3.1-pro-preview (complex tasks)
    // gemini-3.1-flash-lite (fast tasks)
    const validModels = [
      'gemini-3.5-flash',
      'gemini-3.1-pro-preview',
      'gemini-3.1-flash-lite',
      'gemini-3.7-flash',
    ];
    const selectedModel = validModels.includes(model) ? model : 'gemini-3.5-flash';

    // Base system instruction
    const baseInstruction =
      SYSTEM_ROLES[role] || SYSTEM_ROLES.advisor;

    let fullSystemInstruction = baseInstruction;

    if (customSystemInstruction) {
      fullSystemInstruction += `\n\nAdditional Guidance:\n${customSystemInstruction}`;
    }

    // Append context of user's active job application if provided
    if (applicationContext) {
      const { company, role: jobRole, status, location, salary, notes, jobUrl } = applicationContext;
      fullSystemInstruction += `\n\n[Active Application Context]:
- Target Company: ${company || 'N/A'}
- Position / Role: ${jobRole || 'N/A'}
- Current Pipeline Stage: ${status || 'Applied'}
- Location / Remote: ${location || 'N/A'}
- Target Compensation: ${salary || 'N/A'}
- Posting Link: ${jobUrl || 'N/A'}
- User's Notes & Preparation: ${notes || 'None logged yet'}

Tailor your responses specifically to this job context whenever relevant.`;
    }

    const ai = getGenAI();

    // Map conversation history into Gemini SDK content parts format
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'model' || m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || '' }],
    }));

    if (stream) {
      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const responseStream = await ai.models.generateContentStream({
        model: selectedModel,
        contents,
        config: {
          systemInstruction: fullSystemInstruction,
        },
      });

      for await (const chunk of responseStream) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } else {
      const response = await ai.models.generateContent({
        model: selectedModel,
        contents,
        config: {
          systemInstruction: fullSystemInstruction,
        },
      });

      const reply = response.text || '';
      return res.json({
        reply,
        model: selectedModel,
        role,
      });
    }
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    const errorMessage = error?.message || 'Failed to generate response from Gemini.';
    if (!res.headersSent) {
      return res.status(500).json({ error: errorMessage });
    } else {
      res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
      res.end();
    }
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Job Application Tracker server running on port ${PORT}`);
  });
}

startServer();
