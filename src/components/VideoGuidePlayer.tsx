import { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, RotateCcw, Terminal, Download, 
  Laptop, Code, ExternalLink, Volume2, VolumeX, 
  ChevronRight, ChevronLeft, Monitor, FolderOpen, CheckCircle2, AlertCircle 
} from "lucide-react";

interface Step {
  id: number;
  title: string;
  duration: number; // in seconds
  subtitle: string;
}

const STEPS: Step[] = [
  { id: 1, title: "تنزيل الكود المصدري", duration: 8, subtitle: "كيفية تصدير كود المشروع بالكامل كملف ZIP مضغوط" },
  { id: 2, title: "تثبيت بيئة Node.js", duration: 6, subtitle: "تنزيل وتأكيد تثبيت لغة التشغيل الأساسية Node" },
  { id: 3, title: "تثبيت المكتبات التابعة", duration: 10, subtitle: "تشغيل الطرفية وتثبيت الاعتماديات عبر npm install" },
  { id: 4, title: "تهيئة البيئة .env", duration: 8, subtitle: "إعداد ملف المتغيرات وإدخال مفتاح Gemini API" },
  { id: 5, title: "التشغيل والاستعراض", duration: 10, subtitle: "إطلاق خادم التطبيق وتجربته محلياً على المتصفح" }
];

export default function VideoGuidePlayer() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0 to 100 for current step
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [typingText, setTypingText] = useState("");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const step = STEPS[currentStepIndex];

  // Sound effects generator using Web Audio API (so no external files needed)
  const playSound = (type: "click" | "success" | "typing" | "download") => {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "click") {
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
      } else if (type === "typing") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(300 + Math.random() * 200, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
      } else if (type === "success") {
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } else if (type === "download") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(150 + (downloadProgress * 4), audioCtx.currentTime);
        gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      }
    } catch (e) {
      // AudioContext failed or blocked by autoplay browser restrictions
    }
  };

  // Main tick simulator for video progress
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = 100 / (step.duration * 10) * playbackSpeed; // ticks 10 times a second
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            handleNextStep();
            return 0;
          }
          return prev + intervalMs;
        });
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentStepIndex, playbackSpeed]);

  // Manage animations/visuals based on progress and current step
  useEffect(() => {
    const currentProgressPercent = progress;

    if (currentStepIndex === 0) {
      // Step 1: Downloading ZIP
      setDownloadProgress(Math.min(Math.round(currentProgressPercent), 100));
      if (Math.round(currentProgressPercent) % 15 === 0 && currentProgressPercent < 100) {
        playSound("download");
      }
    } else if (currentStepIndex === 1) {
      // Step 2: Node.js setup
      if (currentProgressPercent < 30) {
        setTypingText("node -v");
      } else if (currentProgressPercent < 60) {
        setTypingText("node -v\n\nv24.18.0");
      } else {
        setTypingText("node -v\n\nv24.18.0\n\nnpm -v\n\n11.16.0");
      }
    } else if (currentStepIndex === 2) {
      // Step 3: npm install Terminal simulation
      const logs = [
        "📦 Initializing download pool...",
        "🔍 Resolving package.json trees...",
        "📥 Fetching vite @latest (v5.4.1)...",
        "📥 Fetching express (v4.19.2)...",
        "📥 Fetching @google/genai...",
        "📥 Fetching lucide-react...",
        "📥 Fetching motion (react)...",
        "⚙️ Linking binaries into node_modules...",
        "✅ Added 420 packages in 7.4s",
        "✨ System environment updated successfully!"
      ];
      const logCountToShow = Math.min(Math.floor((currentProgressPercent / 100) * logs.length) + 1, logs.length);
      setTerminalLogs(logs.slice(0, logCountToShow));
      if (Math.round(currentProgressPercent) % 10 === 0) {
        playSound("typing");
      }
    } else if (currentStepIndex === 3) {
      // Step 4: env configuration
      const fullEnvText = "GEMINI_API_KEY=AIzaSyBw9XjMvK5Z9_Zq...\nPORT=3000\nNODE_ENV=development";
      const charCount = Math.floor((currentProgressPercent / 100) * fullEnvText.length);
      setTypingText(fullEnvText.slice(0, charCount));
      if (charCount % 3 === 0) playSound("typing");
    } else if (currentStepIndex === 4) {
      // Step 5: npm run dev & Launch
      if (currentProgressPercent < 20) {
        setTypingText("npm run dev");
      } else {
        setTypingText(`npm run dev\n\n> media-studio-pro@1.0.0 dev\n> tsx server.ts\n\n[Server] 🚀 Server running on http://localhost:3000\n[Vite] ✨ Ready in 250ms. HMR Disabled.`);
      }
    }
  }, [progress, currentStepIndex]);

  const handleNextStep = () => {
    playSound("success");
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      // Loop back
      setCurrentStepIndex(0);
      setProgress(0);
    }
  };

  const handlePrevStep = () => {
    playSound("click");
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
      setProgress(0);
    }
  };

  const jumpToStep = (index: number) => {
    playSound("click");
    setCurrentStepIndex(index);
    setProgress(0);
  };

  return (
    <div id="video-guide-player" className="w-full bg-[#0c0c0e] border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
      
      {/* Video Player Header bar */}
      <div className="bg-[#141417] px-4 py-2.5 border-b border-slate-800 flex items-center justify-between flex-row-reverse">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[11px] font-bold text-red-500 uppercase tracking-widest font-mono">LIVE VIDEO SIMULATION</span>
        </div>
        <div className="text-right">
          <span className="text-xs font-bold text-slate-300">عرض مرئي تعليمي: تشغيل المنصة محلياً</span>
        </div>
      </div>

      {/* Main Video Screen Container */}
      <div className="relative aspect-video w-full bg-[#050506] flex items-center justify-center overflow-hidden border-b border-slate-900 group">
        
        {/* Step 1 SCREEN: Exporting ZIP */}
        {currentStepIndex === 0 && (
          <div className="w-full h-full p-4 flex flex-col justify-between text-right animate-fade-in relative">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <span className="text-[11px] font-mono text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/40">Browser Console</span>
              <span className="text-xs font-semibold text-slate-400">الخطوة 1: تنزيل كود المصدر</span>
            </div>

            {/* Interactive representation of AI Studio interface */}
            <div className="flex-1 flex flex-col justify-center items-center gap-4 py-6">
              <div className="w-full max-w-sm bg-[#111115] rounded-xl border border-slate-800 p-4 relative shadow-lg">
                <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500/60" />
                    <span className="w-2 h-2 rounded-full bg-yellow-500/60" />
                    <span className="w-2 h-2 rounded-full bg-green-500/60" />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Google AI Studio Build</span>
                </div>
                
                {/* Visual Export Settings simulation */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center bg-slate-900/50 p-2 rounded border border-slate-800">
                    <span className="text-xs text-emerald-400 font-bold">جاهز للتصدير</span>
                    <span className="text-xs text-slate-300">الحالة</span>
                  </div>
                  
                  <div className="relative p-2 rounded bg-blue-600/10 border border-blue-500/30 flex items-center justify-between">
                    <Download className="w-4 h-4 text-blue-400 animate-bounce" />
                    <span className="text-xs text-blue-300 font-semibold">تصدير كملف ZIP</span>
                    
                    {/* Simulated hand cursor click */}
                    {progress < 40 && (
                      <div className="absolute right-4 bottom-[-10px] transition-all duration-1000 animate-pulse pointer-events-none">
                        <div className="w-6 h-6 bg-yellow-500/20 border border-yellow-400 rounded-full flex items-center justify-center">
                          <span className="text-xs">👆</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress of Download */}
              <div className="w-full max-w-xs space-y-1">
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span>{downloadProgress}%</span>
                  <span>جاري تنزيل project.zip</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-100 ease-out" 
                    style={{ width: `${downloadProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="text-[11px] text-center text-slate-500">
              * انقر على خيار Settings في شريط الأدوات العلوي للمنصة ثم اضغط Export as ZIP لتنزيله.
            </div>
          </div>
        )}

        {/* Step 2 SCREEN: Install Node.js */}
        {currentStepIndex === 1 && (
          <div className="w-full h-full p-4 flex flex-col justify-between text-right animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">Terminal</span>
              <span className="text-xs font-semibold text-slate-400">الخطوة 2: تثبيت بيئة Node.js</span>
            </div>

            {/* Simulated Desktop Terminal */}
            <div className="flex-1 flex flex-col justify-center items-center py-4">
              <div className="w-full max-w-md bg-[#09090b] rounded-lg border border-slate-800 shadow-xl overflow-hidden font-mono text-xs text-slate-300">
                <div className="bg-slate-900/80 px-3 py-1.5 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                  </div>
                  <span className="text-[10px] text-slate-500">bash - Local Command Center</span>
                </div>
                <div className="p-3 text-left space-y-2 whitespace-pre-wrap leading-relaxed min-h-[110px]">
                  <span className="text-slate-500">user@desktop:~$ </span>
                  {typingText}
                  <span className="animate-pulse">|</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <Laptop className="w-3.5 h-3.5 text-blue-400" />
              <span>قم بزيارة <a href="https://nodejs.org" target="_blank" rel="noreferrer" className="text-blue-400 underline">nodejs.org</a> لتنزيل مثبت Node.js الرسمي لجهازك.</span>
            </div>
          </div>
        )}

        {/* Step 3 SCREEN: npm install logs */}
        {currentStepIndex === 2 && (
          <div className="w-full h-full p-4 flex flex-col justify-between text-right animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <span className="text-[11px] font-mono text-yellow-400 bg-yellow-950/40 px-2 py-0.5 rounded border border-yellow-900/40">Live CLI Installer</span>
              <span className="text-xs font-semibold text-slate-400">الخطوة 3: تثبيت حزم الاعتماديات</span>
            </div>

            {/* Scrollable logs simulator */}
            <div className="flex-1 flex flex-col justify-center py-2">
              <div className="w-full max-w-lg mx-auto bg-[#09090b] rounded-lg border border-[#27272a] shadow-xl overflow-hidden font-mono text-xs">
                <div className="bg-slate-900/80 px-3 py-1.5 border-b border-slate-800/60 flex justify-between items-center">
                  <span className="text-yellow-500 text-[10px] flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />
                    npm install active
                  </span>
                  <span className="text-[10px] text-slate-400">Root Directory: /my-media-studio</span>
                </div>
                <div className="p-3 text-left space-y-1 overflow-y-auto h-[120px] scrollbar-thin text-slate-300">
                  <div className="text-slate-500">$ npm install</div>
                  {terminalLogs.map((log, i) => (
                    <div key={i} className={`animate-fade-in ${log.startsWith("✅") || log.startsWith("✨") ? "text-emerald-400 font-bold" : "text-slate-300"}`}>
                      {log}
                    </div>
                  ))}
                  <div className="animate-pulse text-slate-500">█</div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 text-center">
              * يستغرق الأمر حوالي دقيقة لتنزيل وتجهيز كافة المكتبات داخل مجلد <span className="font-mono">node_modules</span>.
            </div>
          </div>
        )}

        {/* Step 4 SCREEN: .env config */}
        {currentStepIndex === 3 && (
          <div className="w-full h-full p-4 flex flex-col justify-between text-right animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <span className="text-[11px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-900/40">VS Code - Editor</span>
              <span className="text-xs font-semibold text-slate-400">الخطوة 4: كتابة مفاتيح السر</span>
            </div>

            {/* Simulated VS Code editor */}
            <div className="flex-1 flex flex-col justify-center items-center py-2">
              <div className="w-full max-w-md bg-[#0f0f11] rounded-lg border border-slate-800 shadow-xl overflow-hidden">
                <div className="bg-[#18181c] px-3 py-1.5 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">Editor Workspace</span>
                  <span className="text-[11px] text-slate-300 font-mono flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    .env
                  </span>
                </div>
                <div className="p-3 text-left font-mono text-xs space-y-1.5 min-h-[110px] bg-[#0c0c0e]">
                  <div className="text-slate-500">1  <span className="text-zinc-600"># إعدادات تشغيل محرك الذكاء الاصطناعي</span></div>
                  <div className="text-slate-300">
                    2  <span className="text-yellow-400">GEMINI_API_KEY</span>=
                    <span className="text-emerald-400 font-semibold">{typingText}</span>
                    <span className="animate-pulse">|</span>
                  </div>
                  <div className="text-slate-500">3  <span className="text-yellow-400">PORT</span>=3000</div>
                  <div className="text-slate-500">4  <span className="text-yellow-400">NODE_ENV</span>=development</div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-yellow-500" />
              <span>يمكنك الحصول على مفتاح Gemini الخاص بك مجاناً من Google AI Studio بضغطة زر.</span>
            </div>
          </div>
        )}

        {/* Step 5 SCREEN: Run Dev & miniature preview */}
        {currentStepIndex === 4 && (
          <div className="w-full h-full p-4 flex flex-col justify-between text-right animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">Terminal Server</span>
              <span className="text-xs font-semibold text-slate-400">الخطوة 5: التشغيل والمشاهدة الحية</span>
            </div>

            {/* Split Screen: CLI and Mini Web App Applet */}
            <div className="flex-1 flex gap-3 items-center justify-center py-2 flex-row-reverse">
              {/* Mini Terminal */}
              <div className="w-1/2 bg-[#09090b] rounded-lg border border-slate-800 p-2 font-mono text-[9px] text-slate-300 h-[120px] overflow-hidden whitespace-pre-wrap text-left">
                {typingText}
                <span className="animate-pulse">█</span>
              </div>

              {/* Mock App Mockup */}
              <div className="w-1/2 bg-[#121214] rounded-lg border border-slate-800 h-[120px] overflow-hidden flex flex-col shadow-inner relative">
                <div className="bg-[#1a1a1e] px-2 py-1 flex items-center justify-between border-b border-slate-800">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  </div>
                  <span className="text-[8px] text-blue-400 font-mono">localhost:3000</span>
                </div>
                
                {/* Simulated App Page with moving widgets */}
                <div className="flex-1 p-2 flex flex-col gap-1.5 justify-center items-center text-center">
                  <div className="w-12 h-1.5 bg-blue-500/20 rounded animate-pulse" />
                  <div className="text-[9px] font-bold text-white">AI Media Studio 🎙️</div>
                  <div className="w-16 h-1 bg-slate-800 rounded" />
                  <div className="flex gap-1">
                    <span className="w-6 h-4 bg-blue-600/20 border border-blue-500/30 rounded text-[7px] text-blue-400 flex items-center justify-center">الروبورطاج</span>
                    <span className="w-6 h-4 bg-emerald-600/20 border border-emerald-500/30 rounded text-[7px] text-emerald-400 flex items-center justify-center">المحسن</span>
                  </div>
                </div>

                {/* Successful glowing state */}
                <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none border border-emerald-500/20 rounded-lg animate-pulse" />
              </div>
            </div>

            <div className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1 flex-row-reverse">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>مبروك! المنصة الآن تعمل بالكامل محلياً على جهازك ومستعدة لإنتاج الروبورطاجات!</span>
            </div>
          </div>
        )}

        {/* Absolute Centered Big Play Indicator on Pause */}
        {!isPlaying && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center transition-all duration-300">
            <button 
              onClick={() => setIsPlaying(true)} 
              className="p-5 bg-blue-600 hover:bg-blue-500 rounded-full shadow-2xl transform scale-110 hover:scale-125 transition-all text-white cursor-pointer"
            >
              <Play className="w-8 h-8 fill-white" />
            </button>
          </div>
        )}
      </div>

      {/* Video Progress & Timeline Scrub Bar */}
      <div className="bg-[#0f0f11] px-4 py-3 border-b border-slate-900">
        <div className="w-full bg-slate-950 h-1.5 rounded-full relative cursor-pointer group" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const percent = (clickX / rect.width) * 100;
          setProgress(percent);
        }}>
          {/* Main filled bar */}
          <div 
            className="absolute top-0 bottom-0 left-0 bg-blue-500 rounded-full transition-all duration-100"
            style={{ width: `${((currentStepIndex * 20) + (progress / 5))}%` }}
          />
          {/* Knob handle */}
          <div 
            className="absolute w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all opacity-0 group-hover:opacity-100"
            style={{ left: `${((currentStepIndex * 20) + (progress / 5))}%` }}
          />
        </div>

        {/* Timeline Metadata Labels */}
        <div className="flex justify-between items-center mt-2.5 flex-row-reverse">
          <div className="text-[10px] text-slate-400 font-mono">
            <span>0{currentStepIndex + 1}:0{Math.floor((progress / 100) * step.duration)}</span>
            <span className="text-slate-600"> / </span>
            <span>05:42</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-blue-400 font-bold">{step.title}</span>
          </div>
        </div>
      </div>

      {/* Media Controls Bar */}
      <div className="bg-[#121215] px-4 py-3 flex items-center justify-between flex-row-reverse gap-4">
        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrevStep}
            disabled={currentStepIndex === 0}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
            title="الخطوة السابقة"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setIsPlaying(!isPlaying)} 
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all cursor-pointer"
            title={isPlaying ? "إيقاف مؤقت" : "تشغيل العرض"}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
          </button>

          <button 
            onClick={handleNextStep}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-all cursor-pointer"
            title="الخطوة التالية"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button 
            onClick={() => {
              setProgress(0);
              setCurrentStepIndex(0);
              setIsPlaying(true);
              playSound("click");
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-all cursor-pointer"
            title="إعادة تشغيل الفيديو بالكامل"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed & Volume Control */}
        <div className="flex items-center gap-4 flex-row-reverse">
          {/* Mute Toggle */}
          <button 
            onClick={() => {
              setIsMuted(!isMuted);
              playSound("click");
            }} 
            className="text-slate-400 hover:text-white transition-all cursor-pointer p-1"
            title={isMuted ? "إلغاء كتم الصوت الإرشادي" : "كتم المؤثرات الصوتية"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1">
            <span className="text-[10px] text-slate-500 font-mono">Speed:</span>
            {[1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => {
                  setPlaybackSpeed(speed);
                  playSound("click");
                }}
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded transition-all cursor-pointer ${playbackSpeed === speed ? "bg-blue-600 text-white font-bold" : "text-slate-400 hover:text-slate-200"}`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Playlist & Steps Navigator */}
      <div className="bg-[#09090b] border-t border-slate-900 p-3 flex flex-col gap-2">
        <span className="text-[10px] font-bold text-slate-500 text-right uppercase tracking-wider">مخطط اللقطات والخطوات</span>
        <div className="grid grid-cols-5 gap-2">
          {STEPS.map((s, index) => {
            const isActive = currentStepIndex === index;
            const isCompleted = currentStepIndex > index;
            return (
              <button
                key={s.id}
                onClick={() => jumpToStep(index)}
                className={`p-2 rounded-lg border text-right transition-all flex flex-col justify-between h-14 cursor-pointer ${
                  isActive 
                    ? "bg-blue-600/10 border-blue-500/50 text-blue-400 shadow" 
                    : isCompleted 
                      ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" 
                      : "bg-slate-900/40 border-slate-800/40 text-slate-400 hover:bg-slate-800/60"
                }`}
              >
                <div className="flex justify-between items-center w-full flex-row-reverse">
                  <span className="text-[9px] font-mono font-bold bg-slate-950/60 px-1 rounded">0{s.id}</span>
                  {isCompleted && <span className="text-[9px] text-emerald-400">✓</span>}
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />}
                </div>
                <span className="text-[9px] font-bold truncate block w-full">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
