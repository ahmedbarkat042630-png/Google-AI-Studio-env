import { useState, useRef, useEffect } from "react";
import { Sparkles, Sliders, Play, Image, Layers, Cpu, CheckCircle } from "lucide-react";
import { EnhancementConfig } from "../types";

interface MediaEnhancerProps {
  userId: string;
  isPremium: boolean;
  freeTrialsLeft: number;
  onActionTriggered: () => void;
  onRequireUpgrade: () => void;
}

export default function MediaEnhancer({
  userId,
  isPremium,
  freeTrialsLeft,
  onActionTriggered,
  onRequireUpgrade,
}: MediaEnhancerProps) {
  const [config, setConfig] = useState<EnhancementConfig>({
    resolutionScale: "4K",
    denoiseLevel: 85,
    colorCorrection: true,
    sharpness: 75,
  });

  const [loading, setLoading] = useState(false);
  const [enhancedData, setEnhancedData] = useState<any | null>(null);
  
  // Slider state (percentage from 0 to 100)
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  // Default images for comparison
  const sampleMediaList = [
    {
      id: "media-1",
      name: "sahara_interview.png",
      label: "مقابلة ميدانية في الصحراء",
      beforeUrl: "https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=600&q=20", // low qual
      afterUrl: "https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=600&q=80", // high qual, colorful
    },
    {
      id: "media-2",
      name: "street_protest.png",
      label: "تغطية حيّة من الشارع العربي",
      beforeUrl: "https://images.unsplash.com/photo-1571210862729-78a52d3779a2?auto=format&fit=crop&w=600&q=20",
      afterUrl: "https://images.unsplash.com/photo-1571210862729-78a52d3779a2?auto=format&fit=crop&w=600&q=80",
    }
  ];

  const [activeMedia, setActiveMedia] = useState(sampleMediaList[0]);

  // Handle slide drag
  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(position);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging.current) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    const handleUp = () => { isDragging.current = false; };
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("touchend", handleUp);
    return () => {
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("touchend", handleUp);
    };
  }, []);

  const handleEnhance = async () => {
    if (!isPremium && freeTrialsLeft <= 0) {
      onRequireUpgrade();
      return;
    }

    setLoading(true);
    setEnhancedData(null);

    try {
      const response = await fetch("/api/enhance-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          originalImageName: activeMedia.name,
          config,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.trialsDepleted) {
          onRequireUpgrade();
        }
        throw new Error(data.error || "خطأ في المعالجة");
      }

      setEnhancedData(data.simulation);
      // Automatically slide to 100% to show the fully enhanced image after processing
      setSliderPos(90);
      onActionTriggered();
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="section-enhancer" className="glass-panel p-5 rounded-2xl border border-[#27272A] text-right">
      <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-4 flex-row-reverse">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">محسن الجودة الفائق: ترقية الصور وتصفية الفيديوهات</h2>
        </div>
        <span className="text-xs bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full font-semibold">
          Real-ESRGAN v4 Pro
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Adjusters Sidebar */}
        <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
          {/* Select Sample Media */}
          <div>
            <label className="block text-zinc-300 text-xs font-semibold mb-2">اختر لقطة من الروبورطاج للمعالجة</label>
            <div className="grid grid-cols-2 gap-2">
              {sampleMediaList.map((media) => (
                <button
                  key={media.id}
                  onClick={() => {
                    setActiveMedia(media);
                    setEnhancedData(null);
                    setSliderPos(50);
                  }}
                  className={`px-3 py-2 text-xs rounded-xl border text-center font-bold transition-all cursor-pointer ${
                    activeMedia.id === media.id
                      ? "bg-[#101012] border-blue-500 text-blue-400 shadow-md shadow-blue-500/5"
                      : "bg-[#161618] border-[#27272A] text-zinc-400 hover:border-zinc-750"
                  }`}
                >
                  {media.label}
                </button>
              ))}
            </div>
          </div>

          {/* Resolution scale */}
          <div>
            <label className="block text-zinc-300 text-xs font-semibold mb-1.5">دقة الترقية العصبونية (AI Upscaling)</label>
            <div className="grid grid-cols-3 gap-2">
              {(["1K", "2K", "4K"] as const).map((scale) => (
                <button
                  key={scale}
                  onClick={() => setConfig({ ...config, resolutionScale: scale })}
                  className={`py-1.5 text-xs rounded-lg border font-bold transition-all cursor-pointer ${
                    config.resolutionScale === scale
                      ? "bg-blue-600 text-white font-bold border-blue-500"
                      : "bg-[#161618] border-[#27272A] text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {scale} UltraHD
                </button>
              ))}
            </div>
          </div>

          {/* Denoise percentage */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs flex-row-reverse">
              <span className="text-zinc-300 font-semibold">تصفية التشويش والضباب البصري</span>
              <span className="text-blue-400 font-bold font-mono">{config.denoiseLevel}%</span>
            </div>
            <input
              id="slider-denoise"
              type="range"
              min={0}
              max={100}
              value={config.denoiseLevel}
              onChange={(e) => setConfig({ ...config, denoiseLevel: Number(e.target.value) })}
              className="w-full accent-blue-600 bg-zinc-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sharpness scale */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs flex-row-reverse">
              <span className="text-zinc-300 font-semibold">استعادة حدة ملامح الوجوه واللوحات</span>
              <span className="text-blue-400 font-bold font-mono">{config.sharpness}%</span>
            </div>
            <input
              id="slider-sharpness"
              type="range"
              min={0}
              max={100}
              value={config.sharpness}
              onChange={(e) => setConfig({ ...config, sharpness: Number(e.target.value) })}
              className="w-full accent-blue-600 bg-zinc-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Color Correction Switch */}
          <div className="flex items-center justify-between bg-[#161618] p-3 rounded-xl border border-[#27272A] flex-row-reverse">
            <div className="text-right">
              <h4 className="text-xs font-bold text-zinc-200">المرشح التلقائي وتصحيح الألوان (Auto-HDR)</h4>
              <p className="text-[10px] text-zinc-550">موازنة اللون الأبيض والحرارة التلقائية للكاميرا</p>
            </div>
            <input
              id="checkbox-hdr"
              type="checkbox"
              checked={config.colorCorrection}
              onChange={(e) => setConfig({ ...config, colorCorrection: e.target.checked })}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Process Trigger Button */}
          <button
            id="btn-enhance-media"
            onClick={handleEnhance}
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
              loading
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/10"
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>جاري معالجة مصفوفة الصورة...</span>
              </>
            ) : (
              <>
                <Layers className="w-4 h-4" />
                <span>تطبيق الفلاتر والتحسين عالي الدقة</span>
              </>
            )}
          </button>

          {/* Technical Engine Logs */}
          {enhancedData && (
            <div className="bg-[#161618]/50 p-3.5 rounded-xl border border-[#27272A] text-right space-y-2">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-2 flex-row-reverse">
                <h4 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 justify-end">
                  <span>تفاصيل المعالجة الذكية</span>
                  <Cpu className="w-3.5 h-3.5 text-blue-400" />
                </h4>
                <span className="text-[10px] font-mono text-blue-400 bg-blue-600/5 px-1.5 rounded">
                  {enhancedData.algorithmUsed}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 text-center font-mono">
                <div className="bg-black/30 p-1.5 rounded">
                  <span className="text-zinc-500 block">استهلاك الذاكرة</span>
                  <span className="text-blue-400 font-bold">{enhancedData.vramUsageMB} MB</span>
                </div>
                <div className="bg-black/30 p-1.5 rounded">
                  <span className="text-zinc-500 block">زمن المعالجة</span>
                  <span className="text-blue-400 font-bold">{enhancedData.latencyMs} ms</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed pt-1 border-t border-[#27272A]">
                {enhancedData.enhancementSummary}
              </p>
              <div className="space-y-1 text-right">
                <span className="text-[10px] text-zinc-500 block">العناصر المسترجعة بدقة فائقة:</span>
                {enhancedData.restoredDetails?.map((detail: string, i: number) => (
                  <p key={i} className="text-[10px] text-zinc-300 flex items-center gap-1 justify-end">
                    <span>{detail}</span>
                    <CheckCircle className="w-3 h-3 text-blue-500 shrink-0" />
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Visual Comparison Split Screen Slider */}
        <div className="lg:col-span-7 bg-[#161618]/40 rounded-2xl border border-[#27272A] p-4 flex flex-col justify-between items-center order-2 lg:order-1 min-h-[400px]">
          <div className="w-full text-right mb-2">
            <span className="text-zinc-400 text-xs font-semibold">واجهة المقارنة البصرية الحية (قبل وبعد)</span>
            <p className="text-[10px] text-zinc-500">اسحب المقبض الأوسط يميناً ويساراً لمشاهدة الفروقات الفائقة</p>
          </div>

          {/* Slider Frame */}
          <div
            ref={containerRef}
            className="relative w-full max-w-lg h-72 rounded-xl overflow-hidden cursor-ew-resize select-none border border-[#27272A] bg-[#101012]"
            onMouseDown={(e) => {
              isDragging.current = true;
              handleMove(e.clientX);
            }}
            onTouchStart={(e) => {
              isDragging.current = true;
              handleMove(e.touches[0].clientX);
            }}
            onMouseMove={(e) => {
              if (isDragging.current) handleMove(e.clientX);
            }}
            onTouchMove={(e) => {
              if (isDragging.current) handleMove(e.touches[0].clientX);
            }}
          >
            {/* Raw Image (Before, on background) */}
            <img
              src={activeMedia.beforeUrl}
              alt="Raw Before"
              className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none filter brightness-90 saturate-75 blur-[1px]"
              referrerPolicy="no-referrer"
            />
            
            {/* Simulation filter to render real raw camera noise on Before side */}
            <div className="absolute inset-0 bg-[radial-gradient(transparent_50%,rgba(0,0,0,0.4))] opacity-35 pointer-events-none" />
            <div className="absolute top-2 right-2 bg-rose-500/80 text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
              اللقطة الأصلية المشوشة
            </div>

            {/* Clean/Enhanced Image (After, clipped on top) */}
            <div
              className="absolute inset-y-0 left-0 right-0 overflow-hidden"
              style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
            >
              <img
                src={activeMedia.afterUrl}
                alt="Enhanced After"
                className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none filter brightness-100 saturate-105 contrast-100"
                style={{ width: containerRef.current?.getBoundingClientRect().width }}
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2 left-2 bg-blue-600/90 text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow animate-pulse">
                دقة {config.resolutionScale} فائقة التصفية
              </div>
            </div>

            {/* Split drag handle bar */}
            <div
              className="absolute inset-y-0 w-1.5 bg-blue-500 cursor-ew-resize flex items-center justify-center shadow-[0_0_10px_rgba(37,99,235,0.5)]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-[#101012] flex items-center justify-center text-white font-bold text-[9px] shadow-lg">
                ↔
              </div>
            </div>
          </div>

          {/* Quick Metrics display */}
          <div className="w-full grid grid-cols-3 gap-3 text-right mt-3">
            <div className="bg-black/25 p-2 rounded-xl border border-[#27272A]">
              <span className="text-[10px] text-zinc-500 block">معدل البكسلات</span>
              <span className="text-xs font-bold text-[#E4E4E7]">
                {config.resolutionScale === "4K" ? "3840 x 2160" : config.resolutionScale === "2K" ? "2560 x 1440" : "1920 x 1080"}
              </span>
            </div>
            <div className="bg-black/25 p-2 rounded-xl border border-[#27272A]">
              <span className="text-[10px] text-zinc-500 block">التشويش المتبقي</span>
              <span className="text-xs font-bold text-rose-450">
                {Math.max(2, 100 - config.denoiseLevel)}% (ضئيل)
              </span>
            </div>
            <div className="bg-black/25 p-2 rounded-xl border border-[#27272A]">
              <span className="text-[10px] text-zinc-500 block">معايرة ألوان الفيديو</span>
              <span className="text-xs font-bold text-blue-400">
                {config.colorCorrection ? "مفعل (Rec.2020)" : "معيار عادي"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
