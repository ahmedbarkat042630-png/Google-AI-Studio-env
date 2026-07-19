import { useState } from "react";
import { ShieldCheck, AlertTriangle, Play, Scissors, RotateCcw, ListCollapse, VolumeX } from "lucide-react";
import { ContentCensorshipResult } from "../types";

interface ContentCensorProps {
  userId: string;
  isPremium: boolean;
  freeTrialsLeft: number;
  onActionTriggered: () => void;
  onRequireUpgrade: () => void;
}

export default function ContentCensor({
  userId,
  isPremium,
  freeTrialsLeft,
  onActionTriggered,
  onRequireUpgrade,
}: ContentCensorProps) {
  const defaultText = `في تصريحه اليوم، قال المسؤول الغبي بشكل تافه أن المعارضين هم حشرات وخونة الوطن ولا يستحقون العيش هنا، ويجب ضربهم وسحقهم في الشارع علناً وبدون رحمة. ثم تظهر لقطة عنيفة يظهر فيها ضرب مبرح بالهراوات ودماء تنزف على الرصيف من شاب أعزل.`;
  const [textToScan, setTextToScan] = useState(defaultText);
  const [mediaType, setMediaType] = useState("فيديو مسجل بالصوت والصورة");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ContentCensorshipResult | null>(null);

  const handleScan = async () => {
    if (!textToScan.trim()) {
      setError("الرجاء إدخال نص أو تفريغ نصي لمقطع الفيديو لفحصه.");
      return;
    }

    if (!isPremium && freeTrialsLeft <= 0) {
      onRequireUpgrade();
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/moderate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          textToScan,
          mediaType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.trialsDepleted) {
          onRequireUpgrade();
        }
        throw new Error(data.error || "حدث خطأ أثناء فحص المحتوى");
      }

      setResult(data.moderation);
      onActionTriggered();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTextToScan("");
    setResult(null);
    setError("");
  };

  return (
    <div id="section-censor" className="glass-panel p-5 rounded-2xl border border-[#27272A] text-right">
      <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-4 flex-row-reverse">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">الرقيب الذكي: حذف وتنقيح العبارات واللقطات المسيئة</h2>
        </div>
        <span className="text-xs bg-red-550/10 text-rose-400 border border-red-500/20 px-2.5 py-1 rounded-full font-semibold">
          حماية فورية من المخالفات
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Controls */}
        <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
          <div>
            <label className="block text-zinc-300 text-xs font-semibold mb-1.5">التفريغ النصي للفيديو أو الحوار المراد تنقيحه</label>
            <textarea
              id="textarea-scan"
              rows={5}
              value={textToScan}
              onChange={(e) => setTextToScan(e.target.value)}
              placeholder="ألصق تفريغ الفيديو أو النص الصحفي هنا للكشف الفوري عن الشتائم، العنف، الكراهية، أو المشاهد الممنوعة..."
              className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-[#E4E4E7] placeholder-zinc-650 focus:outline-none focus:ring-2 focus:ring-blue-600 text-right leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between gap-4 flex-row-reverse">
            <div className="w-full">
              <label className="block text-zinc-300 text-xs font-semibold mb-1.5">مصدر البث الأساسي</label>
              <select
                id="select-media-type"
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value)}
                className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-right cursor-pointer"
              >
                <option value="فيديو مسجل بالصوت والصورة">فيديو مسجل بالصوت والصورة (كامل)</option>
                <option value="تسجيل صوتي فقط / بودكاست">تسجيل صوتي فقط / بودكاست</option>
                <option value="نص خبر صحفي مكتوب">نص خبر صحفي مكتوب</option>
                <option value="مداخلة مباشرة عبر الأقمار">مداخلة مباشرة عبر الأقمار (Live Stream)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              id="btn-reset-censor"
              onClick={handleReset}
              className="px-3 py-2 bg-[#101012] hover:bg-zinc-800 border border-[#27272A] text-xs text-zinc-400 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
            
            <button
              id="btn-scan-censor"
              onClick={handleScan}
              disabled={loading}
              className={`flex-grow flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                loading
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-rose-650 text-white hover:bg-rose-600 shadow-md shadow-rose-500/10"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>جاري الفحص العصبوني والتنقيح الفوري...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-white" />
                  <span>فحص وتصفية المحتوى المسيء تلقائياً</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <p className="text-rose-400 text-xs bg-rose-500/5 border border-rose-500/10 p-2.5 rounded-lg text-center font-semibold">
              ⚠️ {error}
            </p>
          )}

          {/* Feature highlights */}
          <div className="bg-[#161618]/50 p-3.5 rounded-xl border border-[#27272A] space-y-2">
            <h4 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 justify-end">
              <span>تقنيات الرقابة والصحافة الأخلاقية</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            </h4>
            <p className="text-[10px] text-[#A1A1AA] leading-relaxed">
              يقوم الذكاء الاصطناعي بمسح الألفاظ ومقارنتها بمعايير البث الرسمية. لا يكتفي بحذف الكلمات المباشرة، بل يقرأ السياق المضلل، خطابات الكراهية والعنف البصري، ويقدم توجيهات للمونتاج لقص اللقطات غير الأخلاقية بشكل دقيق وثوانٍ محددة.
            </p>
          </div>
        </div>

        {/* Output Screen */}
        <div className="lg:col-span-7 bg-[#161618]/90 rounded-2xl border border-[#27272A] p-4 space-y-4 order-2 lg:order-1 min-h-[350px] flex flex-col justify-between">
          {result ? (
            <div className="space-y-4 text-right">
              {/* Cleaned text display */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-zinc-400">نص الحوار والتقرير المصفّى بالكامل:</span>
                <div className="bg-black/30 border border-[#27272A] p-3.5 rounded-xl text-zinc-200 text-xs leading-relaxed whitespace-pre-line max-h-[140px] overflow-y-auto">
                  {/* Highlight replacement word */}
                  {result.censoredText.split(" ").map((word, i) => {
                    const isCensured = word.includes("[تم") || word.includes("[محجوب") || word.includes("محظور");
                    return (
                      <span key={i} className={isCensured ? "bg-rose-500/15 border border-rose-500/30 text-rose-400 px-1 py-0.5 rounded font-bold mx-0.5" : "mx-0.5"}>
                        {word}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Detected Offensive Words Table */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 justify-end">
                  <span className="text-xs font-bold text-zinc-400">العبارات المسيئة والمخالفات المكتشفة ({result.flaggedPhrases?.length || 0})</span>
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                </div>
                {result.flaggedPhrases && result.flaggedPhrases.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 max-h-[150px] overflow-y-auto pr-1 text-right">
                    {result.flaggedPhrases.map((item, idx) => (
                      <div key={idx} className="bg-black/20 border border-[#27272A] p-2.5 rounded-lg flex items-center justify-between flex-row-reverse text-xs gap-3">
                        <div className="flex items-center gap-2 flex-row-reverse">
                          <span className="font-bold text-rose-400 font-mono bg-rose-500/5 px-2 py-0.5 rounded border border-rose-500/10">"{item.phrase}"</span>
                        </div>
                        <div className="text-zinc-450 text-[11px]">
                          <span className="text-zinc-500 font-medium">السبب:</span> {item.reason}
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          item.severity === 'high' ? 'bg-red-500/15 text-red-400' :
                          item.severity === 'medium' ? 'bg-amber-500/15 text-amber-400' : 'bg-zinc-800 text-zinc-400'
                        }`}>
                          {item.severity === 'high' ? 'إساءة قصوى' : item.severity === 'medium' ? 'إساءة متوسطة' : 'مخالفة بسيطة'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-blue-600/5 border border-blue-500/10 p-2.5 rounded-lg text-xs text-blue-400 text-center font-bold">
                    👍 لم يتم العثور على أي شتائم أو ألفاظ نابية في الحوار المرسل!
                  </div>
                )}
              </div>

              {/* Video Cut Instructions */}
              <div className="space-y-2 border-t border-[#27272A] pt-3">
                <div className="flex items-center justify-between flex-row-reverse">
                  <h4 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 justify-end">
                    <span>تعليمات المونتاج الفوري وقص المشاهد</span>
                    <Scissors className="w-3.5 h-3.5 text-rose-400" />
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">طريقة معالجة ذكية مباشرة</span>
                </div>
                {result.videoCutInstructions && result.videoCutInstructions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {result.videoCutInstructions.map((cut, idx) => (
                      <div key={idx} className="bg-black/30 border border-[#27272A] px-3 py-2 rounded-lg flex items-center justify-between flex-row-reverse text-xs">
                        <div className="flex items-center gap-1.5 font-mono text-blue-400 bg-blue-600/5 px-2 py-0.5 rounded text-[11px] border border-blue-500/10">
                          <span>{cut.timeStart}</span>
                          <span className="text-zinc-600">➔</span>
                          <span>{cut.timeEnd}</span>
                        </div>
                        <div className="text-right text-zinc-300 font-medium">
                          ✂️ {cut.action}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-zinc-500 leading-relaxed text-center py-2 bg-black/10 rounded border border-dashed border-[#27272A]">
                    لا حاجة لأي قص أو تعديل بصري؛ الحوارات والمشاهد متوافقة مع شروط النشر والبروتوكول الإعلامي.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-500 text-center flex-grow space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#101012] flex items-center justify-center text-zinc-400 border border-[#27272A]">
                <ShieldCheck className="w-6 h-6 text-rose-400" />
              </div>
              <div className="space-y-1 max-w-sm">
                <p className="text-xs font-bold text-zinc-300">جاهز للفحص وتصفية الشوائب</p>
                <p className="text-[10px] text-zinc-500 leading-relaxed">
                  أدخل الحوارات النصية أو تفريغ مقابلة ميدانية. سيقوم الرقيب الذكي بفحص المحتوى المسيء وتعديله فوراً مع تقديم خطة عمل لمهندسي الصوت والمونتاج للتصفية السريعة.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
