import React, { useState, useRef } from 'react';
import { Camera, Upload, Download, RotateCcw, Sparkles } from 'lucide-react';
import Button from '@/components/ui/Button';

type FrameStyle = 'archival' | 'mashaal' | 'navy';

const FRAME_THEMES: Record<FrameStyle, { label: string; bg: string; text: string; accent: string; border: string }> = {
  archival: {
    label: '1928 Archival Linen',
    bg: '#FAF6EE',
    text: '#1C1917',
    accent: '#8B2630',
    border: '#D5C8B0',
  },
  mashaal: {
    label: 'Mashaal Night',
    bg: '#0B0E14',
    text: '#F5EFE6',
    accent: '#EA580C',
    border: '#C9A050',
  },
  navy: {
    label: 'Boat Club Navy',
    bg: '#13293D',
    text: '#FAF6EE',
    accent: '#C9A050',
    border: '#2A4A6B',
  },
};

export default function PhotoStripStudio() {
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState('');
  const [batchText, setBatchText] = useState('99th Regatta • Mula River');
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('archival');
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
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Background card
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer hairline border
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      // Photo area (4:4 square-ish portrait crop)
      const px = 56;
      const py = 56;
      const pw = canvas.width - 112;
      const ph = 780;

      // Center-crop image into photo area
      const imgAspect = img.width / img.height;
      const boxAspect = pw / ph;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);

      // Caption footer
      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 20px monospace';
      ctx.fillText('COEP BOAT CLUB • EST. 1928', 56, 890);

      ctx.fillStyle = theme.text;
      ctx.font = 'italic 46px Georgia, serif';
      ctx.fillText(visitorName.trim() || 'Forged in Legacy', 56, 955);

      ctx.fillStyle = theme.text;
      ctx.globalAlpha = 0.72;
      ctx.font = '22px sans-serif';
      ctx.fillText(batchText.trim() || '99th Regatta • Mula River', 56, 1005);
      ctx.globalAlpha = 1;

      // Stamp
      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('99TH EDITION', 620, 1045);

      const link = document.createElement('a');
      link.download = `COEP_Regatta_99_Souvenir.png`;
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
              Capture a portrait or upload a Boat Club memory, choose an archival frame, and download your 99th Regatta keepsake.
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
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold border transition-colors ${
                    frameStyle === key
                      ? 'border-mashaal-ember bg-mashaal-ember text-white'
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

        {/* Live Polaroid Preview */}
        <div className="lg:col-span-6 flex justify-center">
          <div
            style={{
              backgroundColor: activeTheme.bg,
              borderColor: activeTheme.border,
              color: activeTheme.text,
            }}
            className="w-full max-w-sm rounded-lg border-2 p-5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.28)] transition-colors duration-300"
          >
            <div className="aspect-[4/4.2] w-full overflow-hidden rounded bg-black/15 flex items-center justify-center relative">
              {cameraActive ? (
                <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
              ) : photoSrc ? (
                <img src={photoSrc} alt="Souvenir Preview" className="h-full w-full object-cover" />
              ) : (
                <div className="text-center p-6 opacity-60">
                  <Camera size={32} className="mx-auto mb-2" />
                  <p className="font-mono text-[11px] uppercase tracking-wider">
                    Camera or Upload Preview
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-2">
              <p style={{ color: activeTheme.accent }} className="font-mono text-[10px] font-bold tracking-[0.25em] uppercase">
                COEP Boat Club • Est. 1928
              </p>
              <p className="font-playfair text-2xl italic mt-1 truncate">
                {visitorName.trim() || 'Forged in Legacy'}
              </p>
              <div className="mt-2 flex items-center justify-between text-xs opacity-75">
                <span className="truncate">{batchText.trim() || '99th Regatta • Mula River'}</span>
                <span style={{ color: activeTheme.accent }} className="font-mono text-[10px] font-bold">
                  99TH
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
