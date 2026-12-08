import { ScanSeverity, WasteScanResult } from '../types/narmada';

export interface ResizedPhotoPayload {
  fileName: string;
  previewDataUrl: string;
  thumbnailDataUrl: string;
  base64Payload: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
  originalKb: number;
  resizedKb: number;
  colorMetrics: {
    avgBrightness: number;
    highSaturationRatio: number;
    brightFoamRatio: number;
    darkSludgeRatio: number;
    earthSiltRatio: number;
    algaeGreenRatio: number;
    clutterRatio: number;
    lowerCleanWaterRatio: number;
  };
}

export type VisionApiOutcome =
  | { status: 'ok'; result: WasteScanResult }
  | { status: 'no_api_key'; message: string }
  | { status: 'busy'; message: string }
  | { status: 'error'; message: string };

const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function resizeImageForEvidence(
  file: File,
): Promise<ResizedPhotoPayload> {
  if (!ACCEPTED_MIME_TYPES.has(file.type)) {
    throw new Error('Please select a JPG, PNG, or WEBP image file.');
  }

  const originalKb = Math.max(1, Math.round(file.size / 1024));
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('Could not decode the selected image file.'));
      element.src = objectUrl;
    });

    // Resize main inspection image to max 800px so floating plastics & shoreline waste stay crisp
    const maxDim = 800;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Sample pixel statistics for the transparent local demo analyzer
    const sampleW = 64;
    const sampleH = 64;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = sampleW;
    sampleCanvas.height = sampleH;
    const sampleCtx = sampleCanvas.getContext('2d');
    let avgBrightness = 128;
    let highSaturationRatio = 0;
    let brightFoamRatio = 0;
    let darkSludgeRatio = 0;
    let earthSiltRatio = 0;
    let algaeGreenRatio = 0;
    let clutterRatio = 0;
    let lowerCleanWaterRatio = 0;

    if (sampleCtx) {
      sampleCtx.drawImage(canvas, 0, 0, sampleW, sampleH);
      const { data } = sampleCtx.getImageData(0, 0, sampleW, sampleH);
      const totalPixels = sampleW * sampleH;
      const lowerStartRow = Math.floor(sampleH * 0.35);
      const lowerPixels = (sampleH - lowerStartRow) * sampleW;
      let brightnessSum = 0;
      let satCount = 0;
      let foamCount = 0;
      let sludgeCount = 0;
      let siltCount = 0;
      let algaeCount = 0;
      let clutterCount = 0;
      let lowerCleanWaterCount = 0;

      for (let y = 0; y < sampleH; y++) {
        for (let x = 0; x < sampleW; x++) {
          const i = (y * sampleW + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

          brightnessSum += luma;
          if (sat > 0.45 && maxC > 90) satCount++;
          if (luma > 205 && sat < 0.18) foamCount++;
          if (luma < 65 && sat < 0.3) sludgeCount++;
          if (r > g && g > b && r - b > 22 && luma >= 65 && luma <= 190) siltCount++;
          if (g > r + 10 && g > b + 8 && luma >= 45 && luma <= 185) algaeCount++;

          if (y >= lowerStartRow) {
            // Check only lower 65% water/shoreline zone so blue sky never triggers clean water
            if (b >= g * 0.92 && b > r + 14 && luma >= 65 && luma <= 215 && sat <= 0.55) {
              lowerCleanWaterCount++;
            }
            if (x > 0) {
              const prevI = i - 4;
              const diff =
                Math.abs(r - data[prevI]) +
                Math.abs(g - data[prevI + 1]) +
                Math.abs(b - data[prevI + 2]);
              if (diff > 95) clutterCount++;
            }
          }
        }
      }

      avgBrightness = Math.round(brightnessSum / totalPixels);
      highSaturationRatio = Number((satCount / totalPixels).toFixed(2));
      brightFoamRatio = Number((foamCount / totalPixels).toFixed(2));
      darkSludgeRatio = Number((sludgeCount / totalPixels).toFixed(2));
      earthSiltRatio = Number((siltCount / totalPixels).toFixed(2));
      algaeGreenRatio = Number((algaeCount / totalPixels).toFixed(2));
      clutterRatio = Number((clutterCount / Math.max(1, lowerPixels)).toFixed(2));
      lowerCleanWaterRatio = Number(
        (lowerCleanWaterCount / Math.max(1, lowerPixels)).toFixed(2),
      );
    }

    const outMime: 'image/jpeg' | 'image/webp' =
      file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const previewDataUrl = canvas.toDataURL(outMime, 0.85);
    const base64Payload = previewDataUrl.split(',')[1] ?? '';
    const resizedKb = Math.max(1, Math.round((base64Payload.length * 3) / 4 / 1024));

    // Create lightweight thumbnail (max 340px) for efficient Firestore persistence
    const thumbScale = Math.min(1, 340 / Math.max(targetW, targetH));
    const thumbW = Math.max(1, Math.round(targetW * thumbScale));
    const thumbH = Math.max(1, Math.round(targetH * thumbScale));
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = thumbW;
    thumbCanvas.height = thumbH;
    const thumbCtx = thumbCanvas.getContext('2d');
    let thumbnailDataUrl = previewDataUrl;
    if (thumbCtx) {
      thumbCtx.drawImage(canvas, 0, 0, thumbW, thumbH);
      thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);
    }

    return {
      fileName: file.name,
      previewDataUrl,
      thumbnailDataUrl,
      base64Payload,
      mimeType: outMime,
      width: targetW,
      height: targetH,
      originalKb,
      resizedKb,
      colorMetrics: {
        avgBrightness,
        highSaturationRatio,
        brightFoamRatio,
        darkSludgeRatio,
        earthSiltRatio,
        algaeGreenRatio,
        clutterRatio,
        lowerCleanWaterRatio,
      },
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function analyzePhotoWithServer(params: {
  base64Payload: string;
  mimeType: string;
  ghatTag: string;
  issueType?: string;
  notes?: string;
}): Promise<VisionApiOutcome> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch('/api/analyze-waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        imageBase64: params.base64Payload,
        mimeType: params.mimeType,
        ghatTag: params.ghatTag,
        issueType: params.issueType,
        notes: params.notes,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 503 && data?.code === 'MISSING_API_KEY') {
      return {
        status: 'no_api_key',
        message:
          data.error ||
          'GEMINI_API_KEY is not set on the server. Using local demo fallback analysis.',
      };
    }

    if (res.status === 503 || res.status === 429 || data?.code === 'MODEL_BUSY') {
      return {
        status: 'busy',
        message:
          data?.error ||
          'Cloud AI vision service is temporarily experiencing high demand.',
      };
    }

    if (!res.ok) {
      return {
        status: 'error',
        message:
          data?.error ||
          `Vision scan service returned HTTP ${res.status}. Please retry in a moment.`,
      };
    }

    const nowStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const isPolluted = Boolean(data.isPolluted);

    return {
      status: 'ok',
      result: {
        source: 'gemini-vision',
        modelLabel: data.model || 'gemini-4-hydrogen',
        isPolluted,
        wasteType: data.wasteType,
        severity: data.severity,
        confidencePct: data.confidencePct,
        visualCues: data.visualCues,
        recommendedAction: data.recommendedAction,
        escalationNote: data.escalationNote,
        rejectionReason: !isPolluted
          ? String(
              data.rejectionReason ||
                'Photo shows clean river water with no visible pollution or waste.',
            )
          : undefined,
        analyzedAt: `Today, ${nowStr}`,
      },
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 'busy',
        message:
          'Cloud AI vision check timed out due to high server demand.',
      };
    }
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Network error reaching /api/analyze-waste.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function runDemoFallbackAnalyzer(
  photo: ResizedPhotoPayload,
  ghatTag: string,
): WasteScanResult {
  const lowerName = photo.fileName.toLowerCase();
  const lowerCombined = `${photo.fileName} ${ghatTag}`.toLowerCase();
  const {
    highSaturationRatio,
    brightFoamRatio,
    darkSludgeRatio,
    earthSiltRatio,
    algaeGreenRatio,
    clutterRatio,
    lowerCleanWaterRatio,
  } = photo.colorMetrics;

  const nowStr = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const explicitCleanFilename =
    lowerName.includes('clean') ||
    lowerName.includes('clear') ||
    lowerName.includes('pure') ||
    lowerName.includes('healthy') ||
    lowerName.includes('fresh') ||
    lowerName.includes('gwarighat_real') ||
    lowerName.includes('bhedaghat_marble') ||
    lowerName.includes('dhuandhar');

  const explicitPollutionFilename =
    lowerName.includes('foam') ||
    lowerName.includes('drain') ||
    lowerName.includes('sewage') ||
    lowerName.includes('nallah') ||
    lowerName.includes('effluent') ||
    lowerName.includes('plastic') ||
    lowerName.includes('bottle') ||
    lowerName.includes('poly') ||
    lowerName.includes('trash') ||
    lowerName.includes('waste') ||
    lowerName.includes('dirty') ||
    lowerName.includes('pollut') ||
    lowerName.includes('garbage') ||
    lowerName.includes('dump') ||
    lowerName.includes('silt') ||
    lowerName.includes('mud');

  // Detect clean river water only when explicitly clean-named or lower water region is uniformly clear blue/teal with minimal clutter
  if (
    explicitCleanFilename ||
    (!explicitPollutionFilename &&
      lowerCleanWaterRatio >= 0.52 &&
      darkSludgeRatio < 0.08 &&
      brightFoamRatio < 0.1 &&
      highSaturationRatio < 0.06 &&
      earthSiltRatio < 0.1 &&
      algaeGreenRatio < 0.08 &&
      clutterRatio < 0.12)
  ) {
    return {
      source: 'demo-fallback',
      modelLabel: 'Local Visual Demo Analyzer',
      isPolluted: false,
      wasteType: 'Clean River / No Pollution Detected',
      severity: 'Low',
      confidencePct: 88,
      visualCues:
        'Clear river surface and clean shoreline profile with no floating trash, sewage foam, or dark outfall plume.',
      recommendedAction:
        'No municipal cleanup needed. Maintain routine ghat monitoring.',
      escalationNote:
        'Filtered out automatically — clean river photos are not forwarded to Admin.',
      rejectionReason:
        'The uploaded photo depicts clean river water with no visible waste, foam, or untreated drain discharge.',
      analyzedAt: `Today, ${nowStr}`,
    };
  }

  let wasteType = 'Organic / Household Refuse';
  let severity: ScanSeverity = 'Medium';
  let confidencePct = 79;
  let visualCues =
    'Mixed debris, surface discoloration, and shoreline litter clusters detected in the water/bank zone.';
  let recommendedAction =
    'Schedule ghat sanitation sweep and verify waste bin clearance along the steps.';
  let escalationNote = `Log cleanup ticket for ${ghatTag || 'Jabalpur Ghat Stretch'} with JMC ward sanitation team.`;

  if (
    lowerCombined.includes('foam') ||
    lowerCombined.includes('drain') ||
    lowerCombined.includes('sewage') ||
    lowerCombined.includes('nallah') ||
    lowerCombined.includes('effluent') ||
    (darkSludgeRatio > 0.25 && brightFoamRatio > 0.12) ||
    brightFoamRatio > 0.22
  ) {
    wasteType = 'Foam / Untreated Effluent';
    severity = 'High';
    confidencePct = 86;
    visualCues =
      'High-contrast dark effluent channel paired with bright surfactant foam clusters near water entry.';
    recommendedAction =
      'Inspect upstream interceptor weir and screen chamber for bypass overflow; collect DO/BOD grab sample.';
    escalationNote =
      'Priority escalation to JMC Drainage Division & MPPCB Jabalpur Regional Office for sewer-gap interception.';
  } else if (algaeGreenRatio >= 0.14) {
    wasteType = 'Algae Scum / Eutrophic Discharge';
    severity = algaeGreenRatio >= 0.26 ? 'High' : 'Medium';
    confidencePct = 83;
    visualCues =
      'Dense greenish algal bloom and stagnant nutrient-rich water surface along the ghat stretch.';
    recommendedAction =
      'Check nearby domestic greywater inlets and clear stagnant shoreline pockets.';
    escalationNote =
      'Flag eutrophication hotspot to MPPCB water quality team and JMC sanitation cell.';
  } else if (
    lowerCombined.includes('plastic') ||
    lowerCombined.includes('bottle') ||
    lowerCombined.includes('poly') ||
    lowerCombined.includes('wrapper') ||
    highSaturationRatio > 0.14 ||
    clutterRatio > 0.18
  ) {
    wasteType = 'Plastic & Packaging Waste';
    severity = highSaturationRatio > 0.25 || clutterRatio > 0.28 ? 'High' : 'Medium';
    confidencePct = 84;
    visualCues =
      'Scattered high-contrast surface litter consistent with floating polythene bags, bottles, and shoreline waste.';
    recommendedAction =
      'Deploy floating boom / manual net skimmer before downstream drift toward Bhedaghat gorge.';
    escalationNote =
      'Assign ghat volunteer cleanup crew and enforce single-use plastic prohibition at approach stalls.';
  } else if (
    lowerCombined.includes('silt') ||
    lowerCombined.includes('debris') ||
    lowerCombined.includes('construction') ||
    lowerCombined.includes('mud') ||
    earthSiltRatio > 0.26
  ) {
    wasteType = 'Construction / Silt Debris';
    severity = earthSiltRatio > 0.4 ? 'High' : 'Medium';
    confidencePct = 80;
    visualCues =
      'Dense mineral-brown sediment plume and bank-edge rubble increasing local turbidity.';
    recommendedAction =
      'Clear culvert silt trap and halt bankside dumping or uncontained excavation runoff.';
    escalationNote =
      'Notify Jabalpur Smart City / PWD site inspector for riparian buffer protection.';
  }

  return {
    source: 'demo-fallback',
    modelLabel: 'Local Visual Demo Analyzer',
    isPolluted: true,
    wasteType,
    severity,
    confidencePct,
    visualCues,
    recommendedAction,
    escalationNote,
    analyzedAt: `Today, ${nowStr}`,
  };
}
