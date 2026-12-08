import React, { useState, useRef } from 'react';
import { Camera, Upload, Download, RotateCcw, Sparkles, Compass, Anchor } from 'lucide-react';
import Button from '@/components/ui/Button';

type FrameStyle = 'pirate' | 'archival' | 'mashaal' | 'navy';

interface FrameThemeConfig {
  label: string;
  bg: string;
  bgGradient: string;
  text: string;
  accent: string;
  gold: string;
  border: string;
  innerBorder: string;
  isPirate?: boolean;
  isDark?: boolean;
}

const FRAME_THEMES: Record<FrameStyle, FrameThemeConfig> = {
  pirate: {
    label: "Pirate's Parchment",
    bg: '#E8D5AE',
    bgGradient:
      'radial-gradient(ellipse at 50% 42%, #F3E5C8 0%, #E3C998 60%, #C49B63 100%)',
    text: '#2B180E',
    accent: '#8B1E1E',
    gold: '#9E6F21',
    border: '#5A381E',
    innerBorder: '#8C6239',
    isPirate: true,
  },
  archival: {
    label: '1928 Archival Linen',
    bg: '#FAF6EE',
    bgGradient:
      'radial-gradient(ellipse at 50% 35%, #FFFDF8 0%, #FAF4E6 65%, #EAE0CC 100%)',
    text: '#1C1917',
    accent: '#8B2630',
    gold: '#B48834',
    border: '#CBBBA0',
    innerBorder: '#D8CCB6',
  },
  mashaal: {
    label: 'Mashaal Night',
    bg: '#0B0E14',
    bgGradient:
      'radial-gradient(ellipse at 50% 30%, #161C28 0%, #0D1119 65%, #06080C 100%)',
    text: '#F5EFE6',
    accent: '#EA580C',
    gold: '#D4AF37',
    border: '#C9A050',
    innerBorder: '#8D6E32',
    isDark: true,
  },
  navy: {
    label: 'Boat Club Navy',
    bg: '#112538',
    bgGradient:
      'radial-gradient(ellipse at 50% 30%, #193652 0%, #112538 65%, #0A1724 100%)',
    text: '#FAF6EE',
    accent: '#D4AF37',
    gold: '#D4AF37',
    border: '#3B6084',
    innerBorder: '#C9A050',
    isDark: true,
  },
};

function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha = 0.22) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.lineTo(r * 0.18, -r * 0.18);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -r * 1.15);
    ctx.lineTo(-r * 0.18, -r * 0.18);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawWaxSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, sealColor: string, goldColor: string) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer irregular wax rim
  ctx.fillStyle = sealColor;
  ctx.beginPath();
  const lobes = 16;
  for (let i = 0; i <= lobes * 4; i++) {
    const angle = (i / (lobes * 4)) * Math.PI * 2;
    const wobble = 1 + 0.06 * Math.sin(angle * lobes) + 0.03 * Math.cos(angle * 7);
    const px = Math.cos(angle) * r * wobble;
    const py = Math.sin(angle) * r * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Embossed inner ring
  ctx.strokeStyle = goldColor;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Seal text
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#FAF6EE';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('99TH', 0, -4);
  ctx.font = 'bold 10px monospace';
  ctx.fillText('1928', 0, 14);
  ctx.restore();
}

export default function PhotoStripStudio() {
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState('');
  const [batchText, setBatchText] = useState('99th Regatta • Mula River');
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('pirate');
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      alert('Camera access unavailable. Please upload a photo instead.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setPhotoSrc(canvas.toDataURL('image/jpeg', 0.9));
    }
    stopCamera();
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!photoSrc) return;
    const theme = FRAME_THEMES[frameStyle];
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1140;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // 1. Textured Radial Background
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height * 0.4,
        80,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.85,
      );
      if (theme.isPirate) {
        grad.addColorStop(0, '#F5E8CA');
        grad.addColorStop(0.6, '#E2C692');
        grad.addColorStop(1, '#BC8F54');
      } else if (frameStyle === 'archival') {
        grad.addColorStop(0, '#FFFDF8');
        grad.addColorStop(0.7, '#FAF4E6');
        grad.addColorStop(1, '#E6D9C2');
      } else if (frameStyle === 'mashaal') {
        grad.addColorStop(0, '#181F2D');
        grad.addColorStop(0.7, '#0D1119');
        grad.addColorStop(1, '#06080C');
      } else {
        grad.addColorStop(0, '#1B3A57');
        grad.addColorStop(0.7, '#112538');
        grad.addColorStop(1, '#081420');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle parchment/paper vignette for pirate theme
      if (theme.isPirate) {
        const edgeGrad = ctx.createRadialGradient(
          canvas.width / 2,
          canvas.height / 2,
          canvas.width * 0.35,
          canvas.width / 2,
          canvas.height / 2,
          canvas.width * 0.78,
        );
        edgeGrad.addColorStop(0, 'rgba(90, 56, 30, 0)');
        edgeGrad.addColorStop(1, 'rgba(65, 36, 14, 0.28)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // 2. Outer & Inner Double-Rule Heritage Border
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

      ctx.strokeStyle = theme.innerBorder;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

      // Corner brass rivets
      const corners = [
        [44, 44],
        [canvas.width - 44, 44],
        [44, canvas.height - 44],
        [canvas.width - 44, canvas.height - 44],
      ];
      corners.forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = theme.gold;
        ctx.fill();
      });

      // 3. Photo Matte & Shadow
      const px = 62;
      const py = 66;
      const pw = canvas.width - 124;
      const ph = 770;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = theme.isDark ? '#05070B' : '#2B180E';
      ctx.fillRect(px - 4, py - 4, pw + 8, ph + 8);
      ctx.restore();

      // Center-crop image into photo area
      const imgAspect = img.width / img.height;
      const boxAspect = pw / ph;
      let sx = 0,
        sy = 0,
        sw = img.width,
        sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);

      // Subtle warm vintage tint over photo for pirate/archival realism
      if (theme.isPirate) {
        ctx.fillStyle = 'rgba(138, 92, 36, 0.10)';
        ctx.fillRect(px, py, pw, ph);
      }

      // Inner photo border
      ctx.strokeStyle = theme.gold;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);
      ctx.globalAlpha = 1;

      // 4. Compass Rose Watermark in Footer
      if (theme.isPirate) {
        drawCompassRose(ctx, 640, 995, 58, theme.border, 0.2);
      }

      // 5. Caption Footer
      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 19px monospace';
      ctx.fillText(
        theme.isPirate ? 'COEP BOAT CLUB • CAPTAIN’S LOG • EST. 1928' : 'COEP BOAT CLUB • EST. 1928',
        62,
        895,
      );

      ctx.fillStyle = theme.text;
      ctx.font = 'italic bold 48px Georgia, serif';
      ctx.fillText(visitorName.trim() || 'Forge in Legacy', 62, 958);

      ctx.fillStyle = theme.text;
      ctx.globalAlpha = 0.78;
      ctx.font = '22px Georgia, serif';
      ctx.fillText(batchText.trim() || '99th Regatta • Mula River', 62, 1008);
      ctx.globalAlpha = 1;

      // Coordinates line for Pirate theme
      if (theme.isPirate) {
        ctx.fillStyle = theme.gold;
        ctx.font = 'bold 15px monospace';
        ctx.fillText('18.529° N • 73.856° E • MULA RIVER FLEET', 62, 1052);
      }

      // 6. Realistic Wax Seal Stamp
      drawWaxSeal(ctx, 775, 995, 48, theme.accent, theme.gold);

      const link = document.createElement('a');
      link.download = `COEP_Regatta_99_${frameStyle}_Souvenir.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = photoSrc;
  };

  const activeTheme = FRAME_THEMES[frameStyle];

  return (
    <div className="rounded-2xl border border-river-mist bg-river-surface p-6 sm:p-10 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-mashaal-ember">
              Souvenir Studio
            </span>
            <h3 className="mt-2 font-cinzel text-3xl sm:text-4xl font-semibold text-steel-light">
              99th Regatta Keepsake Frame
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-steel leading-relaxed">
              Capture a portrait or upload a Boat Club memory, pick a tactile archival or pirate parchment frame, and download your PNG keepsake.
            </p>
          </div>

          {/* Camera / Upload Triggers */}
          <div className="flex flex-wrap gap-3">
            {!cameraActive ? (
              <Button variant="secondary" size="sm" type="button" onClick={startCamera} className="gap-2">
                <Camera size={14} />
                <span>Use Camera</span>
              </Button>
            ) : (
              <Button variant="ember" size="sm" type="button" onClick={capturePhoto} className="gap-2">
                <Sparkles size={14} />
                <span>Capture Now</span>
              </Button>
            )}

            <label className="cursor-pointer inline-flex items-center gap-2 rounded-md border border-river-mist bg-river-abyss px-4 py-2 text-xs font-semibold uppercase tracking-wider text-steel-light hover:border-champagne transition-colors">
              <Upload size={14} />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </label>

            {photoSrc && (
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => {
                  setPhotoSrc(null);
                  stopCamera();
                }}
                className="gap-1.5"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </Button>
            )}
          </div>

          {/* Frame Selector */}
          <div>
            <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-steel-dim mb-2">
              Frame Style
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(FRAME_THEMES) as FrameStyle[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFrameStyle(key)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold border transition-all ${
                    frameStyle === key
                      ? 'border-mashaal-ember bg-mashaal-ember text-white shadow-sm'
                      : 'border-river-mist bg-river-abyss text-steel hover:text-steel-light'
                  }`}
                >
                  {FRAME_THEMES[key].label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Stamp Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                Your Name / Crew
              </label>
              <input
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Batch of 2027"
                className="w-full rounded-md border border-river-mist bg-river-abyss px-3.5 py-2 text-steel-light focus:border-champagne focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-steel-dim mb-1">
                Caption Line
              </label>
              <input
                type="text"
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                placeholder="99th Regatta • Mula River"
                className="w-full rounded-md border border-river-mist bg-river-abyss px-3.5 py-2 text-steel-light focus:border-champagne focus:outline-none"
              />
            </div>
          </div>

          {photoSrc && (
            <Button variant="primary" size="md" type="button" onClick={handleDownload} className="gap-2">
              <Download size={15} />
              <span>Download Keepsake PNG</span>
            </Button>
          )}
        </div>

        {/* Live Realistic Keepsake Preview */}
        <div className="lg:col-span-6 flex justify-center">
          <div
            style={{
              background: activeTheme.bgGradient,
              borderColor: activeTheme.border,
              color: activeTheme.text,
            }}
            className="relative w-full max-w-sm rounded-lg border-2 p-3.5 shadow-[0_26px_60px_-15px_rgba(0,0,0,0.42)] transition-all duration-300"
          >
            {/* Inner Double-Rule Heritage Frame + Corner Brass Rivets */}
            <div
              style={{ borderColor: activeTheme.innerBorder }}
              className="relative border p-3.5 rounded-sm"
            >
              {/* 4 Corner Brass Rivets */}
              <span style={{ backgroundColor: activeTheme.gold }} className="absolute -top-1 -left-1 h-2 w-2 rounded-full shadow-sm" />
              <span style={{ backgroundColor: activeTheme.gold }} className="absolute -top-1 -right-1 h-2 w-2 rounded-full shadow-sm" />
              <span style={{ backgroundColor: activeTheme.gold }} className="absolute -bottom-1 -left-1 h-2 w-2 rounded-full shadow-sm" />
              <span style={{ backgroundColor: activeTheme.gold }} className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full shadow-sm" />

              {/* Photo Matte Window with Realistic Recessed Shadow */}
              <div
                style={{ borderColor: activeTheme.gold }}
                className="relative aspect-[4/4.1] w-full overflow-hidden rounded-[3px] border bg-black/20 flex items-center justify-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.45),0_6px_16px_rgba(0,0,0,0.22)]"
              >
                {cameraActive ? (
                  <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                ) : photoSrc ? (
                  <>
                    <img
                      src={photoSrc}
                      alt="Souvenir Preview"
                      className={`h-full w-full object-cover ${
                        activeTheme.isPirate ? 'sepia-[0.22] contrast-[1.06]' : ''
                      }`}
                    />
                    {/* Subtle film edge vignette for realism */}
                    <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(0,0,0,0.35)]" />
                  </>
                ) : (
                  <div className="text-center p-6 opacity-65">
                    <Camera size={32} className="mx-auto mb-2" />
                    <p className="font-mono text-[11px] uppercase tracking-wider">
                      Camera or Upload Preview
                    </p>
                  </div>
                )}

                {/* Subtle Pirate / Maritime Corner Tag on Photo */}
                {activeTheme.isPirate && (
                  <div className="pointer-events-none absolute top-2.5 right-2.5 flex items-center gap-1 rounded-sm bg-[#2B180E]/75 px-2 py-0.5 backdrop-blur-[2px] border border-[#D4AF37]/40">
                    <Anchor size={10} className="text-[#D4AF37]" />
                    <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-[#F3E5C8]">
                      LOG 1928
                    </span>
                  </div>
                )}
              </div>

              {/* Footer Typography + Compass Watermark + Wax Seal */}
              <div className="relative mt-4 pt-1.5 flex items-end justify-between gap-2">
                {/* Compass Rose Watermark (Pirate theme) */}
                {activeTheme.isPirate && (
                  <Compass
                    size={64}
                    style={{ color: activeTheme.border }}
                    className="pointer-events-none absolute right-11 -bottom-1 opacity-15"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <p
                    style={{ color: activeTheme.accent }}
                    className="font-mono text-[9.5px] font-bold tracking-[0.22em] uppercase truncate"
                  >
                    {activeTheme.isPirate
                      ? 'COEP Boat Club • Captain’s Log'
                      : 'COEP Boat Club • Est. 1928'}
                  </p>
                  <p className="font-playfair text-[1.45rem] leading-tight italic font-semibold mt-1 truncate">
                    {visitorName.trim() || 'Forge in Legacy'}
                  </p>
                  <p className="mt-1 text-[11px] opacity-80 truncate">
                    {batchText.trim() || '99th Regatta • Mula River'}
                  </p>
                  {activeTheme.isPirate && (
                    <p
                      style={{ color: activeTheme.gold }}
                      className="mt-1 font-mono text-[8.5px] font-bold tracking-[0.18em] uppercase"
                    >
                      18.529° N • 73.856° E
                    </p>
                  )}
                </div>

                {/* Realistic Crimson Wax Seal */}
                <div
                  style={{
                    backgroundColor: activeTheme.accent,
                    borderColor: activeTheme.gold,
                  }}
                  className="relative shrink-0 flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 shadow-[0_4px_12px_rgba(0,0,0,0.35),inset_0_2px_4px_rgba(255,255,255,0.25)]"
                >
                  <span className="font-cinzel text-[11px] font-bold leading-none text-[#FAF6EE]">
                    99TH
                  </span>
                  <span className="font-mono text-[7px] font-bold tracking-wider text-[#FAF6EE]/85 mt-0.5">
                    1928
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
