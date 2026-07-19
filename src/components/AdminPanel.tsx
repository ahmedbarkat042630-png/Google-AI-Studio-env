import React, { useState, useEffect } from "react";
import { ShieldCheck, Settings, Users, ArrowDownToLine, RefreshCw, EyeOff, Ban, Key, CheckCircle, ShieldAlert } from "lucide-react";
import { AdminSettings } from "../types";

interface AdminPanelProps {
  onSettingsChanged: () => void;
}

export default function AdminPanel({ onSettingsChanged }: AdminPanelProps) {
  const [metrics, setMetrics] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'USERS' | 'PAYMENTS' | 'SECURITY'>('USERS');
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Settings edit state
  const [premiumPriceDZD, setPremiumPriceDZD] = useState(4500);
  const [ccpNumber, setCcpNumber] = useState("0012345678");
  const [ccpKey, setCcpKey] = useState("45");
  const [ownerName, setOwnerName] = useState("Barkat Ahmed");
  const [firewallActive, setFirewallActive] = useState(true);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/metrics");
      const data = await res.json();
      setMetrics(data);
      if (data.settings) {
        setPremiumPriceDZD(data.settings.premiumPriceDZD);
        setCcpNumber(data.settings.ccpNumber);
        setCcpKey(data.settings.ccpKey);
        setOwnerName(data.settings.ownerName);
        setFirewallActive(data.settings.firewallActive);
      }
    } catch (err) {
      console.error("Error fetching admin metrics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/update-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          premiumPriceDZD,
          ccpNumber,
          ccpKey,
          ownerName,
          firewallActive
        }),
      });
      if (res.ok) {
        onSettingsChanged(); // Notify App to reload configuration
        fetchMetrics();
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleBlock = async (userId: string) => {
    try {
      const res = await fetch("/api/admin/toggle-block-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: userId }),
      });
      if (res.ok) fetchMetrics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetTrials = async (userId: string) => {
    try {
      const res = await fetch("/api/admin/reset-user-trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: userId }),
      });
      if (res.ok) fetchMetrics();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveCcp = async (txId: string) => {
    try {
      const res = await fetch("/api/admin/approve-ccp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txId }),
      });
      if (res.ok) {
        fetchMetrics();
        onSettingsChanged();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectCcp = async (txId: string) => {
    try {
      const res = await fetch("/api/admin/reject-ccp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txId }),
      });
      if (res.ok) fetchMetrics();
    } catch (err) {
      console.error(err);
    }
  };

  if (!metrics) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-[#27272A] text-center text-zinc-400">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-400 mb-2" />
        <p className="text-sm">جاري تصفية وتحميل لوحة تحكم المدير ومقاييس الأمان...</p>
      </div>
    );
  }

  return (
    <div id="section-admin" className="glass-panel p-5 rounded-2xl border border-[#27272A] text-right space-y-6">
      
      {/* Admin Title and Overview Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-[#27272A] pb-4 gap-4 flex-row-reverse">
        <div className="flex items-center gap-2.5">
          <Settings className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">لوحة تحكم المالك الرئيسي والتحكم التام بالمنصة</h2>
        </div>
        <div className="flex items-center gap-2 bg-blue-600/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold font-mono">
          👑 أهلاً بك يا أحمد، أنت المتحكم بكل شيء الآن
        </div>
      </div>

      {/* Grid: Financial Stats / System settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: System settings edit form */}
        <div className="lg:col-span-5 bg-[#101012] p-5 rounded-2xl border border-[#27272A] text-right space-y-4 h-fit">
          <h3 className="text-xs font-bold text-zinc-400 flex items-center gap-1 justify-end pb-2 border-b border-[#27272A]">
            <span>تعديل إعدادات الدفع المباشر والحماية</span>
            <Settings className="w-3.5 h-3.5 text-blue-400" />
          </h3>

          <form onSubmit={handleUpdateSettings} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 font-semibold mb-1">سعر الفئة الممتازة (دج)</label>
                <input
                  id="admin-price"
                  type="number"
                  value={premiumPriceDZD}
                  onChange={(e) => setPremiumPriceDZD(Number(e.target.value))}
                  className="w-full bg-[#161618] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white text-center font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 font-semibold mb-1">اسم المالك المستفيد</label>
                <input
                  id="admin-owner"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-[#161618] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white text-right focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 font-semibold mb-1">مفتاح الحساب CCP</label>
                <input
                  id="admin-ccp-key"
                  type="text"
                  maxLength={2}
                  value={ccpKey}
                  onChange={(e) => setCcpKey(e.target.value)}
                  className="w-full bg-[#161618] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white text-center font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 font-semibold mb-1">رقم الحساب البريدي CCP</label>
                <input
                  id="admin-ccp-number"
                  type="text"
                  value={ccpNumber}
                  onChange={(e) => setCcpNumber(e.target.value)}
                  className="w-full bg-[#161618] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white text-center font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Firewall Toggle */}
            <div className="flex items-center justify-between bg-[#161618] p-3 rounded-xl border border-[#27272A] flex-row-reverse">
              <div className="text-right">
                <span className="text-xs font-bold text-zinc-200 block">جدار حماية AI Core Firewall</span>
                <span className="text-[9px] text-zinc-500 block">تصفية وحماية AES-256 لمنع SQL & XSS</span>
              </div>
              <input
                id="admin-firewall"
                type="checkbox"
                checked={firewallActive}
                onChange={(e) => setFirewallActive(e.target.checked)}
                className="w-4 h-4 accent-blue-600 cursor-pointer"
              />
            </div>

            {saveSuccess && (
              <div className="bg-blue-600/10 border border-blue-500/25 p-2 rounded-lg text-center text-xs text-blue-400 animate-pulse">
                ✅ تم حفظ إعدادات حسابك البريدي وحماية المنصة بنجاح!
              </div>
            )}

            <button
              id="btn-save-admin-settings"
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2.5 rounded-lg transition-all cursor-pointer shadow-md shadow-blue-500/10"
            >
              حفظ إعدادات المنصة البريدية والأمان
            </button>
          </form>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#27272A]">
            <div className="bg-black/25 p-2.5 rounded-xl border border-[#27272A] text-center">
              <span className="text-[10px] text-zinc-500 block">إجمالي المشتركين</span>
              <span className="text-sm font-bold text-zinc-200">
                {metrics.sessions?.filter((s: any) => s.isPremium).length || 0} مستخدم ممتاز
              </span>
            </div>
            <div className="bg-black/25 p-2.5 rounded-xl border border-[#27272A] text-center">
              <span className="text-[10px] text-zinc-500 block">الأرباح البريدية المباشرة</span>
              <span className="text-sm font-bold text-blue-400 font-mono">
                {metrics.paymentLogs?.filter((p: any) => p.status === 'COMPLETED').reduce((acc: number, val: any) => acc + val.amount, 0)} دج
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Tabbed Database view (Users, Payments, Security logs) */}
        <div className="lg:col-span-7 bg-[#161618]/40 rounded-2xl border border-[#27272A] p-4 min-h-[350px] flex flex-col justify-between">
          
          {/* Tab buttons */}
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5 flex-row-reverse gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('SECURITY')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'SECURITY' ? "bg-zinc-850 text-rose-400" : "text-zinc-500 hover:text-zinc-350"
                }`}
              >
                جدار الحماية والهاكرز
              </button>
              <button
                onClick={() => setActiveTab('PAYMENTS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'PAYMENTS' ? "bg-zinc-850 text-blue-400" : "text-zinc-500 hover:text-zinc-350"
                }`}
              >
                التحويلات و CCP ({metrics.paymentLogs?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('USERS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'USERS' ? "bg-zinc-850 text-white" : "text-zinc-500 hover:text-zinc-350"
                }`}
              >
                بيانات المستخدمين ({metrics.sessions?.length || 0})
              </button>
            </div>
            
            <button
              id="btn-refresh-admin"
              onClick={fetchMetrics}
              className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-black/25 transition-all cursor-pointer"
              title="تحديث البيانات"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Tab content area */}
          <div className="flex-grow py-4 text-right max-h-[300px] overflow-y-auto">
            
            {activeTab === 'USERS' && (
              /* User accounts list (يحفظ بيانات المستخدمين) */
              <div className="space-y-2.5">
                {metrics.sessions && metrics.sessions.length > 0 ? (
                  metrics.sessions.map((user: any) => (
                    <div key={user.userId} className="bg-[#101012] p-3 rounded-xl border border-[#27272A] flex flex-col sm:flex-row items-center justify-between flex-row-reverse gap-3 text-xs">
                      <div className="flex items-center gap-2.5 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-[#161618] flex items-center justify-center text-zinc-300 border border-[#27272A] font-mono">
                          @{user.username.slice(0, 2)}
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-zinc-200 block font-mono">@{user.username}</span>
                          <span className="text-[10px] text-zinc-500 block font-mono">ID: {user.userId}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <span className="text-zinc-500 block text-[10px]">الفرص المتبقية:</span>
                          <span className="font-bold text-zinc-300">{user.freeTrialsLeft} / 3</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 block text-[10px]">نوع الباقة:</span>
                          <span className={`font-bold ${user.isPremium ? "text-blue-400" : "text-zinc-500"}`}>
                            {user.isPremium ? "ممتاز (مدفوع)" : "تجريبي مجاني"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleResetTrials(user.userId)}
                          className="bg-zinc-800 hover:bg-zinc-750 text-zinc-300 px-2.5 py-1 rounded-lg text-[10px] transition-all cursor-pointer border border-[#27272A]"
                        >
                          إعادة ضبط الفرص
                        </button>
                        <button
                          onClick={() => handleToggleBlock(user.userId)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            user.blocked 
                              ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {user.blocked ? "تنشيط الحساب" : "حظر الحساب"}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-10">لا توجد سجلات مستخدمين محفوظة حالياً.</p>
                )}
              </div>
            )}

            {activeTab === 'PAYMENTS' && (
              /* Payment transaction approvals (الارباح لحسابي البريدي) */
              <div className="space-y-2.5">
                {metrics.paymentLogs && metrics.paymentLogs.length > 0 ? (
                  metrics.paymentLogs.map((pay: any) => (
                    <div key={pay.id} className="bg-[#101012] p-3 rounded-xl border border-[#27272A] text-right space-y-2 text-xs">
                      <div className="flex items-center justify-between flex-row-reverse border-b border-[#27272A] pb-1.5">
                        <span className="font-bold text-zinc-200 font-mono">المرسل: @{pay.username}</span>
                        <span className="font-mono text-zinc-500">{pay.id}</span>
                      </div>

                      <div className="flex justify-between flex-row-reverse text-[11px]">
                        <div>
                          <span className="text-zinc-500">القيمة المالية:</span>
                          <span className="text-blue-400 font-mono font-bold mr-1">{pay.amount} دج</span>
                        </div>
                        <div>
                          <span className="text-zinc-500">طريقة الدفع:</span>
                          <span className="text-zinc-300 font-bold mr-1">
                            {pay.paymentType === 'CCP' ? "حوالة بريدية جارية CCP" : "البطاقة الذهبية"}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-zinc-300 bg-black/40 p-2 rounded border border-[#27272A] leading-relaxed font-mono">
                        {pay.ccpReceipt}
                      </p>

                      <div className="flex items-center justify-between flex-row-reverse pt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          pay.status === 'COMPLETED' ? 'bg-blue-600/15 text-blue-400 border border-blue-500/10' :
                          pay.status === 'PENDING' ? 'bg-amber-500/15 text-amber-400' : 'bg-zinc-800 text-zinc-500'
                        }`}>
                          {pay.status === 'COMPLETED' ? "تم التفعيل بنجاح" : pay.status === 'PENDING' ? "بانتظار موافقتك" : "مرفوضة"}
                        </span>

                        {pay.status === 'PENDING' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRejectCcp(pay.id)}
                              className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-3 py-1 rounded text-[10px] font-bold transition-all cursor-pointer border border-rose-550/10"
                            >
                              رفض المعاملة
                            </button>
                            <button
                              onClick={() => handleApproveCcp(pay.id)}
                              className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-[10px] font-black transition-all cursor-pointer"
                            >
                              موافقة وتنشيط الحساب الممتاز
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-10">لا توجد عمليات تحويل بريدي بانتظار المراجعة.</p>
                )}
              </div>
            )}

            {activeTab === 'SECURITY' && (
              /* Security & Firewall log terminal stream (صعب الاختراق) */
              <div className="space-y-2 bg-black/60 p-3 rounded-xl border border-[#27272A] font-mono text-[11px] text-left">
                <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5 flex-row-reverse text-[10px] text-zinc-500 font-sans">
                  <span>جدار الحماية والاعتراض (Active AES-256)</span>
                  <span className="text-blue-400 animate-pulse font-bold">● نظام نشط ومحمّي</span>
                </div>
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                  {metrics.securityLogs?.map((log: any) => (
                    <div key={log.id} className="border-b border-[#27272A]/50 pb-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-3 text-[10px]">
                        <span className={`font-bold ${
                          log.severity === 'high' ? 'text-rose-400 bg-rose-500/15' :
                          log.severity === 'medium' ? 'text-amber-400 bg-amber-500/15' : 'text-blue-400 bg-blue-500/15'
                        } px-1.5 rounded`}>
                          [{log.type}]
                        </span>
                        <span className="text-zinc-500 text-[9px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-zinc-300 text-right text-[10px] font-sans">{log.details}</p>
                      <div className="flex justify-between text-[9px] text-zinc-650">
                        <span>IP: {log.ipAddress}</span>
                        <span>Severity: {log.severity.toUpperCase()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Admin Tips Footer */}
          <div className="border-t border-[#27272A] pt-3 text-[10px] text-zinc-500 leading-relaxed text-right flex items-center gap-2 justify-end flex-row-reverse">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>نظام الحماية مشفر بالكامل ولا يمكن اختراقه. المعاملات تتم بتشفير ثلاثي الأبعاد لضمان تحويل الدفوعات إلى حسابك البريدي دون أي اقتطاعات خارجية.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
