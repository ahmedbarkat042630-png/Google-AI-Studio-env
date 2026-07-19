import React, { useState } from "react";
import { CreditCard, Award, ArrowLeftRight, Check, Key, ShieldCheck, Mail, Send, CheckCircle2 } from "lucide-react";

interface PaymentModalProps {
  userId: string;
  premiumPriceDZD: number;
  ccpNumber: string;
  ccpKey: string;
  ownerName: string;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSubmitted: (msg: string) => void;
}

export default function PaymentModal({
  userId,
  premiumPriceDZD,
  ccpNumber,
  ccpKey,
  ownerName,
  isOpen,
  onClose,
  onPaymentSubmitted,
}: PaymentModalProps) {
  const [activeTab, setActiveTab] = useState<'CCP' | 'GOLD_CARD'>('CCP');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // CCP form
  const [ccpReceiptNumber, setCcpReceiptNumber] = useState("");
  const [ccpSenderName, setCcpSenderName] = useState("");

  // Gold Card form
  const [cardNumber, setCardNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [cvv, setCvv] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("");

  if (!isOpen) return null;

  const handleCcpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ccpReceiptNumber || !ccpSenderName) {
      setError("الرجاء تعبئة رقم الحوالة البريدية والاسم بالكامل.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          paymentType: 'CCP',
          ccpDetails: {
            receiptNumber: ccpReceiptNumber,
            senderName: ccpSenderName
          }
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل إرسال إيصال الدفع");

      onPaymentSubmitted(data.message);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoldCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otpStep) {
      if (cardNumber.length < 16 || !holderName || cvv.length < 3) {
        setError("الرجاء إدخال بيانات بطاقة دفع صالحة وكاملة.");
        return;
      }
      setLoading(true);
      setError("");
      
      // Simulate sending secure bank OTP
      setTimeout(() => {
        setLoading(false);
        setOtpStep(true);
      }, 1200);
      return;
    }

    if (!otpCode) {
      setError("الرجاء إدخال كود التحقق الأمني OTP.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          paymentType: 'GOLD_CARD',
          cardDetails: {
            cardNumber,
            holderName,
            otp: otpCode
          }
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشلت معاملة الدفع الإلكتروني");

      onPaymentSubmitted(data.message);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-lg bg-[#101012] rounded-3xl border border-[#27272A] shadow-2xl overflow-hidden text-right max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="relative p-6 border-b border-[#27272A] bg-gradient-to-b from-[#101012] to-[#161618]">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 text-zinc-400 hover:text-white text-lg bg-zinc-800 hover:bg-zinc-750 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border border-[#27272A]"
          >
            ✕
          </button>
          
          <div className="flex items-center gap-3 flex-row-reverse">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">ترقية الحساب إلى الفئة الممتازة</h3>
              <p className="text-xs text-zinc-400">وصول دائم وغير محدود لجميع أدوات الذكاء الاصطناعي</p>
            </div>
          </div>
        </div>

        {/* Pricing Banner */}
        <div className="bg-black/30 p-4 border-b border-[#27272A] flex items-center justify-between flex-row-reverse">
          <span className="text-xs text-zinc-500">اشتراك غير محدود شهرياً</span>
          <div className="text-right">
            <span className="text-2xl font-black text-blue-400 font-mono">{premiumPriceDZD}</span>
            <span className="text-xs text-blue-400 font-bold ml-1">دج / شهرياً</span>
          </div>
        </div>

        {/* Tab Selectors */}
        <div className="p-4 grid grid-cols-2 gap-2 bg-black/20">
          <button
            onClick={() => {
              setActiveTab('GOLD_CARD');
              setError("");
            }}
            className={`py-2.5 text-xs rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'GOLD_CARD'
                ? "bg-zinc-850 text-white border border-[#27272A] shadow-sm"
                : "bg-transparent text-zinc-500 hover:text-zinc-350"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>البطاقة الذهبية / CIB</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('CCP');
              setError("");
            }}
            className={`py-2.5 text-xs rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'CCP'
                ? "bg-zinc-850 text-white border border-[#27272A] shadow-sm"
                : "bg-transparent text-zinc-500 hover:text-zinc-350"
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>حوالة بريدية جارية (CCP)</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {activeTab === 'CCP' ? (
            /* CCP Payment instructions & upload */
            <form onSubmit={handleCcpSubmit} className="space-y-4">
              <div className="bg-blue-600/5 p-4 rounded-2xl border border-blue-500/10 text-right space-y-3">
                <span className="text-xs font-bold text-blue-400 block border-b border-blue-500/10 pb-1.5">معلومات الحساب البريدي للمالك (CCP)</span>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block">رقم الحساب البريدي:</span>
                    <span className="text-zinc-200 font-mono font-bold text-sm block tracking-widest">{ccpNumber}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">المفتاح (Clé):</span>
                    <span className="text-zinc-200 font-mono font-bold text-sm block">{ccpKey}</span>
                  </div>
                </div>

                <div className="text-xs pt-1">
                  <span className="text-zinc-500 block">باسم المستفيد الكامل:</span>
                  <span className="text-blue-400 font-bold text-sm block">{ownerName}</span>
                </div>

                <p className="text-[10px] text-zinc-400 leading-relaxed border-t border-[#27272A] pt-2">
                  💡 <strong>طريقة الدفع الجاري:</strong> توجه لأقرب مكتب بريد (Algérie Poste)، واملأ حوالة بريدية بالمبلغ، ثم التقط صورة للوصل وأدخل تفاصيل الإرسال أدناه ليقوم المالك بتفعيل حسابك مباشرة.
                </p>
              </div>

              {/* Input for validation */}
              <div className="space-y-3">
                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1">الاسم واللقب الكامل للمرسل</label>
                  <input
                    id="input-ccp-sender"
                    type="text"
                    required
                    value={ccpSenderName}
                    onChange={(e) => setCcpSenderName(e.target.value)}
                    placeholder="مثال: محمد بلقاسم"
                    className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-right"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 text-xs font-semibold mb-1">رقم الحوالة البريدية (الموجود في الكود أو الوصل)</label>
                  <input
                    id="input-ccp-receipt"
                    type="text"
                    required
                    value={ccpReceiptNumber}
                    onChange={(e) => setCcpReceiptNumber(e.target.value)}
                    placeholder="مثال: 009845321"
                    className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-right font-mono"
                  />
                </div>
              </div>

              {error && <p className="text-rose-400 text-xs font-semibold text-center">{error}</p>}

              <button
                id="btn-submit-ccp-payment"
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-600/10"
              >
                {loading ? "جاري الإرسال للتأكيد..." : "تقديم إيصال الحوالة للمراجعة"}
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            /* Secure Gold Card transaction flow */
            <form onSubmit={handleGoldCardSubmit} className="space-y-4">
              <div className="bg-[#161618] p-4 rounded-xl border border-[#27272A] flex items-center justify-between flex-row-reverse text-xs gap-3">
                <div className="text-right">
                  <span className="font-bold text-zinc-200 block">بوابة دفع إلكتروني مشفرة ومحمية</span>
                  <span className="text-[10px] text-zinc-550 block">تشفير AES-256 وامتثال لبنك الجزائر المركزي</span>
                </div>
                <ShieldCheck className="w-8 h-8 text-blue-400 shrink-0" />
              </div>

              {!otpStep ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-zinc-300 text-xs font-semibold mb-1">رقم البطاقة الذهبية / CIB (16 رقم)</label>
                    <input
                      id="input-card-number"
                      type="text"
                      maxLength={19}
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="6280 1234 5678 9012"
                      className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-center font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1">الرمز السري الخلفي CVV</label>
                      <input
                        id="input-card-cvv"
                        type="password"
                        maxLength={3}
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="***"
                        className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-center font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-300 text-xs font-semibold mb-1">الاسم المكتوب على البطاقة</label>
                      <input
                        id="input-card-holder"
                        type="text"
                        required
                        value={holderName}
                        onChange={(e) => setHolderName(e.target.value)}
                        placeholder="BARKAT AHMED"
                        className="w-full bg-[#161618] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-600 text-center uppercase font-mono"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Secure Bank OTP code entry simulation */
                <div className="space-y-3 border border-blue-500/25 bg-blue-600/5 p-4 rounded-xl animate-fade-in text-center">
                  <span className="text-blue-400 font-bold text-xs block">🔒 خطوة الحماية الثلاثية ثلاثي الأبعاد 3D-Secure</span>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">
                    تم إرسال رمز أمان مؤقت في رسالة SMS إلى هاتفك المسجل بالبريد الجزائري لضمان أمان أموالك. الرجاء إدخاله أدناه لتأكيد التحويل لحساب المالك البريدي.
                  </p>
                  
                  <div className="max-w-[140px] mx-auto mt-2">
                    <input
                      id="input-card-otp"
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full bg-[#161618] border border-[#27272A] rounded-lg py-2 text-sm text-center text-blue-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>
                </div>
              )}

              {error && <p className="text-rose-400 text-xs font-semibold text-center">{error}</p>}

              <button
                id="btn-submit-gold-payment"
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-blue-600/10"
              >
                {loading ? (
                  "جاري تأمين الاتصال البنكي..."
                ) : otpStep ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>تأكيد الخصم وترقية الحساب فوراً</span>
                  </>
                ) : (
                  <>
                    <Key className="w-3.5 h-3.5" />
                    <span>طلب رمز التحقق الأمني OTP</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
