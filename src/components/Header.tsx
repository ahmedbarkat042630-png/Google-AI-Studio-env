import { Radio, ShieldAlert, Award, RefreshCw, KeyRound, BookOpen } from "lucide-react";

interface HeaderProps {
  freeTrialsLeft: number;
  isPremium: boolean;
  username: string;
  isOwnerMode: boolean;
  onToggleOwnerMode: () => void;
  onOpenUpgrade: () => void;
  onOpenGuide: () => void;
}

export default function Header({
  freeTrialsLeft,
  isPremium,
  username,
  isOwnerMode,
  onToggleOwnerMode,
  onOpenUpgrade,
  onOpenGuide,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-[#27272A] py-3.5 px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Brand Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20">
          <Radio className="w-5 h-5 animate-pulse" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
          </span>
        </div>
        <div className="text-right">
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 justify-end md:justify-start">
            AI Media Studio
            <span className="text-[10px] bg-zinc-850 text-zinc-400 border border-zinc-700 px-2.5 py-0.5 rounded-full font-mono">
              v2.4 Pro
            </span>
          </h1>
          <p className="text-xs text-zinc-400 font-medium">المنصة الذكية المتكاملة لصناعة الروبورطاج وتحسين البث</p>
        </div>
      </div>

      {/* User Information, Trials, and Access Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* Download & Run Guide Trigger */}
        <button
          id="btn-open-guide"
          onClick={onOpenGuide}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/25 animate-pulse"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>دليل التنزيل والتشغيل المباشر 📥</span>
        </button>

        {/* Owner Control Trigger */}
        <button
          id="btn-toggle-owner"
          onClick={onToggleOwnerMode}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            isOwnerMode
              ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/15 scale-105"
              : "bg-[#161618] text-zinc-300 hover:text-white border border-[#27272A]"
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          {isOwnerMode ? "لوحة تحكم المدير مفعّلة" : "التحكم كمدير للمنصة"}
        </button>

        {/* User Status Card */}
        <div className="flex items-center gap-2 bg-[#161618] border border-[#27272A] px-3 py-1.5 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-xs text-zinc-300 font-mono">@{username}</span>
        </div>

        {/* Premium / Trial Display */}
        {isPremium ? (
          <div className="flex items-center gap-1.5 bg-blue-600/10 border border-blue-500/25 px-3.5 py-1.5 rounded-lg text-blue-400 text-xs font-bold premium-glow">
            <Award className="w-4 h-4 text-blue-400 animate-bounce" />
            <span>الحساب الممتاز (وصول غير محدود)</span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#161618] border border-[#27272A] px-3 py-1.5 rounded-lg text-xs">
              <span className="text-zinc-400">الفرص المجانية:</span>
              <span className={`font-bold font-mono ${freeTrialsLeft > 0 ? "text-blue-400" : "text-rose-400"}`}>
                {freeTrialsLeft} / 3
              </span>
            </div>
            <button
              id="btn-upgrade-premium"
              onClick={onOpenUpgrade}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-lg transition-all transform hover:scale-105 shadow-md shadow-blue-600/10 cursor-pointer"
            >
              ترقية الآن (3 فرص مجانية فقط)
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
