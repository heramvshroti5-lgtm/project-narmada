import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const WASTE_SCAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    wasteType: {
      type: Type.STRING,
      description:
        'Primary category such as Plastic & Packaging Waste, Organic / Household Refuse, Foam / Untreated Effluent, Construction / Silt Debris, or Clear / Minimal Surface Debris.',
    },
    severity: {
      type: Type.STRING,
      description: 'Estimated ecological severity: High, Medium, or Low.',
    },
    confidencePct: {
      type: Type.INTEGER,
      description: 'Integer confidence percentage between 55 and 99.',
    },
    visualCues: {
      type: Type.STRING,
      description:
        'Concise 1-sentence factual description of what is visible in the photo.',
    },
    recommendedAction: {
      type: Type.STRING,
      description:
        'Specific field action such as ghat cleanup crew dispatch, interceptor weir check, or silt trap clearing.',
    },
    escalationNote: {
      type: Type.STRING,
      description:
        'Concise civic escalation note referencing Jabalpur Municipal Corporation (JMC) or MPPCB inspection when needed.',
    },
  },
  required: [
    'wasteType',
    'severity',
    'confidencePct',
    'visualCues',
    'recommendedAction',
    'escalationNote',
  ],
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.post('/api/analyze-waste', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets or use the Local Demo Analyzer.',
      });
      return;
    }

    const { imageBase64, mimeType, ghatTag } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      ghatTag?: string;
    };

    if (!imageBase64 || !mimeType) {
      res.status(400).json({
        code: 'INVALID_PAYLOAD',
        error: 'Both imageBase64 and mimeType are required for vision analysis.',
      });
      return;
    }

    const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMime.includes(mimeType)) {
      res.status(400).json({
        code: 'UNSUPPORTED_IMAGE_TYPE',
        error: 'Only JPG, PNG, and WEBP image formats are supported.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const zoneContext = ghatTag
        ? `Location tag provided by citizen: ${ghatTag} along the Narmada River in Jabalpur.`
        : 'Location: Narmada River stretch in Jabalpur, Madhya Pradesh.';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: `${zoneContext} Analyze this field photo for river conservation monitoring. Classify the dominant waste or discharge type (e.g., Plastic & Packaging Waste, Organic / Household Refuse, Foam / Untreated Effluent, Construction / Silt Debris, or Clear / Minimal Surface Debris), estimate severity (High, Medium, or Low) and confidence percentage (55-99), summarize the visible cues objectively in one sentence, and give a practical municipal/ghat cleanup or drain inspection action and escalation note.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are an environmental river-conservation image analyst for Project Narmada in Jabalpur. Be factual, concise, and never invent elements not visible in the image.',
          responseMimeType: 'application/json',
          responseSchema: WASTE_SCAN_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          code: 'EMPTY_MODEL_RESPONSE',
          error: 'Vision model returned an empty response.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const normalizedSeverity =
        parsed.severity === 'High' ||
        parsed.severity === 'Medium' ||
        parsed.severity === 'Low'
          ? parsed.severity
          : 'Medium';

      res.json({
        source: 'gemini-vision',
        model: 'gemini-4-hydrogen',
        wasteType: String(parsed.wasteType || 'Organic / Household Refuse'),
        severity: normalizedSeverity,
        confidencePct: Math.min(99, Math.max(50, Number(parsed.confidencePct) || 82)),
        visualCues: String(parsed.visualCues || 'Surface waste or discharge observed.'),
        recommendedAction: String(
          parsed.recommendedAction || 'Dispatch ghat inspection team.',
        ),
        escalationNote: String(
          parsed.escalationNote || 'Escalate to Jabalpur Municipal Corporation sanitation cell.',
        ),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unexpected vision analysis failure.';
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as { status?: number }).status === 'number'
          ? (err as { status: number }).status
          : 500;

      res.status(status >= 400 && status < 600 ? status : 500).json({
        code: 'GEMINI_API_ERROR',
        error: message,
      });
    }
  });

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Project Narmada server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
