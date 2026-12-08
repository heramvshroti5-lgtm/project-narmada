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
  };
}

export type VisionApiOutcome =
  | { status: 'ok'; result: WasteScanResult }
  | { status: 'no_api_key'; message: string }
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

    // Resize main inspection image to max 960px for fast upload & low memory
    const maxDim = 960;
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

    if (sampleCtx) {
      sampleCtx.drawImage(canvas, 0, 0, sampleW, sampleH);
      const { data } = sampleCtx.getImageData(0, 0, sampleW, sampleH);
      const totalPixels = sampleW * sampleH;
      let brightnessSum = 0;
      let satCount = 0;
      let foamCount = 0;
      let sludgeCount = 0;
      let siltCount = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

        brightnessSum += luma;
        if (sat > 0.48 && maxC > 95) satCount++;
        if (luma > 205 && sat < 0.18) foamCount++;
        if (luma < 65 && sat < 0.3) sludgeCount++;
        if (r > g && g > b && r - b > 26 && luma >= 75 && luma <= 185) siltCount++;
      }

      avgBrightness = Math.round(brightnessSum / totalPixels);
      highSaturationRatio = Number((satCount / totalPixels).toFixed(2));
      brightFoamRatio = Number((foamCount / totalPixels).toFixed(2));
      darkSludgeRatio = Number((sludgeCount / totalPixels).toFixed(2));
      earthSiltRatio = Number((siltCount / totalPixels).toFixed(2));
    }

    const outMime: 'image/jpeg' | 'image/webp' =
      file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const previewDataUrl = canvas.toDataURL(outMime, 0.82);
    const base64Payload = previewDataUrl.split(',')[1] ?? '';
    const resizedKb = Math.max(1, Math.round((base64Payload.length * 3) / 4 / 1024));

    // Create lightweight thumbnail (max 340px) for efficient localStorage persistence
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
}): Promise<VisionApiOutcome> {
  try {
    const res = await fetch('/api/analyze-waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: params.base64Payload,
        mimeType: params.mimeType,
        ghatTag: params.ghatTag,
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

    if (!res.ok) {
      return {
        status: 'error',
        message:
          data?.error ||
          `Vision scan service returned HTTP ${res.status}. Check Settings > Secrets or retry.`,
      };
    }

    const nowStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    return {
      status: 'ok',
      result: {
        source: 'gemini-vision',
        modelLabel: data.model || 'gemini-4-hydrogen',
        wasteType: data.wasteType,
        severity: data.severity,
        confidencePct: data.confidencePct,
        visualCues: data.visualCues,
        recommendedAction: data.recommendedAction,
        escalationNote: data.escalationNote,
        analyzedAt: `Today, ${nowStr}`,
      },
    };
  } catch (err: unknown) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Network error reaching /api/analyze-waste.',
    };
  }
}

export function runDemoFallbackAnalyzer(
  photo: ResizedPhotoPayload,
  ghatTag: string,
): WasteScanResult {
  const lowerName = `${photo.fileName} ${ghatTag}`.toLowerCase();
  const {
    highSaturationRatio,
    brightFoamRatio,
    darkSludgeRatio,
    earthSiltRatio,
  } = photo.colorMetrics;

  const nowStr = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  let wasteType = 'Organic / Household Refuse';
  let severity: ScanSeverity = 'Medium';
  let confidencePct = 78;
  let visualCues =
    'Mixed organic debris and surface discoloration detected along the shoreline profile.';
  let recommendedAction =
    'Schedule ghat sanitation sweep and verify waste bin clearance along the steps.';
  let escalationNote = `Log cleanup ticket for ${ghatTag || 'Jabalpur Ghat Stretch'} with JMC ward sanitation team.`;

  if (
    lowerName.includes('foam') ||
    lowerName.includes('drain') ||
    lowerName.includes('sewage') ||
    lowerName.includes('nallah') ||
    lowerName.includes('effluent') ||
    (darkSludgeRatio > 0.28 && brightFoamRatio > 0.14) ||
    brightFoamRatio > 0.24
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
  } else if (
    lowerName.includes('plastic') ||
    lowerName.includes('bottle') ||
    lowerName.includes('poly') ||
    lowerName.includes('wrapper') ||
    highSaturationRatio > 0.2
  ) {
    wasteType = 'Plastic & Packaging Waste';
    severity = highSaturationRatio > 0.3 ? 'High' : 'Medium';
    confidencePct = 84;
    visualCues =
      'Multiple synthetic color clusters consistent with floating polythene bags, bottles, and packaging litter.';
    recommendedAction =
      'Deploy floating boom / manual net skimmer before downstream drift toward Bhedaghat gorge.';
    escalationNote =
      'Assign ghat volunteer cleanup crew and enforce single-use plastic prohibition at approach stalls.';
  } else if (
    lowerName.includes('silt') ||
    lowerName.includes('debris') ||
    lowerName.includes('construction') ||
    lowerName.includes('mud') ||
    earthSiltRatio > 0.34
  ) {
    wasteType = 'Construction / Silt Debris';
    severity = earthSiltRatio > 0.45 ? 'High' : 'Medium';
    confidencePct = 80;
    visualCues =
      'Dense mineral-brown sediment plume and bank-edge rubble increasing local turbidity.';
    recommendedAction =
      'Clear culvert silt trap and halt bankside dumping or uncontained excavation runoff.';
    escalationNote =
      'Notify Jabalpur Smart City / PWD site inspector for riparian buffer protection.';
  } else if (darkSludgeRatio < 0.1 && highSaturationRatio < 0.08) {
    wasteType = 'Organic / Household Refuse';
    severity = 'Low';
    confidencePct = 74;
    visualCues =
      'Minor scattered floral or organic shoreline residue without heavy foam or dark sewage plumes.';
    recommendedAction =
      'Route biodegradable floral waste to ghat composting pit during routine morning clearance.';
    escalationNote =
      'Routine watch status; keep standard ghat bin collection active.';
  }

  return {
    source: 'demo-fallback',
    modelLabel: 'Local Visual Demo Analyzer',
    wasteType,
    severity,
    confidencePct,
    visualCues,
    recommendedAction,
    escalationNote,
    analyzedAt: `Today, ${nowStr}`,
  };
}
