import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK Client
let aiClient: GoogleGenAI | null = null;
function getAI() {
  try {
    if (!aiClient) {
      const key = process.env.GEMINI_API_KEY;
      if (!key || key.trim() === "" || key === "undefined" || key === "null") {
        console.warn("GEMINI_API_KEY is not defined or invalid. Using local simulation engine for AI responses.");
        return null;
      }
      aiClient = new GoogleGenAI({
        apiKey: key
      });
    }
    return aiClient;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI:", err);
    return null;
  }
}

// REST Api endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", industry: "Education & Legal Training", brand: "چتر دانش", time: new Date().toISOString() });
});

// Offline & Simulation Fallback Utility Functions
function getOfflineChatReply(message: string): string {
  const lowerMessage = (message || "").toString().toLowerCase();
  if (lowerMessage.includes("وکالت") || lowerMessage.includes("کارنامه") || lowerMessage.includes("تراز")) {
    return "سلام داوطلب گرامی چتر دانش. در مورد آمادگی آزمون وکالت کانون وکلای دادگستری (مدنی، آدج، تجارت و جزا)، پیشنهاد ویژه کایزن درسی ما این است که مطالعه روزانه کتب قانون صریح و آراء وحدت رویه را در اولویت قرار دهید. طبق استخراج آماری، رفع ضعف در مبحث عقود معین و تملک آپارتمان‌ها تراز شما را با بهبود چشمگیر ۴۰۰ واحدی مواجه خواهد کرد. سوالی در مورد نحوه تحلیل کارنامه‌ها دارید؟";
  } else if (lowerMessage.includes("کایزن") || lowerMessage.includes("برنامه") || lowerMessage.includes("مطالعه") || lowerMessage.includes("اصول فقه")) {
    return "سلام همکار گرامی. برنامه‌ریزی هوشمند مطالعاتی چتر دانش با تلفیق شیفت صبح (قانون‌خوانی متمرکز) و شیفت عصر (تست‌زنی زمان‌دار و بررسی دفترچه تشریحی) فرموله شده است. برای پایداری در درس چالش‌برانگیز اصول فقه، پیشنهاد می‌شود بر مباحث دلالت‌ها، عام و خاص و تعارض ادله متمرکز شوید. آیا مایلید برنامه روزانه شما بازنویسی مجدد شود؟";
  } else if (lowerMessage.includes("قاضی") || lowerMessage.includes("قضاوت") || lowerMessage.includes("سردفتری")) {
    return "در تحلیل آماری لاین‌های حقوقی، آزمون‌های قضاوت و سردفتری جزئیات فراوانی از قوانین خاص از جمله قانون ثبت اسناد و املاک و آیین‌نامه دفاتر را شامل می‌شوند. مربیان چتر دانش توصیه می‌کنند دفترچه شبیه‌سازهای اختصاصی این لاین را به طور مکرر تحلیل کرده و تله‌های تستی قانون مجازات اسلامی بخش تعزیرات را یادداشت نمایید.";
  } else if (lowerMessage.includes("تنبلی") || lowerMessage.includes("خستگی") || lowerMessage.includes("انگیزه")) {
    return "سلام و درود. خستگی ذهنی در فرآیند آمادگی برای آزمون‌های حقوقی امری بسیار طبیعی است. چتر دانش پیشنهاد می‌کند از تکنیک پومودورو درسی (۵۰ دقیقه مطالعه مستمر قوانین حقوقی و ۱۰ دقیقه استراحت متمرکز ذهنی به دور از گوشی) استفاده کنید. این ریتم، مداومت مطالعاتی شما را پایدار می‌سازد.";
  } else {
    return "داوطلب فرزانه چتر دانش، با تشکر از ارتباط شما با مشاور هوشمند هوش مصنوعی. برای تحلیل بهتر روند پیشرفت، تراز آخرین آزمون آزمایشی خود، درصد دروس آسیب‌دیده و نام لاین هدفتان (وکالت، سردفتری یا قضاوت) را ذکر کنید تا رهنمودهای مربی‌گری تخصصی خدمت شما صادر گردد.";
  }
}

function getOfflineGoalInsight(student: any, currentTraz: any, currentPercentage: any, targetTraz: any, targetGrowth: any, latestQuizScore: any) {
  const trazDiff = (targetTraz || 6205) - (currentTraz || 5575);
  let baseLikelihood = 82;
  if (trazDiff > 0) {
    baseLikelihood -= Math.min(60, Math.round(trazDiff / 10));
  }
  
  const targetPercentage = (currentPercentage || 59) + (targetGrowth || 10);
  const quizDiff = (latestQuizScore || 63) - targetPercentage;
  baseLikelihood += Math.min(20, Math.max(-30, Math.round(quizDiff * 1.5)));
  
  const likelihood = Math.min(96, Math.max(12, baseLikelihood));
  
  let text = "";
  let recommendations = [];

  if (likelihood >= 80) {
    text = `سیگنال‌های درخشان و بسیار مثبتی در روند تست‌زنی و ترازهای آزمون خود ثبت کرده‌اید! برآورد بازدهی آخرین تلاش مطالعاتی شما (${latestQuizScore}٪) رشد برجسته‌ای را نسبت به وضعیت پایه (${currentPercentage}٪) نشان می‌دهد. دستیابی به تراز هدف ${targetTraz || 6200} با این مداومت کاملا هموار است؛ مشروط بر اینکه مطالعه قوانین خاص و اصول فقه را با تمرکز روزانه پیش ببرید.`;
    recommendations = [
      "بهینه‌سازی زمان‌بندی مرور خلاصه نویسی‌ها در مبحث عقود دستان.",
      "تثبیت درصد پاسخ‌دهی مبحث صلاحیت دادگاه‌ها در آیین دادرسی مدنی با حل تستهای زمان‌دار.",
      "حفظ پیوستگی استریک مطالعاتی روزانه بدون افت ریتم پومودورویی."
    ];
  } else if (likelihood >= 50) {
    text = `مسیر آماده‌سازی شما امیدبخش است اما برای قبولی قطعی در کانون وکلای دادستری (به ویژه کانون مرکز) و صعود به تراز مطلوب ${targetTraz || 6200}، ارتقای سرعت پاسخ‌گویی به تست‌های سخت اصول فقه و تجارت ضروری است. درصد فعلی تسلط شما (${currentPercentage}٪) نیازمند رشد است. بازدهی کوییزهای اخیر شما (${latestQuizScore}٪) گواه ظرفیت ارتقاء شماست.`;
    recommendations = [
      "رفع نقایص مباحث ارث و تعهدات ثالث حقوق مدنی با قانون‌خوانی مکرر.",
      "حضور فعال در کارگاه مربی‌گری و وبینارهای رفع اشکال کارنامه چتر دانش.",
      "کاهش نمره منفی آزمون با دوری از زدن پاسخ‌های مردد و تست‌های ۵۰-۵0."
    ];
  } else {
    text = `اراده مستحکم شما برای کسب ردیف نخبگان و تراز ممتاز کشوری (${targetTraz || 6200}) قابل تحسین است؛ اما آمارهای تحلیلی نشان می‌دهد که سطح فعلی کوییزها (${latestQuizScore}٪) با هدف گذاری نهایی (${targetPercentage}٪) فاصله دارد. مشاور چتر دانش پیشنهاد می‌کند هدف خود را در فاز اول روی تراز میانی ۵۹۰۰ بگذارید تا پله‌پله و با ثبات بیشتری صعود کنید.`;
    recommendations = [
      "تمرکز بسیار جدی بر خواندن مواد قانون مجازات اسلامی مبخش کلیات و جزای عمومی.",
      "استفاده از کتاب‌های صریح و درسنامه‌های طلایی آزمونی چتر دانش.",
      "افزایش ساعات مطالعه هفتگی به ۴۵ ساعت کامل و ثبت نتایج در دفتر برنامه‌ریزی."
    ];
  }

  return { likelihood, text, recommendations };
}

function getOfflineExamAnalysis(lessons: any[], field: string) {
  const analyzedWeaknesses = [];
  const subjects = lessons || [];

  // Sort ascending by performance percentage to isolate study vulnerabilities
  const weakSubjects = [...subjects].sort((a: any, b: any) => a.percentage - b.percentage).slice(0, 3);

  for (const sub of weakSubjects) {
    let topic = "";
    let rec = "";
    let questions = 40;
    let severity: "critical" | "warning" | "mild" = "warning";

    if (sub.lessonName.includes("مدنی")) {
      topic = "حقوق مدنی (عقود معین، ارث و تعهدات)";
      rec = "قانون‌خوانی فشرده مواد ۱۸۳ تا ۴۵۰؛ بررسی دقیق نظریات مشورتی اداره حقوقی قوه قضاییه و حل پکیج ۵۰ تست شناسنامه‌دار شبیه‌ساز چتر دانش.";
      questions = 50;
      severity = sub.percentage < 35 ? "critical" : "warning";
    } else if (sub.lessonName.includes("دادرسی")) {
      topic = "آیین دادرسی مدنی (صلاحیت‌ها و طرق فوق‌العاده اعتراض)";
      rec = "تسلط بر قانون تشکیل دادگاه‌های عمومی و انقلاب؛ کدگذاری فواصل ابلاغ تا واخواهی و مواعد قانونی تجدیدنظرخواهی با پایش ۶۵ تست.";
      questions = 65;
      severity = sub.percentage < 35 ? "critical" : "warning";
    } else if (sub.lessonName.includes("تجارت") || sub.lessonName.includes("فقه") || sub.lessonName.includes("خاص")) {
      topic = "قوانین خاص ثبتی و اصول فقه مبحث دلالت‌ها";
      rec = "فرموله‌سازی تعارض ادله و قواعد اصولی از کتب شرح طلایی کایزن درسی چتر دانش به همراه رفع عیوب تله‌های تستی تجارت اسناد براتی.";
      questions = 45;
      severity = "warning";
    } else {
      topic = "قانون مجازات اسلامی بخش تعزیرات و جزای اختصاصی";
      rec = "بررسی ۳۰ تست منتخب شبیه‌ساز؛ تفکیک عناصر مادی و معنوی جرایم علیه اموال و مالکیت و یادداشت‌برداری مغایرت‌ها.";
      questions = 30;
      severity = "mild";
    }

    analyzedWeaknesses.push({
      topic,
      subject: sub.lessonName,
      percentage: sub.percentage,
      recommendation: rec,
      questionsCount: questions,
      severity
    });
  }

  const nextTraz = Math.min(8000, Math.max(4000, Math.floor(
    (subjects.reduce((acc: number, cur: any) => acc + cur.percentage, 0) / (subjects.length || 1)) * 50 + 3200
  )));

  const totalWrong = subjects.reduce((sum: number, s: any) => sum + (s.wrong || 0), 0);
  const totalCorrect = subjects.reduce((sum: number, s: any) => sum + (s.correct || 0), 0);
  const totalEmpty = subjects.reduce((sum: number, s: any) => sum + (s.empty || 0), 0);
  const totalQuestions = totalWrong + totalCorrect + totalEmpty || 1;

  const wrongRatio = totalWrong / totalQuestions;
  const emptyRatio = totalEmpty / totalQuestions;
  const simulatedStressLevel = Math.min(95, Math.max(15, Math.floor((wrongRatio * 0.75 + emptyRatio * 0.25) * 100 + 10)));

  let simulatedStressLabel: "بحرانی" | "متوسط" | "سالم" | "خفیف" = "سالم";
  let simulatedTechnicalDetail = "";
  if (simulatedStressLevel > 70) {
    simulatedStressLabel = "بحرانی";
    simulatedTechnicalDetail = "ریسک بالای استرس آزمون و افت شدید تمرکز ناشی از مواجهه با تست‌های دشوار؛ ریتم ثبات تمرکز مختل شده و نمرات منفی داوطلب افزایش یافته است.";
  } else if (simulatedStressLevel > 45) {
    simulatedStressLabel = "متوسط";
    simulatedTechnicalDetail = "نوسان تمرکز در زمان خستگی مکرر شیفت تست‌زنی تفصیلی؛ داوطلب روی سوالات دارای پاسخ غلط زمان بسیار زیادی را صرف می‌کند.";
  } else if (simulatedStressLevel > 25) {
    simulatedStressLabel = "خفیف";
    simulatedTechnicalDetail = "وضعیت روحی و بهداشت ذهنی مناسب؛ نوسان اندک در تست‌زنی آیین دادرسی ناشی از تعجیل در تله‌های تستی پایانی مشاهده گردید.";
  } else {
    simulatedStressLabel = "سالم";
    simulatedTechnicalDetail = "تعادل مطالعاتی پایدار؛ بهره‌وری و آمادگی کامل بدون فرسودگی ذهنی؛ داوطلب ریتم مطالعه و آرامش خود را به طور منظم حفظ کرده است.";
  }

  const simAvgResponseTimeWrong = Math.round(55 + wrongRatio * 40);
  const simAvgResponseTimeCorrect = Math.round(40 + (1 - wrongRatio) * 10);
  const simConsecutiveErrors = Math.min(10, Math.floor(wrongRatio * 15 + 1));

  return {
    weaknesses: analyzedWeaknesses,
    psychological: {
      pattern: simulatedStressLevel > 60 ? "فرسودگی تمرکزی همراه با وسواس انتخاب پاسخ غلط به سوالات شبیه‌ساز" : "نوسان گذرا در آرامش مطالعاتی در ساعات فرسودگی ذهنی",
      description: `داوطلب محترم با میانگین رشد علمی مطلوب پیش رفته است اما اضطراب آزمون آزمایشی معادل ${simulatedStressLevel}٪ بازدهی تست‌زنی را تحت‌تاثیر قرار داده است.`,
      correctToWrongRate: Math.max(12, Math.round(wrongRatio * 100)),
      suggestion: simulatedStressLevel > 60 
        ? "استفاده از شگرد حذف گزینه‌های نادرست و مدیریت زمان تستی؛ استراحت ۳۰ دقیقه‌ای در میانه پومودوروهای درسی جهت ریکاوری سلولهای تمرکزی مغز پیشنهاد می‌شود." 
        : "پیاده‌سازی چرخه تست‌های زمان‌دار کم‌فشار هفتگی به همراه تکنیک‌های آرام‌سازی ذهنی پیش از آزمون.",
      cardColor: simulatedStressLevel > 70 ? "red" : simulatedStressLevel > 45 ? "orange" : simulatedStressLevel > 25 ? "amber" : "blue",
      stressLevel: simulatedStressLevel,
      stressAnalysis: {
        avgResponseTimeWrong: simAvgResponseTimeWrong,
        avgResponseTimeCorrect: simAvgResponseTimeCorrect,
        consecutiveErrorsCount: simConsecutiveErrors,
        stressLabel: simulatedStressLabel,
        technicalDetail: simulatedTechnicalDetail
      }
    },
    remedialPlan: [
      { day: "شنبه", morningPlan: "قانون‌خواهی فشرده فصول ارث و وصیت حقوق مدنی به همراه کتب طلایی چتر دانش", afternoonPlan: "حل ۴۰ تست شبیه‌ساز کانون وکلا و بررسی پاسخنامه تشریحی", totalQuestions: 40 },
      { day: "یکشنبه", morningPlan: "مطالعه مبحث صلاحیت و احکام عمومی آیین دادرسی مدنی", afternoonPlan: "کارگاه مشاوره کایزن و عارضه‌یابی سوالات غلط آزمون گذشته", totalQuestions: 30 },
      { day: "دوشنبه", morningPlan: "تسلط بر قوانین خاص ثبتی و جزای عمومی کانون جدید حقوقی", afternoonPlan: "پایش آزمون دوره‌ای مبحث معاضدت قضایی", totalQuestions: 35 },
      { day: "سه‌شنبه", morningPlan: "اصول فقه و اصول لفظی مباحث دلالت، عام و خاص و مطلق و مقید", afternoonPlan: "تمرین تست‌های تالیفی و خروج از تله‌های تستی اساتید چتر دانش", totalQuestions: 45 },
      { day: "چهارشنبه", morningPlan: "حقوق تجارت مبانی اسناد براتی و ورشکستگی شرکت‌های سهامی", afternoonPlan: "شبیه‌سازی کامل یک دفترچه جامع آزمون وکالت در زمان استاندارد کانون", totalQuestions: 50 },
      { day: "پنجشنبه", morningPlan: "مرور سراسری دست‌نویس‌ها، خلاصه‌نویسی قوانین خاص آسیب‌دیده", afternoonPlan: "جلسه آنلاین با مشاور علمی ارشد چتر دانش جهت بهسازی", totalQuestions: 20 },
      { day: "جمعه", morningPlan: "بررسی تمام ترازها و گزارش‌های ممیزی والدین در درگاه لوکال", afternoonPlan: "استراحت کامل علمی، ریکاوری بهداشت روحی و خودتحلیلی کایزن عالی", totalQuestions: 15 }
    ],
    estimatedNextTraz: nextTraz + 170
  };
}

// Endpoint for motivational messages / business quotes
app.get("/api/motivational", async (req, res) => {
  const quotes = [
    "اعتبار چتر دانش در طول سالیان، حاصل تلاش‌های خستگی‌ناپذیر داوطلبانی است که امروز وکلای برجسته این سرزمین هستند. به قدرت اراده خود باور داشته باشید!",
    "تلاش هرروزه شما در خواندن دقیق مواد قانونی و تحلیل موشکافانه تله‌های تستی، آجر به آجر بنای پیروزی بزرگ شما در آزمون کانون وکلا را خواهد ساخت.",
    "در مسیر سنگین آزمون‌های حقوقی، هر کارنامه آزمایشی چراغ راهنماییست برای مربی‌گری کایزن و کمال مستمر مطالعاتی. شجاعانه پیش بروید!",
    "تسلط بر اصول فقه و ظرایف حقوق مدنی حاصل ممارست است نه معجزه. شما شایستگی نشستن بر کرسی والای وکالت دادگستری را دارید. پرانرژی ادامه دهید!",
    "موفقیت در کنکور وکالت زمانی حاصل می‌شود که استریک طلایی پومودورویی روزانه خود را فراتر از بهانه‌ها تکرار کنید. با همکارانتان در آینده قرار ملاقات بگذارید."
  ];

  try {
    const ai = getAI();
    if (!ai || !ai.models || typeof ai.models.generateContent !== "function") {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      return res.json({ quote: quotes[randomIndex] });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "یک جمله انگیزشی، خلاقانه، الهام‌بخش، علمی و متعهدانه مخصوص داوطلبان کنکورهای حقوقی سخت اعم از آزمون وکالت کانون وکلا، سردفتری و قضاوت برای نصب در بالای داشبورد آموزشی موسسه 'چتر دانش' به زبان فارسی تفصیلی شیوا بنویس بدون هیچ آیکون اضافه یا پیشوند و پسوند.",
    });
    return res.json({ quote: response.text?.trim() || quotes[Math.floor(Math.random() * quotes.length)] });
  } catch (error: any) {
    console.warn("Error generating legal study quote with Gemini (Using offline fallback):", error);
    const randomIndex = Math.floor(Math.random() * quotes.length);
    res.json({ quote: quotes[randomIndex] });
  }
});

// Endpoint for AI business & technical consulting chat
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  try {
    const ai = getAI();
    if (!ai || !ai.models || typeof ai.models.generateContent !== "function") {
      return res.json({ reply: getOfflineChatReply(message) });
    }

    // Map history elements into Gemini parts format
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    formattedHistory.unshift({
      role: "user",
      parts: [{ text: "سیستم مشخصات: شما 'دکتر مهدوی'، مشاور ارشد علمی، آسیب‌شناس آموزشی و مربی حقوقی مجرب موسسه 'چتر دانش' هستید. شما فردی دانا، دلسوز، سرشار از تخصص و تسلط بر کتب طلایی، آراء وحدت رویه، عقود مدنی، اصطلاحات اصول فقه و فرمول کایزن تراز هستید. به زبان فارسی شیوا، صمیمی، مقتدر و فوق‌العاده تکنیکی پاسخ دهید. پاسخ‌ها خلاصه (زیر ۳ پاراگراف) متولد شوند و فاقد فرمت‌های روده درازی باشند." }]
    });

    formattedHistory.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedHistory,
    });

    return res.json({ reply: response.text?.trim() || getOfflineChatReply(message) });
  } catch (error: any) {
    console.warn("Error in Chatre Danesh chat with Gemini (Using offline fallback):", error);
    res.json({ reply: getOfflineChatReply(message) });
  }
});

// Endpoint to estimate goal likelihood
app.post("/api/goal-insight", async (req, res) => {
  const { 
    student, 
    currentTraz, 
    currentPercentage, 
    targetTraz, 
    targetGrowth, 
    latestQuizScore 
  } = req.body;
  
  try {
    const fieldName = student?.field === "corsets" ? "وکالت (کانون وکلا)" : student?.field === "disposables" ? "سردفتری اسناد رسمی" : "قضاوت قوه قضاییه";
    const targetPercentage = (currentPercentage || 59) + (targetGrowth || 10);

    const ai = getAI();
    if (!ai || !ai.models || typeof ai.models.generateContent !== "function") {
      return res.json(getOfflineGoalInsight(student, currentTraz, currentPercentage, targetTraz, targetGrowth, latestQuizScore));
    }

    const prompt = `شما یک مشاور ارشد تحصیلی، ارزیاب ترازهای علمی و طراح کایزن درگاه آموزشی عالی موسسه "چتر دانش" (سامانه هوشمند پایش اهداف داوطلبان آزمون وکالت) هستید.
امکانات و اهداف تحصیلی دانشجو به شرح زیر است:
- نام و دوره: ${student?.name || "داوطلب فرضی"} - لاین فعلی ${student?.grade || ""} لاین تخصصی حقوقی ${fieldName}
- تراز آزمون تستی فعلی داوطلب در چتر دانش: ${currentTraz || 5575}
- تراز هدف‌گذاری شده کانون وکلا: ${targetTraz || 6200}
- درصد محصولات تستی پاسخ صحیح فعلی: ${currentPercentage || 59}٪
- راندمان تست‌زنی هدف نهایی: ${targetPercentage}٪ (شامل بازدهی قبلی به همراه بهبود بازدهی هدف ${targetGrowth || 10}٪)
- نمره آخرین کوییز موضوعی برون‌مدرسه داوطلب: ${latestQuizScore || 63}٪
- روزهای پیوسته ممارست و خواندن مواد قانون: ۱۴ روز متوالی بدون وقفه مطالعاتی (استریک قوی)

یک پیش‌بینی مقتدرانه، مشحون از عزم، صمیمی، تکنیکی و مربی‌گری به بازار حقوقی به زبان فارسی روان درباره "شانس واقعی داوطلب در ارتقای تراز کل به شاخص هدف و بهداشت تمرکز در برابر تله‌های سخت طراحان کنکور وکالت" آماده کنید. نقاط قوت و آسیب‌های حقوق مدنی و آیین دادرسی را پوشش دهید.

پاسخ را دقیقاً در قالب فرمت JSON زیر بدون تگ‌های خارجی تحویل دهید:
{
  "likelihood": 72, // یک عدد صحیح بین ۱۰ تا ۹۸ نشان‌دهنده درصد شانس رسیدن به تراز هدف
  "text": "تحلیل صمیمی، ارزیابی بهداشت ذهن داوطلب، فرمول تلاش و مربی‌گری حقوقی در ۳ الی ۴ جمله فارسی ترغیب‌کننده و معمارانه",
  "recommendations": [
    "توصیه کاربردی ۱ جهت رفع تله تستی دروس آسیب دیده و ارتقای احتمال قبولی در کانون سنتر",
    "توصیه کاربردی ۲ جهت بهینه‌سازی کایزن مطالعاتی درسنامه گام به گام چتر دانش",
    "توصیه کاربردی ۳ درباره مانیتورینگ ترازهای رقبا در آزمون جامع خرداد"
  ]
}

فقط پاسخ خام JSON را بدون عبارت markdown مانند \`\`\`json برگردانید.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            likelihood: {
              type: Type.INTEGER,
              description: "The calculated percentage chance of hitting the educational goals, integer 10 to 98."
            },
            text: {
              type: Type.STRING,
              description: "Warm, motivational and technical evaluation paragraph in Persian."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 expert advice points in Persian."
            }
          },
          required: ["likelihood", "text", "recommendations"]
        }
      }
    });

    const textOutput = response.text?.trim() || "{}";
    const cleanedText = textOutput.replace(/```json/gi, "").replace(/```/g, "").trim();
    const resultJson = JSON.parse(cleanedText);
    return res.json(resultJson);

  } catch (error: any) {
    console.warn("Error generating Chatr-e Danesh goal insights with Gemini (Using offline fallback):", error);
    return res.json(getOfflineGoalInsight(student, currentTraz, currentPercentage, targetTraz, targetGrowth, latestQuizScore));
  }
});

// Endpoint for intelligent exam quality analysis
app.post("/api/analyze-exam", async (req, res) => {
  const { lessons, field } = req.body;
  
  try {
    const ai = getAI();
    if (!ai || !ai.models || typeof ai.models.generateContent !== "function") {
      return res.json(getOfflineExamAnalysis(lessons, field));
    }

    const prompt = `یک کارنامه آزمون آزمایشی داوطلب کنکور حقوقی چتر دانش با متغیرهای لاین تخصصی '${field}' دریافت شده است که آمارهای ممیزی پاسخ‌دهی به قرار زیر است:
${JSON.stringify(lessons, null, 2)}

لطفا یک تحلیل تخصصی مربی‌گری، روانشناسی آزمون، عارضه‌یابی درصد ممیزی‌ها به فرمت JSON دقیقا با ساختار زیر تهیه کنید. صمیمی، فنی، بر اساس متدهای پیشرفته کایزن تحصیلی چتر دانش شامل حقوق مدنی، تجارت، اصول فقه و آیین دادرسی مدنی باشد. به زبان فارسی شیوا پاسخ دهید:
{
  "weaknesses": [
    {
      "topic": "نام مبحث قانونی آسیب‌دیده با جزئیات کامل (مثلاً مسئولیت قهری، حق شفعه، عام و خاص)",
      "subject": "نام درس تخصصی آسیب‌دیده مربوطه",
      "percentage": 30, // درصد پاسخگویی درس
      "recommendation": "پیشنهادی جامع و دلسوزانه برای رفع تله تستی، منبع مطالعاتی از کتب چتر دانش و رفرنس قانون صریح",
      "questionsCount": تعداد تست تمرینی شناسنامه‌دار پیشنهادی برای غلبه بر این چالش تستی ترجیحاً بین ۳۰ تا ۷۰ عدد,
      "severity": "critical" یا "warning" یا "mild"
    }
  ],
  "psychological": {
    "pattern": "نام الگوی کاهش تمرکز ذهن داوطلب (مثلاً فرسودگی توجه در دور آخر تست‌زنی، بیش‌تفکری روی گزینه‌های غلط)",
    "description": "تحلیل روانشناختی و ریتم مطالعاتی رفتار داوطلب در ۲ جمله صمیمانه و تخصصی",
    "correctToWrongRate": درصد میانگین پاسخهای غلط به کل تستها مثلا ۴۲,
    "suggestion": "پیشنهاد مربی مشاور برای مهار استرس آزمون، تغذیه تمرکز و مانیتور بهتر رقبا در ماراتون تستی",
    "cardColor": "red" یا "orange" یا "amber" یا "blue",
    "stressLevel": عدد بین ۰ تا ۱۰۰ نشان دهنده میزان استرس ذهن، فرسودگی توجه و اضطراب داوطلب بر اساس توالی خطاهای پاسخی,
    "stressAnalysis": {
      "avgResponseTimeWrong": متوسط زمان هدررفته روی تست‌های دارای پاسخ غلط به ثانیه، عددی بین ۵۰ تا ۹۰ ثانیه,
      "avgResponseTimeCorrect": متوسط زمان ثبت پاسخ صحیح هر تست در آزمون به ثانیه، عددی بین ۳۰ تا ۶۰ ثانیه,
      "consecutiveErrorsCount": تخمین و شمارش توالی خطاهای همگون ناشی از فرسودگی توجه، بین ۱ تا ۱۰,
      "stressLabel": "بحرانی" یا "متوسط" یا "خفیف" یا "سالم",
      "technicalDetail": "توضیح فنی کوتاه ۲ جمله‌ای فارسی مربی علمی درباره عارضه استرس روی غشای تمرکزی داوطلب و پیامد آن روی آزمون جامع مدنی و اصول فقه"
    }
  },
  "remedialPlan": [
    {
      "day": "نام روز به ترتیب از شنبه تا جمعه",
      "morningPlan": "برنامه قانون‌خوانی صریح و خلاصه مرورها شیفت صبح",
      "afternoonPlan": "برنامه حل تست زمان‌دار جامع و تحلیل پاسخنامه تشریحی شیفت عصر",
      "totalQuestions": تعداد تست هدف تحلیلی و کایزنی آن روز، مثلا ۳۵
    }
  ],
  "estimatedNextTraz": تراز تخمینی دور ممیزی بعدی داوطلب که عددی بین ۴۰۰۰ تا ۸۵۰۰ بر اساس آمارهای بهبود یافته بالا باشد
}

فقط کدهای خام JSON را بدون عبارت markdown مانند \`\`\`json برگردانید.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const textOutput = response.text?.trim() || "{}";
    const cleanedText = textOutput.replace(/```json/gi, "").replace(/```/g, "").trim();
    const resultJson = JSON.parse(cleanedText);
    return res.json(resultJson);
  } catch (error: any) {
    console.warn("Error analyzing Chatre Danesh student operations with Gemini (Using offline fallback):", error);
    return res.json(getOfflineExamAnalysis(lessons, field));
  }
});

// Start express server configuration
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
    console.log(`Chatr-e Danesh full-stack high-performance BI engine running on port ${PORT}`);
  });
}

startServer();
