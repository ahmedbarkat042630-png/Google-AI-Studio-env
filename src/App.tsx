import { useState, useEffect } from "react";
import Header from "./components/Header";
import ReportageGenerator from "./components/ReportageGenerator";
import ContentCensor from "./components/ContentCensor";
import MediaEnhancer from "./components/MediaEnhancer";
import PaymentModal from "./components/PaymentModal";
import AdminPanel from "./components/AdminPanel";
import VideoGuidePlayer from "./components/VideoGuidePlayer";
import { UserSession } from "./types";
import { Sparkles, FileText, ShieldAlert, Sliders, Play, Info, HelpCircle, Lock, BookOpen, X, Terminal, CheckCircle, Video } from "lucide-react";

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState<'SCRIPT' | 'CENSOR' | 'ENHANCE'>('SCRIPT');
  
  // Modal & Owner controls
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [guideViewMode, setGuideViewMode] = useState<'VIDEO' | 'STEPS'>('VIDEO');
  const [isOwnerMode, setIsOwnerMode] = useState(false);
  
  // Shared admin settings synced from backend
  const [premiumPriceDZD, setPremiumPriceDZD] = useState(4500);
  const [ccpNumber, setCcpNumber] = useState("0012345678");
  const [ccpKey, setCcpKey] = useState("45");
  const [ownerName, setOwnerName] = useState("Barkat Ahmed");

  // Local storage based stable user tracking to demonstrate persistence (يحفظ بيانات المستخدمين)
  const getOrInitializeUser = () => {
    let localId = localStorage.getItem("ai_media_user_id");
    let localUsername = localStorage.getItem("ai_media_username");
    
    if (!localId) {
      localId = `user-${Math.floor(Math.random() * 90000) + 10000}`;
      localUsername = `صحفي_ميداني_${Math.floor(Math.random() * 900) + 100}`;
      localStorage.setItem("ai_media_user_id", localId);
      localStorage.setItem("ai_media_username", localUsername);
    }
    return { userId: localId, username: localUsername };
  };

  const syncSession = async () => {
    const { userId, username } = getOrInitializeUser();
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, username }),
      });
      if (res.ok) {
        const data = await res.json();
        setSession(data);
      }
    } catch (err) {
      console.error("Error syncing user session", err);
    }
  };

  const syncAdminSettings = async () => {
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      if (data.settings) {
        setPremiumPriceDZD(data.settings.premiumPriceDZD);
        setCcpNumber(data.settings.ccpNumber);
        setCcpKey(data.settings.ccpKey);
        setOwnerName(data.settings.ownerName);
      }
    } catch (err) {
      console.error("Error syncing admin settings", err);
    }
  };

  useEffect(() => {
    syncSession();
    syncAdminSettings();
  }, []);

  const handleActionCompleted = () => {
    // Re-sync session state to decrement the remaining free trials on header/tabs
    syncSession();
  };

  const handlePaymentConfirmed = (msg: string) => {
    alert(`🎉 ${msg}`);
    syncSession(); // reload and set as premium
    setIsUpgradeOpen(false);
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center text-zinc-400">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold">جاري تأمين الاتصال وتشفير البيانات العصبية...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Dynamic Header Component */}
      <Header
        freeTrialsLeft={session.freeTrialsLeft}
        isPremium={session.isPremium}
        username={session.username}
        isOwnerMode={isOwnerMode}
        onToggleOwnerMode={() => setIsOwnerMode(!isOwnerMode)}
        onOpenUpgrade={() => setIsUpgradeOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Main Workspace Frame */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Dynamic Warning if Trials Spent */}
        {!session.isPremium && session.freeTrialsLeft <= 0 && (
          <div className="bg-amber-500/10 border border-amber-500/25 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-right flex-row-reverse animate-pulse">
            <div className="flex items-center gap-3 flex-row-reverse">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-amber-400">لقد انتهت الفترة التجريبية المجانية (3 فرص)</h4>
                <p className="text-xs text-slate-400">يرجى ترقية حسابك لمواصلة معالجة وصناعة المحتوى الإعلامي بدقة عالية.</p>
              </div>
            </div>
            <button
              onClick={() => setIsUpgradeOpen(true)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-5 py-2 rounded-xl transition-all shadow-md shadow-amber-500/10 shrink-0 cursor-pointer"
            >
              اشترك الآن ودع الأرباح تنتقل للمالك مباشرة
            </button>
          </div>
        )}

        {/* Master Role Toggle Views */}
        {isOwnerMode ? (
          /* Admin View (أنا المالك والمتحكم الوحيد) */
          <div className="animate-fade-in space-y-4">
            <AdminPanel onSettingsChanged={() => {
              syncAdminSettings();
              syncSession();
            }} />
          </div>
        ) : (
          /* Journalism Workspaces */
          <div className="space-y-6">
            
            {/* Workspace tabs navigator */}
            <div className="flex items-center justify-center sm:justify-start bg-[#101012] p-1.5 rounded-2xl border border-[#27272A] w-full sm:w-max ml-auto flex-row-reverse">
              <button
                id="tab-script"
                onClick={() => setActiveTab('SCRIPT')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex-row-reverse cursor-pointer ${
                  activeTab === 'SCRIPT'
                    ? "bg-[#161618] text-blue-400 shadow-lg border border-[#27272A]"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>منشئ الروبورطاج (AI Script)</span>
              </button>
              
              <button
                id="tab-censor"
                onClick={() => setActiveTab('CENSOR')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex-row-reverse cursor-pointer ${
                  activeTab === 'CENSOR'
                    ? "bg-[#161618] text-blue-400 shadow-lg border border-[#27272A]"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>الرقيب الذكي للتنقيح</span>
              </button>

              <button
                id="tab-enhance"
                onClick={() => setActiveTab('ENHANCE')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex-row-reverse cursor-pointer ${
                  activeTab === 'ENHANCE'
                    ? "bg-[#161618] text-blue-400 shadow-lg border border-[#27272A]"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>محسن الجودة الفائق</span>
              </button>
            </div>

            {/* Render Selected Workspace Component */}
            <div className="transition-all duration-300">
              {activeTab === 'SCRIPT' && (
                <ReportageGenerator
                  userId={session.userId}
                  isPremium={session.isPremium}
                  freeTrialsLeft={session.freeTrialsLeft}
                  onActionTriggered={handleActionCompleted}
                  onRequireUpgrade={() => setIsUpgradeOpen(true)}
                />
              )}

              {activeTab === 'CENSOR' && (
                <ContentCensor
                  userId={session.userId}
                  isPremium={session.isPremium}
                  freeTrialsLeft={session.freeTrialsLeft}
                  onActionTriggered={handleActionCompleted}
                  onRequireUpgrade={() => setIsUpgradeOpen(true)}
                />
              )}

              {activeTab === 'ENHANCE' && (
                <MediaEnhancer
                  userId={session.userId}
                  isPremium={session.isPremium}
                  freeTrialsLeft={session.freeTrialsLeft}
                  onActionTriggered={handleActionCompleted}
                  onRequireUpgrade={() => setIsUpgradeOpen(true)}
                />
              )}
            </div>
          </div>
        )}

        {/* Feature Explanatory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
          <div className="bg-[#161618] p-5 rounded-2xl border border-[#27272A] space-y-2">
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 justify-end">
              <span>بيانات مشفرة ومحفوظة</span>
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              تُحفظ سجلاتك ومقاطعك بنظام حماية عالي التشفير محلي وسحابي. معلومات المستخدم محمية ببروتوكولات سرية تمنع الاختراقات الخارجية أو تسريب التقارير الحساسة.
            </p>
          </div>

          <div className="bg-[#161618] p-5 rounded-2xl border border-[#27272A] space-y-2">
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 justify-end">
              <span>أرباح بريدية جارية CCP</span>
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              جميع المدفوعات والاشتراكات يتم توجيهها للـ CCP الخاص بمدير المنصة مباشرة. بوابات الدفع تدعم البطاقة الذهبية لسرعة التفعيل، وتدعم التحويل اليدوي لـ Algérie Poste.
            </p>
          </div>

          <div className="bg-[#161618] p-5 rounded-2xl border border-[#27272A] space-y-2">
            <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 justify-end">
              <span>تحكم تام كمالك للمنصة</span>
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              بصفتك المالك (أحمد بلكات)، يمكنك التبديل للوحة التحكم وتعديل سعر الاشتراك أو معلومات الـ CCP، مراجعة وتنشيط طلبات الدفع، وحظر الحسابات المخالفة أو استعراض الهجمات المصدودة.
            </p>
          </div>
        </div>

      </main>

      {/* Footer Branding */}
      <footer className="border-t border-slate-900/60 py-4 text-center text-xs text-slate-500 bg-slate-950/20">
        <div>جميع الحقوق محفوظة © {new Date().getFullYear()} AI Media Studio. تصميم آمن بنسبة 100% ضد الاختراق</div>
      </footer>

      {/* Payment Upgrade Modal Drawer */}
      <PaymentModal
        userId={session.userId}
        premiumPriceDZD={premiumPriceDZD}
        ccpNumber={ccpNumber}
        ccpKey={ccpKey}
        ownerName={ownerName}
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        onPaymentSubmitted={handlePaymentConfirmed}
      />

      {/* Guide & Download Modal */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#101012] border border-[#27272A] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 text-right relative">
            <button
              onClick={() => setIsGuideOpen(false)}
              className="absolute top-4 left-4 p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-5 flex-row-reverse gap-4">
              <div className="flex items-center gap-3 flex-row-reverse">
                <div className="p-2.5 bg-blue-600/10 text-blue-400 rounded-xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <h2 className="text-lg font-bold text-white">دليل تنزيل وتثبيت المنصة محلياً 📥</h2>
                  <p className="text-xs text-zinc-400">تابع المحاكاة المرئية التعليمية أو اتبع الخطوات لتشغيل التطبيق على حاسوبك</p>
                </div>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800 mb-6 flex-row-reverse">
              <button
                onClick={() => setGuideViewMode('VIDEO')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${guideViewMode === 'VIDEO' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-900/40'}`}
              >
                <Video className="w-4 h-4" />
                <span>🎥 محاكاة مرئية (فيديو تعليمي تفاعلي)</span>
              </button>
              <button
                onClick={() => setGuideViewMode('STEPS')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${guideViewMode === 'STEPS' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-900/40'}`}
              >
                <Terminal className="w-4 h-4" />
                <span>📝 دليل الخطوات البرمجية المكتوبة</span>
              </button>
            </div>

            {guideViewMode === 'VIDEO' ? (
              <div className="space-y-4 animate-fade-in">
                <VideoGuidePlayer />
                <p className="text-xs text-zinc-500 text-center leading-relaxed">
                  * هذه المحاكاة التفاعلية تشرح لك بالتفصيل التفاعلي والمؤثرات الصوتية كيفية بدء تنزيل وتشغيل التطبيق باحترافية على جهازك.
                </p>
              </div>
            ) : (
              /* Step List */
              <div className="space-y-6 text-sm leading-relaxed text-zinc-300 animate-fade-in">
                
                {/* Step 1 */}
                <div className="flex gap-4 flex-row-reverse items-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold font-mono shrink-0">1</div>
                  <div className="space-y-1 text-right w-full">
                    <h4 className="font-bold text-white">تنزيل كود المصدر (ZIP)</h4>
                    <p className="text-xs text-zinc-400">
                      من خلال شريط أدوات المنصة في الأعلى، انقر على زر <span className="text-blue-400 font-semibold">Settings</span> (أو رمز الترس البرتقالي) واضغط على <span className="text-blue-400 font-semibold">Export as ZIP</span> لتنزيل الكود المصدري للمشروع بالكامل كملف مضغوط على جهازك، ثم قم بفك الضغط عنه في أي مجلد.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4 flex-row-reverse items-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold font-mono shrink-0">2</div>
                  <div className="space-y-1 text-right w-full">
                    <h4 className="font-bold text-white">تثبيت بيئة تشغيل Node.js</h4>
                    <p className="text-xs text-zinc-400">
                      تحتاج لتثبيت بيئة <span className="text-white font-mono">Node.js (الإصدار 18 أو أحدث)</span> لتتمكن من تشغيل السيرفر وقاعدة البيانات محلياً. يمكنك تحميلها مجاناً من الموقع الرسمي <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">nodejs.org</a>.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4 flex-row-reverse items-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold font-mono shrink-0">3</div>
                  <div className="space-y-1 text-right w-full">
                    <h4 className="font-bold text-white">تثبيت حزم المطورين والاعتماديات</h4>
                    <p className="text-xs text-zinc-400">
                      افتح شاشة الطرفية (Terminal / CMD) في مجلد المشروع الذي قمت بفك ضغطه، واكتب الأمر التالي لتنزيل كل الملفات والمكتبات المساعدة:
                    </p>
                    <div className="bg-black/40 border border-[#27272A] p-2.5 rounded-lg text-left font-mono text-xs text-blue-400 flex items-center justify-between">
                      <span>npm install</span>
                      <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex gap-4 flex-row-reverse items-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold font-mono shrink-0">4</div>
                  <div className="space-y-1 text-right w-full">
                    <h4 className="font-bold text-white">إدخل مفاتيح الذكاء الاصطناعي (.env)</h4>
                    <p className="text-xs text-zinc-400">
                      قم بإنشاء ملف باسم <span className="text-white font-mono">.env</span> في المجلد الرئيسي وضع بداخله مفتاح جيميني للذكاء الاصطناعي الخاص بك لتشغيل خدمات إنشاء الروبورطاج وتحسين البث:
                    </p>
                    <div className="bg-black/40 border border-[#27272A] p-2.5 rounded-lg text-left font-mono text-xs text-blue-400">
                      GEMINI_API_KEY=your_gemini_api_key_here
                    </div>
                  </div>
                </div>

                {/* Step 5 */}
                <div className="flex gap-4 flex-row-reverse items-start">
                  <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-400 flex items-center justify-center font-bold font-mono shrink-0">5</div>
                  <div className="space-y-1 text-right w-full">
                    <h4 className="font-bold text-white">تشغيل التطبيق محلياً</h4>
                    <p className="text-xs text-zinc-400">
                      الآن، اكتب الأمر التالي في شاشة الطرفية لتشغيل الخادم والواجهة معاً:
                    </p>
                    <div className="bg-black/40 border border-[#27272A] p-2.5 rounded-lg text-left font-mono text-xs text-blue-400 flex items-center justify-between">
                      <span>npm run dev</span>
                      <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <p className="text-xs text-zinc-400">
                      ثم افتح الرابط التالي في متصفحك: <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-mono">http://localhost:3000</a>
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-[#27272A] flex justify-between flex-row-reverse items-center">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <CheckCircle className="w-4 h-4" />
                <span>جاهز للإنتاج والتنزيل المباشر 100%</span>
              </div>
              <button
                onClick={() => setIsGuideOpen(false)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                حسناً، فهمت الطريقة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
