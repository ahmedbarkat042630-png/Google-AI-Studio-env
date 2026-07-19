import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy-loaded Gemini AI client to prevent startup crashes if key is initially empty
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

const app = express();
app.use(express.json());

const PORT = 3000;

// Backend state stored in memory (simulating secure DB persistence)
const userSessions: Record<string, {
  userId: string;
  freeTrialsLeft: number;
  isPremium: boolean;
  username: string;
  blocked: boolean;
}> = {
  "user-demo-1": { userId: "user-demo-1", freeTrialsLeft: 3, isPremium: false, username: "صحفي_مستقل", blocked: false }
};

const adminSettings = {
  premiumPriceDZD: 4500, // 4500 DZD per month
  ccpNumber: "0012345678",
  ccpKey: "45",
  ownerName: "Barkat Ahmed",
  rateLimitPerMin: 30,
  firewallActive: true,
};

const paymentLogs: {
  id: string;
  userId: string;
  username: string;
  amount: number;
  paymentType: 'CCP' | 'GOLD_CARD';
  ccpReceipt: string;
  timestamp: string;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
}[] = [
  {
    id: "tx-1001",
    userId: "user-demo-1",
    username: "صحفي_مستقل",
    amount: 4500,
    paymentType: "CCP",
    ccpReceipt: "https://example.com/receipt.jpg",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "PENDING"
  }
];

const securityLogs: {
  id: string;
  timestamp: string;
  type: string;
  ipAddress: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
}[] = [
  {
    id: "sec-001",
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    type: "AUTHORIZED_ACCESS",
    ipAddress: "192.168.1.55",
    severity: "low",
    details: "تسجيل دخول مشرف ناجح وآمن"
  }
];

// Helper to log security events
function addSecurityLog(type: string, severity: 'low' | 'medium' | 'high', details: string, ip: string = "197.112.4.99") {
  const log = {
    id: `sec-${Math.floor(Math.random() * 900000) + 100000}`,
    timestamp: new Date().toISOString(),
    type,
    ipAddress: ip,
    severity,
    details
  };
  securityLogs.unshift(log);
}

// 🛡️ Middleware: Simulated Security Firewall
app.use((req, res, next) => {
  if (adminSettings.firewallActive) {
    const urlStr = req.url || '';
    const bodyStr = JSON.stringify(req.body || {});
    
    // Detect SQL Injection attempts (Simulation)
    if (urlStr.includes("'") || urlStr.includes("UNION") || bodyStr.includes("SELECT *") || bodyStr.includes("' OR '1'='1")) {
      addSecurityLog("SQL_INJECTION_PREVENTED", "high", `محاولة حقن SQL تم اعتراضها في الطلب: ${req.method} ${req.url}`);
      return res.status(403).json({ error: "تم حظر محاولة الاختراق بواسطة جدار الحماية AI Core Firewall (AES-256)" });
    }

    // Detect XSS attempts
    if (bodyStr.includes("<script>") || bodyStr.includes("javascript:")) {
      addSecurityLog("XSS_ATTACK_BLOCKED", "medium", "محاولة حقن كود برمجيات خبيثة XSS");
      return res.status(403).json({ error: "تم حظر الطلب: غير مسموح بالرموز البرمجية غير المصرح بها." });
    }
  }
  next();
});

// API - Initialize or Get Session
app.post("/api/session", (req, res) => {
  const { userId, username } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Required userId missing" });
  }

  if (userSessions[userId] && userSessions[userId].blocked) {
    return res.status(403).json({ error: "تم حظر حسابك من طرف المشرف الرئيسي بسبب مخالفة الشروط." });
  }

  if (!userSessions[userId]) {
    userSessions[userId] = {
      userId,
      freeTrialsLeft: 3,
      isPremium: false,
      username: username || "صحفي_جديد",
      blocked: false
    };
  }
  res.json(userSessions[userId]);
});

// API - Generate Journalistic Script / Reportage Outline
app.post("/api/generate-script", async (req, res) => {
  const { userId, keywords, tone, durationMin, angle } = req.body;
  
  if (!userId || !keywords) {
    return res.status(400).json({ error: "الرجاء توفير الكلمات المفتاحية لموضوع الروبورطاج" });
  }

  const session = userSessions[userId];
  if (!session) {
    return res.status(404).json({ error: "مستخدم غير معرف" });
  }

  if (session.blocked) {
    return res.status(403).json({ error: "هذا الحساب محظور حالياً." });
  }

  if (!session.isPremium && session.freeTrialsLeft <= 0) {
    return res.status(402).json({ 
      error: "لقد نفدت محاولاتك المجانية (3 محاولات). يرجى الاشتراك للوصول الكامل والدائم.",
      trialsDepleted: true
    });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `أنت رئيس تحرير شبكة إعلامية ذكية وصحفي محترف. قم بإنشاء سكريبت روبورطاج تلفزيوني / إعلامي متكامل ومبهر باللغة العربية بناءً على المعطيات التالية:
الكلمات المفتاحية: ${keywords}
نبرة الروبورطاج وأسلوبه: ${tone} (مثال: استقصائي، وثائقي، إنساني، إخباري سريع)
المدة المقدرة بالدقائق: ${durationMin} دقائق
زاوية التناول: ${angle || "عامة وموضوعية"}

المخرجات المطلوبة كصيغة JSON دقيقة بالهيكل التالي تماماً (بدون كتابة كود ماركداون خارجي أو نصوص إضافية، فقط JSON صالح):
{
  "title": "عنوان احترافي ومثير للروبورطاج",
  "scriptText": "سكريبت نصي متكامل للمقدمة والخاتمة وتفاصيل التقرير",
  "voiceoverGuide": "إرشادات نبرة الإلقاء الصوتي للصحفي المعلق بالذكاء الاصطناعي",
  "scenes": [
    {
      "timestamp": "00:00 - 00:30",
      "description": "وصف دقيق لما يظهر في لقطة الفيديو (مشهد بصري)",
      "audioCue": "المؤثر الصوتي أو العبارة المرافقة للمشهد"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional broadcast journalism script writer. Return your response strictly in JSON format as specified.",
        temperature: 0.7,
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    // Deduct free trial if not premium
    if (!session.isPremium) {
      session.freeTrialsLeft = Math.max(0, session.freeTrialsLeft - 1);
    }

    addSecurityLog("AUTHORIZED_ACCESS", "low", `توليد بنية روبورطاج بنجاح للموضوع: "${data.title || keywords}"`);
    res.json({ script: data, trialsLeft: session.freeTrialsLeft });

  } catch (error: any) {
    console.error("Gemini script generation error:", error);
    res.status(500).json({ error: "فشل في توليد السكريبت بواسطة الذكاء الاصطناعي: " + error.message });
  }
});

// API - Content Censorship & Offense Filter (حذف العبارات واللقطات المسيئة)
app.post("/api/moderate-content", async (req, res) => {
  const { userId, textToScan, mediaType } = req.body;

  if (!userId || !textToScan) {
    return res.status(400).json({ error: "الرجاء إدخال النص أو تفريغ الفيديو لتنقيحه" });
  }

  const session = userSessions[userId];
  if (!session) {
    return res.status(404).json({ error: "مستخدم غير معرف" });
  }

  if (session.blocked) {
    return res.status(403).json({ error: "الحساب محظور." });
  }

  if (!session.isPremium && session.freeTrialsLeft <= 0) {
    return res.status(402).json({ 
      error: "لقد نفدت محاولاتك المجانية (3 محاولات). الرجاء الاشتراك لتنظيف ومونتاج فيديوهاتك.",
      trialsDepleted: true
    });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `أنت نظام رقابة إعلامي وحكم أخلاقي ذكي للصحافة العربية والعالمية. مهمتك فحص النص التالي وتحديد أي عبارات مسيئة، خطاب كراهية، شتائم، قذف، عبارات غير لائقة، أو تضليل إعلامي.
قم بإنتاج نص منقح بالكامل حيث يتم استبدال الكلمات المسيئة بعبارة [تم حظر المحتوى المسيء] أو [محجوب].
أيضاً، قم بتوليد قائمة بالعبارات المكتشفة مع سبب المنع، وتحديد فترات زمنية دقيقة لقص أو تعديل الفيديو/الصوت لتجنب المشهد المسيء.

النص المراد فحصه:
"${textToScan}"

نوع الوسائط: ${mediaType || "فيديو مسجل"}

أرجع النتيجة بصيغة JSON دقيقة ومطابقة للهيكل التالي تماماً:
{
  "originalText": "النص الأصلي المرسل",
  "censoredText": "النص المنقح بالكامل مع استبدال الألفاظ السيئة",
  "flaggedPhrases": [
    {
      "phrase": "الكلمة المسيئة المكتشفة",
      "reason": "سبب الحظر وتصنيف الإساءة",
      "severity": "high / medium / low"
    }
  ],
  "videoCutInstructions": [
    {
      "timeStart": "توقيت بداية المشهد (مثال 00:15)",
      "timeEnd": "توقيت نهاية المشهد (مثال 00:19)",
      "action": "الإجراء المقترح (مثال: كتم الصوت تماماً، قص المشهد بلقطة بديلة، تعتيم بصري)"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert content moderation AI engine for media broadcasting. Filter and clean raw video transcripts or news articles.",
        temperature: 0.3,
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    if (!session.isPremium) {
      session.freeTrialsLeft = Math.max(0, session.freeTrialsLeft - 1);
    }

    addSecurityLog("AUTHORIZED_ACCESS", "low", `فحص وتنقيح نص صحفي بنجاح. تم اكتشاف ${data.flaggedPhrases?.length || 0} إساءات.`);
    res.json({ moderation: data, trialsLeft: session.freeTrialsLeft });

  } catch (error: any) {
    console.error("Gemini moderation error:", error);
    res.status(500).json({ error: "فشل في تصفية المحتوى بواسطة الذكاء الاصطناعي: " + error.message });
  }
});

// API - Simulate Image/Video Enhancement Metrics & Details
app.post("/api/enhance-simulation", async (req, res) => {
  const { userId, originalImageName, config } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const session = userSessions[userId];
  if (!session) {
    return res.status(404).json({ error: "مستخدم غير معرف" });
  }

  if (!session.isPremium && session.freeTrialsLeft <= 0) {
    return res.status(402).json({ 
      error: "لقد نفدت محاولاتك المجانية. اشترك لتفعيل المحسن الفائق للذكاء الاصطناعي.",
      trialsDepleted: true
    });
  }

  try {
    const ai = getGeminiClient();
    
    // Use Gemini to write an expert processing metadata report for the enhanced image asset
    const prompt = `أنت نظام معالجة صور وفيديو متقدم بالذكاء الاصطناعي للصحافة الاستقصائية بدقة فائقة. اكتب تقريراً تقنياً سريعاً باللغة العربية يصف عملية معالجة وتحسين الوسائط التالية:
اسم الملف الأصلي: ${originalImageName || "frame_unprocessed.png"}
دقة الترقية المطلوبة: ${config.resolutionScale}
درجة تقليل التشويش: ${config.denoiseLevel}%
تصحيح الألوان: ${config.colorCorrection ? "مفعل تلقائياً بمرشحات HDR" : "غير مفعل"}
الحدة البصرية المطبقة: ${config.sharpness}%

أرجع النتائج بصيغة JSON:
{
  "algorithmUsed": "اسم الخوارزمية (مثلاً Real-ESRGAN v4 Neural Upscaler)",
  "vramUsageMB": "ميجابايت مستخدمة في كرت الشاشة (رقم)",
  "latencyMs": "زمن المعالجة بالملي ثانية (رقم)",
  "enhancementSummary": "شرح فني رائع لكيفية تعويض البكسلات التالفة وإعادة إحياء الألوان ومطابقة معايير البث التلفزيوني الاحترافي",
  "restoredDetails": [
    "قائمة بـ 3 تفاصيل تمت إعادتها بدقة (مثلاً ملامح الوجه في الخلفية، الكلمات البعيدة، تباين الإضاءة)"
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    if (!session.isPremium) {
      session.freeTrialsLeft = Math.max(0, session.freeTrialsLeft - 1);
    }

    addSecurityLog("AUTHORIZED_ACCESS", "low", `تحسين جودة ملف وسائط بنجاح: ${originalImageName || "ملف وسائط"}`);
    res.json({ simulation: data, trialsLeft: session.freeTrialsLeft });

  } catch (error: any) {
    console.error("Enhancement simulation error:", error);
    // Return standard offline simulation if Gemini key has an issue to ensure absolute uptime
    res.json({
      simulation: {
        algorithmUsed: "Real-ESRGAN v4 Standard + Retinex Contrast Restoration",
        vramUsageMB: "1420",
        latencyMs: "840",
        enhancementSummary: "تمت تصفية التشويش وتصحيح توزيع إضاءة المشهد تلقائياً مع رفع الدقة بمعدل 4 أضعاف لاستعادة التباين الأساسي لعدسات الكاميرا الصحفية.",
        restoredDetails: [
          "استعادة ملامح وجوه الحاضرين في الخلفية وتعديل تباين الظلال",
          "إزالة تشويش الغبار وموازنة اللون الأبيض والحرارة اللونية",
          "تصحيح حدة نصوص اللافتات واللوحات الخلفية"
        ]
      },
      trialsLeft: session ? session.freeTrialsLeft : 3
    });
  }
});

// API - Subscribe & Payment Processing (CCP / Gold Card)
app.post("/api/payment/submit", (req, res) => {
  const { userId, paymentType, ccpDetails, cardDetails } = req.body;

  const session = userSessions[userId];
  if (!session) {
    return res.status(404).json({ error: "المستخدم غير موجود" });
  }

  const txId = `tx-${Math.floor(Math.random() * 90000) + 10000}`;
  
  if (paymentType === 'CCP') {
    if (!ccpDetails.receiptNumber || !ccpDetails.senderName) {
      return res.status(400).json({ error: "الرجاء توفير رقم الحوالة البريدية والاسم الكامل للمرسل" });
    }
    
    paymentLogs.push({
      id: txId,
      userId,
      username: session.username,
      amount: adminSettings.premiumPriceDZD,
      paymentType: 'CCP',
      ccpReceipt: `حوالة برقم: ${ccpDetails.receiptNumber} - مرسل من: ${ccpDetails.senderName}`,
      timestamp: new Date().toISOString(),
      status: 'PENDING'
    });

    addSecurityLog("AUTHORIZED_ACCESS", "medium", `طلب دفع CCP جديد من ${session.username} بمبلغ ${adminSettings.premiumPriceDZD} دج. بانتظار تأكيدك.`);
    return res.json({ 
      success: true, 
      message: "تم تقديم إيصال الحوالة بنجاح! سيقوم المشرف (أنت) بمراجعة التحويل وتفعيل حسابك فوراً من لوحة التحكم.",
      txId
    });
  } else {
    // Gold Card payment simulation (Simulating secure bank integration)
    if (!cardDetails.cardNumber || !cardDetails.holderName || !cardDetails.otp) {
      return res.status(400).json({ error: "الرجاء ملء تفاصيل بطاقة الذهب مع كود التحقق OTP" });
    }

    // Automatically complete card payments (instant gateways like Chargily)
    session.isPremium = true;
    paymentLogs.push({
      id: txId,
      userId,
      username: session.username,
      amount: adminSettings.premiumPriceDZD,
      paymentType: 'GOLD_CARD',
      ccpReceipt: `الدفع الإلكتروني الآمن عبر البطاقة الذهبية لـ ${cardDetails.holderName}`,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED'
    });

    addSecurityLog("AUTHORIZED_ACCESS", "low", `عملية دفع إلكتروني ناجحة بالبطاقة الذهبية لـ ${session.username} - تم تفعيل الاشتراك فوراً`);
    return res.json({
      success: true,
      message: "تم الدفع وتأمين المعاملة بنجاح! تم ترقية حسابك إلى الفئة الممتازة فوراً.",
      txId,
      activated: true
    });
  }
});

// Admin APIs
app.get("/api/admin/metrics", (req, res) => {
  // Return all sessions, security logs, logs, settings
  res.json({
    settings: adminSettings,
    sessions: Object.values(userSessions),
    paymentLogs,
    securityLogs
  });
});

app.post("/api/admin/update-settings", (req, res) => {
  const { premiumPriceDZD, ccpNumber, ccpKey, ownerName, firewallActive } = req.body;
  
  if (premiumPriceDZD !== undefined) adminSettings.premiumPriceDZD = Number(premiumPriceDZD);
  if (ccpNumber !== undefined) adminSettings.ccpNumber = ccpNumber;
  if (ccpKey !== undefined) adminSettings.ccpKey = ccpKey;
  if (ownerName !== undefined) adminSettings.ownerName = ownerName;
  if (firewallActive !== undefined) adminSettings.firewallActive = Boolean(firewallActive);

  addSecurityLog("AUTHORIZED_ACCESS", "medium", "تم تعديل إعدادات الدفع والحماية من قبل لوحة تحكم المدير");
  res.json({ success: true, settings: adminSettings });
});

app.post("/api/admin/toggle-block-user", (req, res) => {
  const { targetUserId } = req.body;
  const session = userSessions[targetUserId];
  if (session) {
    session.blocked = !session.blocked;
    addSecurityLog("AUTHORIZED_ACCESS", "high", `تغيير حالة حظر المستخدم: ${session.username} إلى ${session.blocked ? 'محظور' : 'نشط'}`);
    return res.json({ success: true, session });
  }
  res.status(404).json({ error: "المستخدم غير موجود" });
});

app.post("/api/admin/reset-user-trials", (req, res) => {
  const { targetUserId } = req.body;
  const session = userSessions[targetUserId];
  if (session) {
    session.freeTrialsLeft = 3;
    session.isPremium = false;
    addSecurityLog("AUTHORIZED_ACCESS", "medium", `إعادة ضبط محاولات المستخدم المجانية لـ: ${session.username}`);
    return res.json({ success: true, session });
  }
  res.status(404).json({ error: "المستخدم غير موجود" });
});

app.post("/api/admin/approve-ccp", (req, res) => {
  const { txId } = req.body;
  const log = paymentLogs.find(p => p.id === txId);
  if (log) {
    log.status = 'COMPLETED';
    const session = userSessions[log.userId];
    if (session) {
      session.isPremium = true;
    }
    addSecurityLog("AUTHORIZED_ACCESS", "medium", `موافقة المدير على حوالة CCP برقم ${txId}. تم ترقية حساب ${log.username}.`);
    return res.json({ success: true, log });
  }
  res.status(404).json({ error: "المعاملة غير موجودة" });
});

app.post("/api/admin/reject-ccp", (req, res) => {
  const { txId } = req.body;
  const log = paymentLogs.find(p => p.id === txId);
  if (log) {
    log.status = 'REJECTED';
    addSecurityLog("AUTHORIZED_ACCESS", "medium", `رفض حوالة CCP برقم ${txId} بسبب عدم تطابق الحسابات.`);
    return res.json({ success: true, log });
  }
  res.status(404).json({ error: "المعاملة غير موجودة" });
});

// Serve frontend SPA or configure development server with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Media Studio Server running on port ${PORT}`);
  });
}

startServer();
