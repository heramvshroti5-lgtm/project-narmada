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
    visualCues: {
      type: Type.STRING,
      description:
        'Concise 1-2 sentence factual observation of the entire image: water color/clarity (clear blue vs murky, muddy brown, dark grey, greenish algae), floating bottles/plastics/flowers/debris, foam/scum/oil sheen, drain discharge, and garbage on ghat steps or shoreline.',
    },
    wasteType: {
      type: Type.STRING,
      description:
        'Primary category such as Plastic & Packaging Waste, Organic / Household Refuse, Foam / Untreated Effluent, Turbid / Contaminated Water Plume, Construction / Silt Debris, or Clean River / No Pollution Detected.',
    },
    severity: {
      type: Type.STRING,
      description: 'Estimated ecological severity: High, Medium, or Low.',
    },
    isPolluted: {
      type: Type.BOOLEAN,
      description:
        'True if ANY part of the water, ghat steps, or shoreline shows visible waste, floating plastic/wrappers/bottles, organic/floral garbage piles, drain/sewage outfall, murky/brown/black/grey/greenish contaminated water, algae scum, surfactant foam, oil sheen, or bankside dumping. False ONLY when the entire visible river and banks look genuinely clean and unpolluted, or the photo is unrelated/unreadable.',
    },
    confidencePct: {
      type: Type.INTEGER,
      description: 'Integer confidence percentage between 55 and 99.',
    },
    recommendedAction: {
      type: Type.STRING,
      description:
        'Specific field action such as ghat cleanup crew dispatch, interceptor weir check, or no intervention needed if river is clean.',
    },
    escalationNote: {
      type: Type.STRING,
      description:
        'Concise civic escalation note referencing Jabalpur Municipal Corporation (JMC) or MPPCB inspection when polluted, or verification note if clean.',
    },
    rejectionReason: {
      type: Type.STRING,
      description:
        'If isPolluted is false, explain clearly in 1 sentence why the photo appears clean or unrelated so the report is not sent to Admin. Empty string if isPolluted is true.',
    },
  },
  required: [
    'visualCues',
    'wasteType',
    'severity',
    'isPolluted',
    'confidencePct',
    'recommendedAction',
    'escalationNote',
    'rejectionReason',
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

    const { imageBase64, mimeType, ghatTag, issueType, notes } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      ghatTag?: string;
      issueType?: string;
      notes?: string;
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
        ? `Location tag: ${ghatTag} along the Narmada River in Jabalpur.`
        : 'Location: Narmada River stretch in Jabalpur, Madhya Pradesh.';
      const claimContext = [
        issueType ? `Citizen claimed issue: ${issueType}.` : '',
        notes ? `Citizen notes: ${notes.slice(0, 300)}.` : '',
      ]
        .filter(Boolean)
        .join(' ');

      const promptText = `${zoneContext} ${claimContext} Carefully inspect every region of the photo—center water, shallow edges, shoreline, ghat steps, drain pipes, and corners. First describe objectively what you see in visualCues. Set isPolluted=true if ANY pollution is visible anywhere in the frame: floating plastic/bottles/bags/wrappers, scattered trash or floral/household garbage on steps or banks, bankside rubble/dumping, untreated drain or nallah discharge, murky/brown/muddy/dark grey/black/greenish contaminated water, algae scum, white foam/froth, or oil sheen. Do NOT mark a photo clean just because part of the water or background sky looks calm if trash, murky discoloration, algae, foam, or shoreline dumping appears anywhere. Set isPolluted=false ONLY when the visible water AND shoreline/ghat steps clearly look clean and unpolluted, or the photo does not show a river/drain/waterfront at all. When isPolluted=false, provide a 1-sentence rejectionReason.`;

      const systemInstructionText =
        'You are an environmental river-conservation image analyst for Project Narmada in Jabalpur. Real citizen field photos often show trash near the riverbank, floating plastics in calm water, muddy/turbid/greyish/greenish contaminated water, or small drain outfalls. Always report isPolluted=true when ANY visible waste, murky/discolored water, algae, foam, or shoreline dumping is present. Only return isPolluted=false if the entire visible river and shoreline genuinely look clean and trash-free or unrelated.';

      const callVisionModel = async (
        modelName: 'gemini-3.1-flash-lite' | 'gemini-4-hydrogen',
        level: ThinkingLevel,
        timeoutMs: number,
      ) =>
        ai.models.generateContent({
          model: modelName,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
              {
                text: promptText,
              },
            ],
          },
          config: {
            systemInstruction: systemInstructionText,
            responseMimeType: 'application/json',
            responseSchema: WASTE_SCAN_SCHEMA,
            thinkingConfig: { thinkingLevel: level },
            abortSignal: AbortSignal.timeout(timeoutMs),
          },
        });

      let usedModel: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite' =
        'gemini-4-hydrogen';
      let response;
      try {
        response = await callVisionModel(
          'gemini-4-hydrogen',
          ThinkingLevel.LOW,
          6500,
        );
      } catch (primaryErr: unknown) {
        const status =
          typeof primaryErr === 'object' &&
          primaryErr !== null &&
          'status' in primaryErr &&
          typeof (primaryErr as { status?: number }).status === 'number'
            ? (primaryErr as { status: number }).status
            : 500;
        const isTimeout =
          primaryErr instanceof Error &&
          (primaryErr.name === 'TimeoutError' || primaryErr.name === 'AbortError');
        if (isTimeout || status === 503 || status === 429 || status === 404) {
          usedModel = 'gemini-3.1-flash-lite';
          response = await callVisionModel(
            'gemini-3.1-flash-lite',
            ThinkingLevel.MINIMAL,
            4500,
          );
        } else {
          throw primaryErr;
        }
      }

      const rawText = (response?.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          code: 'EMPTY_MODEL_RESPONSE',
          error: 'Vision model returned an empty response.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const isPolluted =
        parsed.isPolluted === true || parsed.isPolluted === 'true';
      const normalizedSeverity =
        parsed.severity === 'High' ||
        parsed.severity === 'Medium' ||
        parsed.severity === 'Low'
          ? parsed.severity
          : isPolluted
          ? 'Medium'
          : 'Low';

      res.json({
        source: 'gemini-vision',
        model: usedModel,
        isPolluted,
        wasteType: String(
          parsed.wasteType ||
            (isPolluted
              ? 'Organic / Household Refuse'
              : 'Clean River / No Pollution Detected'),
        ),
        severity: normalizedSeverity,
        confidencePct: Math.min(99, Math.max(50, Number(parsed.confidencePct) || 82)),
        visualCues: String(
          parsed.visualCues ||
            (isPolluted
              ? 'Surface waste or discharge observed.'
              : 'Clear river surface without visible waste or drain plume.'),
        ),
        recommendedAction: String(
          parsed.recommendedAction ||
            (isPolluted
              ? 'Dispatch ghat inspection team.'
              : 'No municipal cleanup required; keep routine monitoring active.'),
        ),
        escalationNote: String(
          parsed.escalationNote ||
            (isPolluted
              ? 'Escalate to Jabalpur Municipal Corporation sanitation cell.'
              : 'Filtered out by AI verification before Admin dispatch.'),
        ),
        rejectionReason: isPolluted
          ? ''
          : String(
              parsed.rejectionReason ||
                'The uploaded photo appears to show clean river water with no visible waste or drain discharge.',
            ),
      });
    } catch (err: unknown) {
      let message =
        err instanceof Error ? err.message : 'Unexpected vision analysis failure.';
      try {
        const parsedErr = JSON.parse(message);
        if (parsedErr?.error?.message) {
          message = String(parsedErr.error.message);
        }
      } catch {
        // keep plain string message
      }
      const isTimeout =
        err instanceof Error &&
        (err.name === 'TimeoutError' || err.name === 'AbortError');
      const status = isTimeout
        ? 503
        : typeof err === 'object' &&
          err !== null &&
          'status' in err &&
          typeof (err as { status?: number }).status === 'number'
        ? (err as { status: number }).status
        : 500;

      const isBusy = status === 503 || status === 429 || isTimeout;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        code: isBusy ? 'MODEL_BUSY' : 'GEMINI_API_ERROR',
        error: isBusy
          ? 'Gemini Vision is currently experiencing high demand. You can retry or run the Local Visual Verifier.'
          : message,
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
