import { useState } from "react";
import { FileText, Sparkles, Clock, Compass, Volume2, Copy, Check, Eye, RefreshCw } from "lucide-react";
import { ReportageScript } from "../types";

interface ReportageGeneratorProps {
  userId: string;
  isPremium: boolean;
  freeTrialsLeft: number;
  onActionTriggered: () => void;
  onRequireUpgrade: () => void;
}

export default function ReportageGenerator({
  userId,
  isPremium,
  freeTrialsLeft,
  onActionTriggered,
  onRequireUpgrade,
}: ReportageGeneratorProps) {
  const [keywords, setKeywords] = useState("التغير المناخي والواحات الصحراوية في الجزائر، معاناة الفلاحين مع ندرة المياه");
  const [tone, setTone] = useState("استقصائي وثائقي عميق");
  const [durationMin, setDurationMin] = useState(5);
  const [angle, setAngle] = useState("تسليط الضوء على الابتكار المحلي والحلول التقليدية لمقاومة التصحر");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [script, setScript] = useState<ReportageScript | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!keywords.trim()) {
      setError("الرجاء إدخال كلمات مفتاحية واضحة للروبورطاج.");
      return;
    }

    if (!isPremium && freeTrialsLeft <= 0) {
      onRequireUpgrade();
      return;
    }

    setLoading(true);
    setError("");
    setScript(null);

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          keywords,
          tone,
          durationMin,
          angle,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.trialsDepleted) {
          onRequireUpgrade();
        }
        throw new Error(data.error || "حدث خطأ غير متوقع");
      }

      setScript(data.script);
      onActionTriggered(); // update parent trials list
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!script) return;
    const textToCopy = `
العنوان: ${script.title}
إرشادات التعليق الصوتي: ${script.voiceoverGuide}

السكريبت الأساسي:
${script.scriptText}

تقسيم المشاهد واللقطات:
${script.scenes.map(s => `[${s.timestamp}] - ${s.description}\nالصوت: ${s.audioCue}`).join("\n\n")}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="section-generator" className="glass-panel p-5 rounded-2xl border border-[#27272A] text-right">
      <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-4 flex-row-reverse">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">منشئ الروبورطاج والسكريبت الذكي (AI Script)</h2>
        </div>
        <span className="text-xs bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full font-semibold">
          صياغة صحفية متكاملة
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Inputs (Right-aligned in RTL) */}
        <div className="lg:col-span-5 space-y-4 order-1 lg:order-2">
          {/* Keywords */}
          <div>
            <label className="block text-zinc-300 text-xs font-semibold mb-1.5">موضوع الروبورطاج والكلمات المفتاحية</label>
            <textarea
              id="input-keywords"
              rows={3}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="مثال: جهود الهلال الأحمر الجزائري، مساعدة اللاجئين، الإنسانية في الميدان"
              className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-sm text-[#E4E4E7] placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all text-right"
            />
          </div>

          {/* Tone & Angle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-300 text-xs font-semibold mb-1.5">الأسلوب ونبرة الصوت</label>
              <select
                id="select-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-right cursor-pointer"
              >
                <option value="استقصائي وثائقي عميق">استقصائي وثائقي عميق</option>
                <option value="إنساني عاطفي مؤثر">إنساني عاطفي مؤثر</option>
                <option value="إخباري عاجل وسريع">إخباري عاجل وسريع</option>
                <option value="حماسي درامي ومثير">حماسي درامي ومثير</option>
                <option value="تعليمي مبسط للشباب">تعليمي مبسط للشباب</option>
              </select>
            </div>
            <div>
              <label className="block text-zinc-300 text-xs font-semibold mb-1.5">المدة المقدرة (بالدقائق)</label>
              <div className="flex items-center gap-2 bg-[#161618] border border-[#27272A] rounded-xl px-3 py-1.5 justify-between">
                <span className="text-xs text-blue-400 font-bold font-mono">{durationMin} د</span>
                <input
                  id="range-duration"
                  type="range"
                  min={1}
                  max={15}
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="w-24 accent-blue-650 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Special Journalistic Angle */}
          <div>
            <label className="block text-zinc-300 text-xs font-semibold mb-1.5">زاوية التناول الصحفي (Focus Angle)</label>
            <input
              id="input-angle"
              type="text"
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
              placeholder="مثال: التركيز على المقابلات الحية وشهادات الناس"
              className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-[#E4E4E7] focus:outline-none focus:ring-2 focus:ring-blue-600 text-right"
            />
          </div>

          {/* Generate Button */}
          <button
            id="btn-generate-script"
            onClick={handleGenerate}
            disabled={loading}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
              loading
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/10 active:scale-95 cursor-pointer"
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>جاري صياغة السكريبت وتنسيق المشاهد...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>إنشاء سكريبت الروبورطاج بالذكاء الاصطناعي</span>
              </>
            )}
          </button>

          {error && (
            <p className="text-rose-400 text-xs bg-rose-500/5 border border-rose-500/10 p-2.5 rounded-lg text-center">
              ⚠️ {error}
            </p>
          )}

          {/* Quick tips */}
          <div className="bg-[#161618]/50 p-3 rounded-xl border border-[#27272A] space-y-2">
            <h4 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 justify-end">
              <span>نصائح البث الاحترافي</span>
              <Compass className="w-3.5 h-3.5 text-zinc-500" />
            </h4>
            <p className="text-[10px] text-[#A1A1AA] leading-relaxed">
              يقوم نظام الذكاء الاصطناعي (Gemini 3.5 Flash) بالتحقق من جودة الكلمات وتأطير السكريبت التلفزيوني بناءً على معايير شبكات الأخبار الدولية، مما يوفر عليك ساعات من كتابة السكريبت والتخطيط لزوايا التصوير والتعليق الصوتي.
            </p>
          </div>
        </div>

        {/* Output Screen (Left-aligned/Main in RTL layout) */}
        <div className="lg:col-span-7 bg-[#161618]/90 rounded-2xl border border-[#27272A] p-4 space-y-4 order-2 lg:order-1 min-h-[350px] flex flex-col justify-between">
          {script ? (
            <div className="space-y-4">
              {/* Output Actions Header */}
              <div className="flex items-center justify-between border-b border-[#27272A] pb-3 flex-row-reverse">
                <div>
                  <span className="text-zinc-500 text-xs ml-1">المشروع:</span>
                  <span className="text-zinc-300 text-xs font-bold">{script.title}</span>
                </div>
                <button
                  id="btn-copy-script"
                  onClick={copyToClipboard}
                  className="flex items-center gap-1 bg-[#101012] border border-[#27272A] hover:bg-zinc-800 px-2.5 py-1 rounded-lg text-zinc-400 hover:text-blue-400 text-xs transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-blue-450" />
                      <span className="text-blue-450">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ السكريبت</span>
                    </>
                  )}
                </button>
              </div>

              {/* Main Script Text */}
              <div className="space-y-3">
                <div className="bg-blue-600/5 border border-blue-500/10 p-3.5 rounded-xl space-y-2">
                  <h3 className="text-blue-400 font-bold text-xs flex items-center gap-1.5 justify-end">
                    <span>إرشادات الإلقاء والتعليق الصوتي</span>
                    <Volume2 className="w-4 h-4" />
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">{script.voiceoverGuide}</p>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-400">النص الأساسي للتقرير</h4>
                  <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line bg-black/40 p-3 rounded-lg border border-[#27272A] max-h-[160px] overflow-y-auto">
                    {script.scriptText}
                  </p>
                </div>
              </div>

              {/* Timestamped Visual Scenes Timeline */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 justify-end">
                  <span>مخطط لقطات الكاميرا والمؤثرات</span>
                  <Eye className="w-3.5 h-3.5 text-zinc-400" />
                </h4>
                <div className="grid grid-cols-1 gap-2 max-h-[180px] overflow-y-auto pr-1">
                  {script.scenes.map((scene, index) => (
                    <div key={index} className="bg-black/30 p-2.5 rounded-lg border border-[#27272A] flex items-start gap-3 justify-between flex-row-reverse text-right">
                      <div className="bg-zinc-800 text-[10px] text-blue-400 font-mono px-1.5 py-0.5 rounded shrink-0 h-fit">
                        {scene.timestamp}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-[#E4E4E7] leading-relaxed">
                          {scene.description}
                        </p>
                        <p className="text-[10px] text-zinc-400 leading-relaxed flex items-center gap-1 justify-end">
                          <span className="font-mono text-zinc-300">"{scene.audioCue}"</span>
                          <span className="text-blue-400">🎙️ الصوت:</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-500 text-center flex-grow space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#101012] flex items-center justify-center text-zinc-400 border border-[#27272A]">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-sm">
                <p className="text-xs font-bold text-zinc-300">جاهز للتوليد الذكي</p>
                <p className="text-[10px] text-zinc-500 leading-relaxed">
                  أدخل موضوع الروبورطاج ونبرة التناول لتلقي هيكلية سينمائية كاملة تتضمن التعليقات الصوتية والمشاهد المقترحة من الذكاء الاصطناعي.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
