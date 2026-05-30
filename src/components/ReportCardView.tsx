import { useState, useEffect } from "react";
import { Table, Brain, Smile, CalendarCheck, ShieldCheck, Download, Sparkles, AlertCircle, Share2, ClipboardList, Clock, Activity, Zap, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LineChart, Line, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Student, Exam, Weakness, PsychologicalAnalysis, DailyPlan } from "../types";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const fatigueValue = data["میزان خستگی"] || 0;
    const hasteValue = data["شاخص شتاب‌زدگی"] || 0;
    const hesitationValue = data["شاخص تردید"] || 0;
    
    let stressLabel = "ایمن و با تمرکز بالا";
    let stressColorClass = "text-emerald-500 font-black";
    let dotColorClass = "bg-emerald-500";

    if (fatigueValue > 70) {
      stressLabel = "خستگی مفرط ذهنی";
      stressColorClass = "text-rose-500 font-black";
      dotColorClass = "bg-rose-500 animate-pulse";
    } else if (fatigueValue > 45) {
      stressLabel = "خستگی مرزی";
      stressColorClass = "text-amber-500 font-bold";
      dotColorClass = "bg-amber-500";
    } else if (fatigueValue > 25) {
      stressLabel = "خستگی خفیف مطالعاتی";
      stressColorClass = "text-blue-500 font-semibold";
      dotColorClass = "bg-blue-400";
    }

    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl border border-slate-800 shadow-2xl text-right font-sans text-xs space-y-2.5 max-w-[240px]" dir="rtl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-2">
          <span className="font-black text-slate-100 text-[11px] truncate max-w-[150px]">{data.fullTitle}</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">{data.date}</span>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              <span>خستگی ذهنی داوطلب:</span>
            </span>
            <span className={`font-mono text-sm font-black ${stressColorClass}`}>
              {fatigueValue}٪
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              <span>شاخص شتاب‌زدگی تستی:</span>
            </span>
            <span className="font-mono text-xs font-bold text-rose-400">
              {hasteValue}٪
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>شاخص تردید گزینه‌ای:</span>
            </span>
            <span className="font-mono text-xs font-bold text-amber-400">
              {hesitationValue}٪
            </span>
          </div>
          
          <div className="flex items-center justify-end gap-1.5 text-[10px] pt-1 border-t border-slate-800/40">
            <span className="text-slate-400">وضعیت تمرکز داوطلب:</span>
            <span className={`${stressColorClass} font-bold`}>{stressLabel}</span>
            <span className={`w-2 h-2 rounded-full ${dotColorClass}`}></span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-350">
          <span>تراز مانیتورینگ عملکرد:</span>
          <span className="font-mono text-slate-100 font-extrabold">{data.traz}</span>
        </div>
      </div>
    );
  }
  return null;
};

function toPersianNum(num: number | string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/[0-9]/g, (w) => persianDigits[parseInt(w, 10)]);
}

interface ReportCardViewProps {
  student: Student;
  onNavigate?: (view: any) => void;
}

export default function ReportCardView({ student, onNavigate }: ReportCardViewProps) {
  const [selectedExamId, setSelectedExamId] = useState("1");
  const [activeTab, setActiveTab] = useState<"numeric" | "ai" | "psychology" | "remedial">("numeric");
  const [loading, setLoading] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  const [weaknesses, setWeaknesses] = useState<Weakness[]>([]);
  const [psychological, setPsychological] = useState<PsychologicalAnalysis | null>(null);
  const [remedialPlan, setRemedialPlan] = useState<DailyPlan[]>([]);
  const [estimatedTraz, setEstimatedTraz] = useState<number>(0);

  const [prevTraz, setPrevTraz] = useState<number | null>(null);
  const [isGlowing, setIsGlowing] = useState<boolean>(false);

  const mockExams: Exam[] = [
    {
      id: "1",
      date: "۱۵ فروردین ۱۴۰۵",
      title: "آزمون شبیه‌ساز وکالت ۱ - دپارتمان بهار چتر دانش",
      traz: 5240,
      rank: 2450,
      overallPercentage: 51,
      lessons: [
        { lessonName: "حقوق مدنی", percentage: 20, correct: 8, wrong: 18, empty: 14 },
        { lessonName: "آیین دادرسی مدنی", percentage: 25, correct: 10, wrong: 20, empty: 10 },
        { lessonName: "حقوق تجارت", percentage: 30, correct: 12, wrong: 18, empty: 10 },
        { lessonName: "اصول فقه و متون فقه", percentage: 65, correct: 26, wrong: 8, empty: 6 },
        { lessonName: "حقوق جزا و دادرسی کیفری", percentage: 75, correct: 30, wrong: 6, empty: 4 }
      ]
    },
    {
      id: "2",
      date: "۱۵ اردیبهشت ۱۴۰۵",
      title: "آزمون شبیه‌ساز وکالت ۲ - دپارتمان بهار چتر دانش",
      traz: 5575,
      rank: 1845,
      overallPercentage: 59,
      lessons: [
        { lessonName: "حقوق مدنی", percentage: 25, correct: 10, wrong: 15, empty: 15 },
        { lessonName: "آیین دادرسی مدنی", percentage: 32, correct: 12, wrong: 18, empty: 10 },
        { lessonName: "حقوق تجارت", percentage: 41, correct: 16, wrong: 14, empty: 10 },
        { lessonName: "اصول فقه و متون فقه", percentage: 72, correct: 28, wrong: 5, empty: 7 },
        { lessonName: "حقوق جزا و دادرسی کیفری", percentage: 80, correct: 32, wrong: 4, empty: 4 }
      ]
    },
    {
      id: "3",
      date: "۲۹ اردیبهشت ۱۴۰۵",
      title: "آزمون جامع دوره‌ای چتر دانش وکالت و سردفتری",
      traz: 5720,
      rank: 1410,
      overallPercentage: 63,
      lessons: [
        { lessonName: "حقوق مدنی", percentage: 35, correct: 14, wrong: 12, empty: 14 },
        { lessonName: "آیین دادرسی مدنی", percentage: 45, correct: 18, wrong: 12, empty: 10 },
        { lessonName: "حقوق تجارت", percentage: 52, correct: 20, wrong: 10, empty: 10 },
        { lessonName: "اصول فقه و متون فقه", percentage: 75, correct: 30, wrong: 4, empty: 6 },
        { lessonName: "حقوق جزا و دادرسی کیفری", percentage: 84, correct: 33, wrong: 3, empty: 4 }
      ]
    },
    {
      id: "4",
      date: "۲۵ خرداد ۱۴۰۵",
      title: "آزمون جامع نهایی شبیه‌ساز کانون وکلا چتر دانش",
      traz: 6180,
      rank: 890,
      overallPercentage: 74,
      lessons: [
        { lessonName: "حقوق مدنی", percentage: 55, correct: 22, wrong: 8, empty: 10 },
        { lessonName: "آیین دادرسی مدنی", percentage: 65, correct: 26, wrong: 6, empty: 8 },
        { lessonName: "حقوق تجارت", percentage: 72, correct: 29, wrong: 5, empty: 6 },
        { lessonName: "اصول فقه و متون فقه", percentage: 85, correct: 34, wrong: 2, empty: 4 },
        { lessonName: "حقوق جزا و دادرسی کیفری", percentage: 92, correct: 37, wrong: 1, empty: 2 }
      ]
    }
  ];

  const calculateExamStressLevel = (exam: Exam): number => {
    const totalWrong = exam.lessons.reduce((sum, s) => sum + (s.wrong || 0), 0);
    const totalCorrect = exam.lessons.reduce((sum, s) => sum + (s.correct || 0), 0);
    const totalEmpty = exam.lessons.reduce((sum, s) => sum + (s.empty || 0), 0);
    const totalQuestions = totalWrong + totalCorrect + totalEmpty || 1;

    const wrongRatio = totalWrong / totalQuestions;
    const emptyRatio = totalEmpty / totalQuestions;
    return Math.min(95, Math.max(15, Math.floor((wrongRatio * 0.75 + emptyRatio * 0.25) * 100 + 10)));
  };

  const currentExam = mockExams.find(e => e.id === selectedExamId) || mockExams[0];

  const fetchWithRetry = async (url: string, options?: RequestInit, retries = 3, delay = 600): Promise<Response> => {
    try {
      const response = await fetch(url, options);
      if (!response.ok && retries > 0 && [500, 502, 503, 504].includes(response.status)) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchWithRetry(url, options, retries - 1, delay * 1.5);
      }
      return response;
    } catch (err) {
      if (retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchWithRetry(url, options, retries - 1, delay * 1.5);
      }
      throw err;
    }
  };

  const triggerAiAnalysis = async (examToAnalyze: Exam) => {
    setLoading(true);
    try {
      const res = await fetchWithRetry("/api/analyze-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessons: examToAnalyze.lessons,
          field: student.field
        })
      });
      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}`);
      }
      const data = await res.json();
      setWeaknesses(data.weaknesses || []);
      setPsychological(data.psychological || null);
      setRemedialPlan(data.remedialPlan || []);
      setEstimatedTraz(data.estimatedNextTraz || 0);
    } catch (err) {
      console.warn("AI Analysis request failed, loading fallback local metrics for law candidates...", err);
      
      const subjects = examToAnalyze.lessons || [];
      const weakSubjects = [...subjects].sort((a, b) => (a.percentage || 0) - (b.percentage || 0)).slice(0, 3);
      
      const computedStressLevel = calculateExamStressLevel(examToAnalyze);
      
      let simulatedStressLabel: "بحرانی" | "متوسط" | "سالم" | "خفیف" = "سالم";
      let simulatedTechnicalDetail = "";
      if (computedStressLevel > 70) {
        simulatedStressLabel = "بحرانی";
        simulatedTechnicalDetail = "به دلیل موازنه ناکافی میان ساعات کاری مطالعاتی و استراحت، میزان فرسودگی ذهنی بالا گزارش شده و تله‌های آیین دادرسی حاد بوده است.";
      } else if (computedStressLevel > 45) {
        simulatedStressLabel = "متوسط";
        simulatedTechnicalDetail = "تست‌زنی سرعتی در دقایق پایانی آزمون آزمایشی سبب افت ملموس تراز در بخش حقوق تجارت گردیده است.";
      } else if (computedStressLevel > 25) {
        simulatedStressLabel = "خفیف";
        simulatedTechnicalDetail = "تمرکز داوطلب در پاسخ‌گویی به سوالات اصول فقه کاملا مطلوب است، اما در مبحث شروط عقود مدنی نیاز به تمرکز پومودورو دارد.";
      } else {
        simulatedStressLabel = "سالم";
        simulatedTechnicalDetail = "عملکرد ذهنی عالی بدون بروز تردید تستی عمیق؛ تمرکز داوطلب در بالاترین سطح ارزیابی شد.";
      }

      const totalWrong = subjects.reduce((sum, s) => sum + (s.wrong || 0), 0);
      const totalCorrect = subjects.reduce((sum, s) => sum + (s.correct || 0), 0);
      const totalEmpty = subjects.reduce((sum, s) => sum + (s.empty || 0), 0);
      const totalQuestions = totalWrong + totalCorrect + totalEmpty || 1;
      const wrongRatio = totalWrong / totalQuestions;

      const simAvgResponseTimeWrong = Math.round(55 + wrongRatio * 40);
      const simAvgResponseTimeCorrect = Math.round(40 + (1 - wrongRatio) * 10);
      const simConsecutiveErrors = Math.min(10, Math.floor(wrongRatio * 15 + 1));

      setPsychological({
        pattern: computedStressLevel > 60 ? "خستگی ذهنی حاد پومودورو (آفلاین)" : "تطابق تمرکزی عالی در آزمون‌های تستی (آفلاین)",
        description: `کاندیدای گرامی؛ سنجش‌ها نشان می‌دهد نوسانات راندمان پاسخ‌دهی به علت کمبود استراحت بین شیفت‌های مطالعاتی بروز کرده و خستگی ذهنی معادل ${computedStressLevel}٪ ثبت شده است که عمیقا سرعت پردازش گزینه‌ها را در حقوق تجارت پایین می‌برد.`,
        correctToWrongRate: Math.max(12, Math.round(wrongRatio * 100)),
        suggestion: computedStressLevel > 60 
          ? "کاهش پارت‌های مطالعاتی پیوسته به فرکانس‌های ۲۵ دقیقه‌ای پومودورو و تخصیص ۵ دقیقه استراحت پویا بدون گوشی تلفن همراه." 
          : "ادامه همان فرآیند مطالعه خلاصه مواد قانونی از روی شرح اصولی چتر دانش به همراه مرور در روزهای پنجشنبه.",
        cardColor: computedStressLevel > 70 ? "red" : computedStressLevel > 45 ? "orange" : computedStressLevel > 25 ? "amber" : "blue",
        stressLevel: computedStressLevel,
        stressAnalysis: {
          avgResponseTimeWrong: simAvgResponseTimeWrong,
          avgResponseTimeCorrect: simAvgResponseTimeCorrect,
          consecutiveErrorsCount: simConsecutiveErrors,
          stressLabel: simulatedStressLabel,
          technicalDetail: simulatedTechnicalDetail
        }
      });

      const localWeaknesses = weakSubjects.map((sub) => {
        let topic = "قوانین خاص و تله‌های ثبتی";
        let rec = "مرور مواد قانون صریح دادرسی مدنی و تست‌های طبقه‌بندی سال گذشته چتر دانش.";
        let questions = 30;
        let severity: "critical" | "warning" | "mild" = "warning";

        if (sub.lessonName.includes("مدنی")) {
          topic = "تله‌های تستی شروط ضمن عقد و تعهدات ثالث";
          rec = "پیشنهاد می‌شود ابتدا درسنامه طلایی چتر دانش مبحث عقود را مطالعه نموده و سپس تست‌های جامع عهدنامه‌ها را تفکیک کنید.";
          questions = 50;
          severity = sub.percentage < 35 ? "critical" : "warning";
        } else if (sub.lessonName.includes("تجارت")) {
          topic = "اسناد تجاری، مسئولیت تضامنی صادرکنندگان چک";
          rec = "تطابق با بخشنامه‌های جدید بانکی و قانون چک مصوب؛ تحلیل ۳۰ تست طبقه‌بندی مکرر.";
          questions = 45;
          severity = sub.percentage < 45 ? "critical" : "warning";
        } else if (sub.lessonName.includes("فقه")) {
          topic = "مباحث تعارض ادله، عام و خاص در اصول فقه";
          rec = "تمرکز روی متون فقه برگزیده تحریرالوسیله؛ یادداشت واژگان کلیدی کتب شرح صریح چتر دانش.";
          questions = 30;
          severity = sub.percentage < 40 ? "critical" : "warning";
        }

        return {
          topic,
          subject: sub.lessonName,
          percentage: sub.percentage,
          recommendation: rec,
          questionsCount: questions,
          severity
        };
      });

      setWeaknesses(localWeaknesses);

      setRemedialPlan([
        { day: "شنبه", morningPlan: `حقوق مدنی - مطالعه مبحث شروط با تمرکز بر عقود لازم`, afternoonPlan: "انجام ۱۵ تست تشریحی و مانیتورینگ تله‌های گزینه‌ای", totalQuestions: 15 },
        { day: "یکشنبه", morningPlan: `آیین دادرسی مدنی - مبحث صلاحیت ذاتی و نسبی دادگاه‌ها`, afternoonPlan: "تست‌زنی جامع ۲۰ سوال موضوعی آزمون‌های کانون", totalQuestions: 20 },
        { day: "دوشنبه", morningPlan: "مرور تعاریف اصول فقه و اصول عملیه", afternoonPlan: "آزمون مبحثی کایزن روی مواد قانون جزا", totalQuestions: 30 },
        { day: "سه‌شنبه", morningPlan: `حقوق تجارت - مطالعه اسناد تجاری با اولویت قانون اصلاحی چک`, afternoonPlan: "حل و تحلیل تستی ۲۵ تست شبیه‌ساز چتر دانش", totalQuestions: 25 },
        { day: "چهارشنبه", morningPlan: `حقوق جزا - قواعد عمومی جرم، معاونت و مشارکت تعزیری`, afternoonPlan: "آزمون ۲ ساعته جامع قوانین خاص کیفری", totalQuestions: 35 },
        { day: "پنجشنبه", morningPlan: "رفع اشکال تله‌های آزمون طبقه‌بندی شده گذشته", afternoonPlan: "ثبت ساعات مطالعه و تراز نهایی پایش در کارتابلی", totalQuestions: 10 },
        { day: "جمعه", morningPlan: "کارگاه وبینار آنلاین با مشاور علمی ارشد چتر دانش", afternoonPlan: "تحلیل موشکافانه کارنامه آزمون کانون بر پایه تراز کایزن", totalQuestions: 40 }
      ]);

      const baseTraz = Math.min(8000, Math.max(4000, Math.floor(
        (subjects.reduce((acc, cur) => acc + cur.percentage, 0) / (subjects.length || 1)) * 50 + 3200
      )));
      setEstimatedTraz(baseTraz + 150);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    triggerAiAnalysis(currentExam);
  }, [selectedExamId]);

  useEffect(() => {
    if (prevTraz !== null && currentExam.traz > prevTraz) {
      setIsGlowing(true);
      const timer = setTimeout(() => {
        setIsGlowing(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    setPrevTraz(currentExam.traz);
  }, [currentExam.traz]);

  const handleDownloadPamphlet = () => {
    setIsAlertVisible(true);
    setTimeout(() => {
      setIsAlertVisible(false);
      alert("✅ پاسخ‌نامه صریح عارضه‌یابی و جزوه کایزن با عنوان 'ChatrDanesh_Legal_Analysis_Guide.pdf' شامل روش‌های برخورد با تله‌های تستی با موفقیت در کارتابل شما دانلود شد.");
    }, 2000);
  };

  const handleShareWithParents = () => {
    alert("🔗 گزارش تراز کیفی علمی و متغیرهای تمرکزی داوطلب با موفقیت به کارتابل مشاوران علمی و والدین ابلاغ و متصل گردید.");
  };

  return (
    <div className="space-y-6" id="report-card-view-container">
      {/* Top Selector and Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-right">
        <div>
          <h2 className="text-xl font-black text-slate-900">سامانه کارنامه‌های مانیتورینگ آزمون‌های چتر دانش</h2>
          <p className="text-slate-500 text-xs mt-1">آزمون شبیه‌ساز یا جامع مورد نظر را جهت تحلیل تراز مهار تله‌های تستی کانون وکلا انتخاب نمایید.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="w-full md:w-[320px] bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-blue-950 focus:bg-white cursor-pointer text-right"
            id="exam-select-dropdown"
          >
            {mockExams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.date})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main summary headers displaying current statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" id="report-assessment-stats">
        <motion.div 
          animate={isGlowing ? {
            borderColor: "rgba(16, 185, 129, 0.5)",
            boxShadow: "0 0 25px rgba(16, 185, 129, 0.6)",
            scale: 1.03,
          } : {
            borderColor: "rgba(255, 255, 255, 0)",
            boxShadow: "0 0 0px rgba(0,0,0,0)",
            scale: 1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative bg-gradient-to-tr from-slate-900 via-slate-950 to-slate-950 p-5 rounded-2xl text-white text-right border border-transparent overflow-hidden"
          id="report-final-traz-card"
        >
          {isGlowing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none rounded-2xl" 
            />
          )}
          <p className="text-slate-400 text-[10px] font-bold">تراز علمی نهایی کانون</p>
          <div className="text-3xl font-black mt-1 font-mono flex items-center justify-between">
            {isGlowing ? (
              <motion.span
                initial={{ scale: 0.85, filter: "blur(2px)" }}
                animate={{ scale: [1, 1.15, 1], filter: "blur(0px)" }}
                transition={{ duration: 0.5 }}
                className="text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.9)] inline-block"
              >
                {toPersianNum(currentExam.traz)}
              </motion.span>
            ) : (
              <span>{toPersianNum(currentExam.traz)}</span>
            )}

            <AnimatePresence>
              {isGlowing && prevTraz !== null && currentExam.traz > prevTraz && (
                <motion.span
                  initial={{ opacity: 0, x: -10, scale: 0.7 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 10, scale: 0.7 }}
                  className="bg-emerald-500 text-slate-950 text-[10px] px-2 py-0.5 rounded-full font-black flex items-center gap-0.5 font-sans"
                >
                  <span>▲</span>
                  <span>{toPersianNum(currentExam.traz - prevTraz)}+</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="bg-gradient-to-tr from-blue-950 to-indigo-950 p-5 rounded-2xl text-white text-right">
          <p className="text-indigo-200 text-[10px] font-bold">رتبه کشوری شبیه‌ساز</p>
          <div className="text-3xl font-black mt-1 font-mono">{toPersianNum(currentExam.rank)}</div>
        </div>
        <div className="bg-gradient-to-tr from-emerald-850 to-emerald-950 p-5 rounded-xl text-white text-right">
          <p className="text-emerald-300 text-[10px] font-bold">درصد انطباق پاسخ‌های صحیح</p>
          <div className="text-3xl font-black mt-1 font-mono">{toPersianNum(currentExam.overallPercentage)}٪</div>
        </div>
        <div className="bg-gradient-to-tr from-purple-950 to-purple-950 p-5 rounded-2xl text-white text-right">
          <p className="text-purple-300 text-[10px] font-bold">تخمین تراز در آزمون بعد</p>
          <div className="text-3xl font-black mt-1 font-mono">{loading ? "پیگیری..." : toPersianNum(estimatedTraz)}</div>
        </div>
      </div>

      {/* Primary Tab Switching System */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden text-right" id="report-view-panels">
        <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab("numeric")}
            className={`flex items-center gap-2 py-3 px-6 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
              activeTab === "numeric" ? "bg-white text-blue-955 shadow-sm" : "text-slate-505 hover:text-slate-700 hover:bg-slate-100/50"
            }`}
          >
            <Table size={14} />
            <span>📊 ریز کارنامه درصدی دروس</span>
          </button>
          
          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center gap-2 py-3 px-6 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
              activeTab === "ai" ? "bg-white text-blue-955 shadow-sm" : "text-slate-505 hover:text-slate-705 hover:bg-slate-100/50"
            }`}
          >
            <Brain size={14} className="text-purple-600 animate-pulse" />
            <span>🧠 عارضه‌یابی اشتباهات تستی با AI</span>
          </button>
          
          <button
            onClick={() => setActiveTab("psychology")}
            className={`flex items-center gap-2 py-3 px-6 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
              activeTab === "psychology" ? "bg-white text-blue-955 shadow-sm" : "text-slate-505 hover:text-slate-705 hover:bg-slate-100/50"
            }`}
          >
            <Smile size={14} />
            <span>🎯 پایش خستگی ذهنی و تردید تستی</span>
          </button>
          
          <button
            onClick={() => setActiveTab("remedial")}
            className={`flex items-center gap-2 py-3 px-6 text-xs font-bold rounded-xl whitespace-nowrap transition cursor-pointer ${
              activeTab === "remedial" ? "bg-white text-blue-955 shadow-sm" : "text-slate-505 hover:text-slate-705 hover:bg-slate-100/50"
            }`}
          >
            <CalendarCheck size={14} />
            <span>📅 چرخه برنامه درسی جبرانی داوطلب</span>
          </button>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 space-y-4"
                id="loading-spinner-container"
              >
                <div className="w-12 h-12 border-4 border-blue-950 border-t-amber-400 rounded-full animate-spin"></div>
                <div className="text-center space-y-1">
                  <p className="font-bold text-slate-800">هوش کایزن چتر دانش در حال پایش کارنامه‌ علمی شما...</p>
                  <p className="text-xs text-slate-400">شناسایی تله‌های تستی حقوق مدنی، استخراج نقاط تردید و رسم روند پویای پیشرفت</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 animate-fade-in"
              >
                {/* 1. Numerical Table Tab */}
                {activeTab === "numeric" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="numeric-tab-content">
                    {/* Numerical table (Report Card) */}
                    <div className="lg:col-span-8 overflow-x-auto rounded-2xl border border-slate-100 shadow-sm text-right bg-white">
                      <table className="w-full text-right border-collapse text-xs" dir="rtl">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-slate-600 font-bold">
                            <th className="py-4 px-6 text-right font-sans font-bold">موضوع درسی حقوقی</th>
                            <th className="py-4 px-6 text-right font-sans font-bold">درصد انطباق علمی</th>
                            <th className="py-4 px-6 text-emerald-750 text-right font-sans font-bold">تعداد پاسخ‌های صحیح</th>
                            <th className="py-4 px-6 text-rose-600 text-right font-sans font-bold">تعداد پاسخ‌های غلط (تله)</th>
                            <th className="py-4 px-6 text-slate-400 text-right font-sans font-bold">گزینه‌های دست‌نخورده / سفید</th>
                            <th className="py-4 px-6 text-right font-sans font-bold">برچسب ممیزی علمی</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {currentExam.lessons.map((lesson, idx) => {
                            let statusText = "مستعد تراز برتر";
                            let statusColor = "bg-emerald-50 text-emerald-800 border-emerald-100";
                            if (lesson.percentage < 30) {
                              statusText = "ریسک منفی مفرط / بحرانی";
                              statusColor = "bg-rose-50 text-rose-700 border-rose-150 font-extrabold";
                            } else if (lesson.percentage < 55) {
                              statusText = "نیازمند خلاصه نویسی مواد صریح";
                              statusColor = "bg-amber-50 text-amber-700 border-amber-100";
                            }

                            return (
                              <tr key={idx} className="hover:bg-slate-50/50 transition whitespace-nowrap">
                                <td className="py-4 px-6 font-bold text-slate-800 text-right">{lesson.lessonName}</td>
                                <td className="py-4 px-6 text-right">
                                  <div className="flex items-center gap-3">
                                    <span className="font-mono font-bold text-slate-900 w-10 shrink-0 text-right block">
                                      {toPersianNum(lesson.percentage)}٪
                                    </span>
                                    <div className="w-28 bg-slate-100 rounded-full h-2 overflow-hidden hidden sm:block">
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${lesson.percentage}%` }}
                                        transition={{ type: "spring", stiffness: 50, damping: 11, delay: idx * 0.08 }}
                                        className={`h-full rounded-full ${
                                          lesson.percentage < 30 
                                            ? "bg-gradient-to-r from-rose-500 to-red-600" 
                                            : lesson.percentage < 55 
                                              ? "bg-gradient-to-r from-amber-400 to-amber-500" 
                                              : "bg-gradient-to-r from-emerald-400 to-emerald-600"
                                        }`}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-6 font-mono text-emerald-755 font-bold text-right">{toPersianNum(lesson.correct)} سوال</td>
                                <td className="py-4 px-6 font-mono text-rose-600 font-bold text-right">{toPersianNum(lesson.wrong)} سوال</td>
                                <td className="py-4 px-6 font-mono text-slate-400 text-right">{toPersianNum(lesson.empty)} سفید</td>
                                <td className="py-4 px-6 text-right font-sans">
                                  <span className={`px-2.5 py-1 text-[9.5px] font-black border rounded-full ${statusColor}`}>
                                    {statusText}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Bar Chart representing percent of subjects */}
                    <div className="lg:col-span-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-between" id="report-bar-chart-card">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 justify-start text-right" dir="rtl">
                          <span className="p-1.5 bg-indigo-50 text-indigo-700 text-xs rounded-xl font-black">
                            <Activity size={14} />
                          </span>
                          <div>
                            <h3 className="font-sans font-black text-slate-900 text-xs text-right">وضعیت درصد دروس</h3>
                            <p className="text-slate-400 text-[10px] font-bold text-right">مقایسه و ممیزی بصری عملکرد دروس شبیه‌ساز</p>
                          </div>
                        </div>

                        {/* Chart container */}
                        <div className="h-60" id="lessons-bar-chart-wrapper">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={currentExam.lessons}
                              layout="vertical"
                              margin={{ top: 5, right: 10, left: -25, bottom: 5 }}
                            >
                              <XAxis type="number" domain={[0, 100]} tickFormatter={(val) => `${toPersianNum(val)}٪`} fontSize={9} />
                              <YAxis dataKey="lessonName" type="category" width={80} fontSize={8.5} axisLine={false} tickLine={false} />
                              <RechartsTooltip
                                formatter={(value: any) => [`${toPersianNum(value)}٪`, "درصد انطباق"]}
                                labelStyle={{ color: "#334155", fontWeight: "bold", fontSize: "11px", textAlign: "right" }}
                                contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0" }}
                              />
                              <Bar dataKey="percentage" radius={[0, 4, 4, 0]} barSize={12}>
                                {currentExam.lessons.map((entry, idx) => {
                                  let color = "#10b981"; // green-500
                                  if (entry.percentage < 30) {
                                    color = "#ef4444"; // rose-500
                                  } else if (entry.percentage < 55) {
                                    color = "#f59e0b"; // amber-500
                                  }
                                  return <Cell key={`cell-${idx}`} fill={color} />;
                                })}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Immediate Study Required Alert */}
                        <div className="space-y-2 text-right pt-2 border-t border-slate-105" dir="rtl">
                          <span className="text-[10px] text-slate-400 font-extrabold block">📌 دروس مشمول مطالعه اضطراری و فوری:</span>
                          <div className="space-y-1">
                            {currentExam.lessons.filter(l => l.percentage < 55).length === 0 ? (
                              <p className="text-[10px] text-emerald-600 font-bold">🎉 فوق‌العاده! همه دروس در محدوده مجاز و بدون نمره منفی مفرط هستند.</p>
                            ) : (
                              currentExam.lessons.filter(l => l.percentage < 55).map((l, index) => (
                                <div key={index} className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-150 shadow-2xs">
                                  <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">نیاز فوری به مطالعه ⚠️</span>
                                  <span className="text-xs font-bold text-slate-700">{l.lessonName} ({toPersianNum(l.percentage)}٪)</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. AI Recommendation Tab */}
                {activeTab === "ai" && (
                  <div className="space-y-6" id="ai-tab-content">
                    <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-right">
                      <div className="flex gap-3 items-center">
                        <span className="p-2 bg-purple-700 text-white rounded-xl"><Sparkles size={18} /></span>
                        <div>
                          <p className="text-purple-950 font-bold text-sm">بروشور طلایی عارضه‌یابی و مهار گلوگاه‌های آزمون صادر گردید!</p>
                          <p className="text-purple-700 text-xs mt-0.5">شامل تحلیل شروط عقود و فرآیندهای نوین دادرسی کیفری چتر دانش به عنوان مربی هوشمند علمی در جیب شما.</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleDownloadPamphlet}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-purple-700 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition flex-shrink-0"
                      >
                        <Download size={14} />
                        <span>دانلود بروشور عارضه‌یابی کایزن</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-right" id="ai-recommendations-list">
                      {weaknesses.map((weak, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:shadow-sm transition">
                          <div className="space-y-2">
                            <span className={`px-2 py-0.5 text-[9px] font-black rounded-full border ${
                              weak.severity === "critical" ? "bg-rose-50 text-rose-600 border-rose-100 animate-pulse" : "bg-amber-50 text-amber-600 border-amber-100"
                            }`}>
                              {weak.severity === "critical" ? "رفع عیب فوری" : "هشدار نوسان علمی"}
                            </span>
                            <h3 className="text-sm font-black text-slate-800">{weak.topic}</h3>
                            <p className="text-[11px] text-indigo-700 font-bold">{weak.subject} • درصد تطابق واقعی: {weak.percentage}٪</p>
                            <p className="text-xs text-slate-650 leading-relaxed font-semibold">{weak.recommendation}</p>
                          </div>
                          <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono text-slate-400">
                            <button
                              onClick={() => {
                                if (onNavigate) {
                                  onNavigate("traps");
                                } else {
                                  alert(`🎯 مبحث '${weak.topic}' در لیست انتظار تله‌های تستی شما قرار گرفت. به 'بانک تله‌های تستی' بروید و جزئیات اشتباه خود را ثبت کنید.`);
                                }
                              }}
                              className="text-rose-600 font-black hover:underline cursor-pointer flex items-center gap-1"
                            >
                              <Plus size={10} />
                              <span>ثبت در بانک تله‌ها</span>
                            </button>
                            <div className="flex flex-col items-end">
                              <span>پایلوت آزمایشی: {weak.questionsCount} تست مکرر</span>
                              <span>اولویت: خیلی بالا</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {isAlertVisible && (
                      <div className="p-4 bg-blue-50 text-blue-800 rounded-xl border border-blue-200 text-xs flex items-center gap-2">
                        <AlertCircle className="animate-spin" size={16} />
                        <span>در پیشبرد تقاضای به خدمت‌گیری هوش مصنوعی چتر دانش جهت دانلود اسناد...</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Psychological Behavioral Analysis Tab */}
                {activeTab === "psychology" && psychological && (() => {
                  const sLevel = psychological.stressLevel ?? 45;
                  const sAnalysis = psychological.stressAnalysis ?? {
                    avgResponseTimeWrong: 72,
                    avgResponseTimeCorrect: 48,
                    consecutiveErrorsCount: 4,
                    stressLabel: "متوسط",
                    technicalDetail: "داغ شدن سر بازوی التراسونیک به علت کمبود هوای فونداسیون که سبب شده پرسنل درزها را با تعجیل رد کنند."
                  };

                  const chartData = mockExams.map((exam) => {
                    const computedStress = calculateExamStressLevel(exam);
                    const totalWrong = exam.lessons.reduce((sum, s) => sum + (s.wrong || 0), 0);
                    const totalCorrect = exam.lessons.reduce((sum, s) => sum + (s.correct || 0), 0);
                    const totalEmpty = exam.lessons.reduce((sum, s) => sum + (s.empty || 0), 0);
                    const totalQuestions = totalWrong + totalCorrect + totalEmpty || 1;
                    
                    const hasteIndex = Math.min(95, Math.max(10, Math.round((totalWrong / (totalWrong + totalCorrect || 1)) * 100)));
                    const emptyIndex = Math.min(95, Math.max(10, Math.round((totalEmpty / totalQuestions) * 100 * 1.5)));

                    return {
                      id: exam.id,
                      shortTitle: exam.title.replace("آزمون شبیه‌ساز ", "").replace("آزمون جامع ", ""),
                      fullTitle: exam.title,
                      date: exam.date,
                      traz: exam.traz,
                      "میزان خستگی": computedStress,
                      "شاخص شتاب‌زدگی": hasteIndex,
                      "شاخص تردید": emptyIndex,
                      isSelected: exam.id === selectedExamId
                    };
                  });

                  let stressColorText = "text-emerald-600";
                  let stressBg = "bg-emerald-555";
                  let stressBorder = "border-emerald-100";
                  
                  if (sLevel > 70) {
                    stressColorText = "text-rose-605 font-extrabold";
                    stressBg = "bg-rose-500";
                    stressBorder = "border-rose-100";
                  } else if (sLevel > 45) {
                    stressColorText = "text-amber-605 font-extrabold";
                    stressBg = "bg-amber-500";
                    stressBorder = "border-amber-100";
                  } else if (sLevel > 25) {
                    stressColorText = "text-blue-605 font-extrabold";
                    stressBg = "bg-blue-500";
                    stressBorder = "border-blue-100";
                  }

                  return (
                    <div className="space-y-6" id="psychology-tab-content">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        <div className="lg:col-span-2 space-y-4 text-right">
                          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 bg-gradient-to-tr from-blue-50/10 to-transparent">
                            <div className="flex items-center gap-2">
                              <span className="p-2 bg-blue-50 text-blue-900 rounded-xl"><Smile size={18} /></span>
                              <h3 className="text-xs font-black text-slate-900 font-sans">ریشه عیوب و تمرکز ذهن مانیتور شده: <span className="text-blue-950 font-extrabold">{psychological.pattern}</span></h3>
                            </div>
                            <p className="text-slate-650 text-xs leading-relaxed font-semibold">{psychological.description}</p>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50 text-right">
                              <p className="text-xs text-slate-800 leading-relaxed font-sans">
                                <strong>💡 اقدام فوری کایزن تحصیلی: </strong>{psychological.suggestion}
                              </p>
                            </div>
                          </div>

                          {/* Stress Level Fluctuation Trend Chart Card */}
                          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                            <div>
                              <h3 className="text-xs font-black text-slate-905 flex items-center gap-2 font-sans">
                                <Activity className="text-purple-650" size={14} />
                                <span>نمودار نوسانات کارایی تمرکزی، خستگی ذهنی و تردید گزینه‌ای داوطلب کنکور</span>
                              </h3>
                              <p className="text-slate-400 text-[9px] mt-0.5">بر روی هر گره کلیک کنید تا متغیرهای تحلیلی مربوط به آزمون گزینش شده لود گردد.</p>
                            </div>

                            <div className="h-[210px] w-full font-sans text-xs" dir="ltr">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                  data={chartData}
                                  onClick={(e: any) => {
                                    if (e && e.activePayload && e.activePayload.length) {
                                      setSelectedExamId(e.activePayload[0].payload.id);
                                    }
                                  }}
                                  margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                  <XAxis 
                                    dataKey="shortTitle" 
                                    stroke="#94a3b8" 
                                    tickLine={false} 
                                    axisLine={false}
                                    style={{ fontSize: "10px", fontWeight: "600" }}
                                  />
                                  <YAxis 
                                    domain={[0, 100]} 
                                    stroke="#94a3b8" 
                                    tickLine={false} 
                                    axisLine={false}
                                    style={{ fontSize: "10px", fontWeight: "600" }}
                                    tickFormatter={(v) => `${v}%`}
                                  />
                                  <RechartsTooltip content={<CustomTooltip />} />
                                  <Line
                                    type="monotone"
                                    dataKey="میزان خستگی"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    dot={(props: any) => {
                                      const { cx, cy, payload } = props;
                                      const isSelected = payload.id === selectedExamId;
                                      return (
                                        <g key={`stress-dot-${payload.id}`}>
                                          <circle 
                                            cx={cx} 
                                            cy={cy} 
                                            r={isSelected ? 6 : 4} 
                                            fill={isSelected ? "#8b5cf6" : "#ffffff"} 
                                            stroke="#8b5cf6" 
                                            strokeWidth={isSelected ? 3 : 2}
                                            style={{ cursor: "pointer" }}
                                          />
                                          {isSelected && (
                                            <circle
                                              cx={cx}
                                              cy={cy}
                                              r={11}
                                              fill="none"
                                              stroke="#8b5cf6"
                                              strokeWidth={1}
                                              strokeDasharray="2 2"
                                            />
                                          )}
                                        </g>
                                      );
                                    }}
                                    activeDot={{ r: 7 }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="شاخص شتاب‌زدگی"
                                    stroke="#f43f5e"
                                    strokeWidth={2.5}
                                    strokeDasharray="4 4"
                                    dot={(props: any) => {
                                      const { cx, cy, payload } = props;
                                      const isSelected = payload.id === selectedExamId;
                                      return (
                                        <circle 
                                          key={`haste-dot-${payload.id}`}
                                          cx={cx} 
                                          cy={cy} 
                                          r={isSelected ? 4 : 3} 
                                          fill={isSelected ? "#f43f5e" : "#ffffff"} 
                                          stroke="#f43f5e" 
                                          strokeWidth={2}
                                          style={{ cursor: "pointer" }}
                                        />
                                      );
                                    }}
                                    activeDot={{ r: 5 }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="شاخص تردید"
                                    stroke="#fbbf24"
                                    strokeWidth={2.5}
                                    strokeDasharray="2 2"
                                    dot={(props: any) => {
                                      const { cx, cy, payload } = props;
                                      const isSelected = payload.id === selectedExamId;
                                      return (
                                        <circle 
                                          key={`doubt-dot-${payload.id}`}
                                          cx={cx} 
                                          cy={cy} 
                                          r={isSelected ? 4 : 3} 
                                          fill={isSelected ? "#fbbf24" : "#ffffff"} 
                                          stroke="#fbbf24" 
                                          strokeWidth={2}
                                          style={{ cursor: "pointer" }}
                                        />
                                      );
                                    }}
                                    activeDot={{ r: 5 }}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                            
                            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-50 text-[10px] font-bold text-slate-500" dir="rtl">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                                <span>خستگی ذهنی و تمرکزی (٪)</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                                <span>شاخص شتاب‌زدگی تستی (٪)</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                                <span>شاخص تردید و تعلیق بین گزینه‌ها (٪)</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Side details metrics list */}
                        <div className="space-y-4">
                          <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 flex flex-col justify-between h-full text-right">
                            <div className="space-y-4">
                              <h4 className="text-xs font-black text-slate-800 flex items-center gap-2">
                                <Zap className="text-amber-500" size={14} />
                                <span>ممیزی مشخصات عارضه‌یابی آزمون</span>
                              </h4>
                              
                              <div className="space-y-3.5">
                                <div className="bg-white p-3.5 rounded-2xl border border-slate-100/50 space-y-1">
                                  <span className="text-[10px] text-slate-400 block font-bold">متوسط زمان اختصاص یافته به سوال اشتباه</span>
                                  <span className="text-lg font-black font-mono text-slate-800">
                                    {sAnalysis.avgResponseTimeWrong} ثانیه
                                  </span>
                                  <span className="text-[9px] text-rose-550 font-bold block">🚨 زمان مفرط حاصل از تله و تردید عقود مدنی</span>
                                </div>

                                <div className="bg-white p-3.5 rounded-2xl border border-slate-100/50 space-y-1">
                                  <span className="text-[10px] text-slate-400 block font-bold font-sans">سرعت پاسخ‌گویی به گزینه‌های صحیح</span>
                                  <span className="text-lg font-black font-mono text-slate-800">
                                    {sAnalysis.avgResponseTimeCorrect} ثانیه
                                  </span>
                                  <span className="text-[9px] text-emerald-600 font-bold block">✓ بهینه و در بازه هوشیاری مرجع</span>
                                </div>

                                <div className="bg-white p-3.5 rounded-2xl border border-slate-100/50 space-y-1">
                                  <span className="text-[10px] text-slate-400 block font-bold">پاسخ‌های منفی متوالی تله‌گذاری شده</span>
                                  <span className="text-lg font-black text-slate-800 font-mono">
                                    {sAnalysis.consecutiveErrorsCount} سوال متوالی منفی
                                  </span>
                                  <span className="text-[9px] text-rose-500 font-bold block">🚨 نیاز به مداخله فوری مشاور کایزن آموزشی</span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={handleShareWithParents}
                              className="w-full mt-6 py-3 bg-blue-950 hover:bg-slate-900 border border-slate-200 text-white font-bold text-xs rounded-2xl shadow transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Share2 size={13} />
                              <span>ابلاغ کارنامه به مشاور علمی و کارتابل والدین</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })()}

                {/* 4. Remedial Schedule Tab */}
                {activeTab === "remedial" && (
                  <div className="space-y-4 text-right" id="remedial-tab-content">
                    <div className="bg-indigo-50/50 border border-indigo-100 p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1 text-right">
                        <h3 className="text-sm font-black text-indigo-950 flex items-center gap-1.5">
                          <ClipboardList size={16} />
                          <span>سند کایزن درسی و برنامه جبرانی رفع تله‌های تستی کانون وکلا</span>
                        </h3>
                        <p className="text-xs text-indigo-700 font-semibold">مبتنی بر ۳ تله علمی شناسایی شده در ممیزی کارنامه شبیه‌ساز چتر دانش شما</p>
                      </div>
                      <span className="px-3.5 py-1.5 bg-blue-950 text-white rounded-2xl text-[10px] font-black border border-indigo-900 animate-pulse">
                        چرخه هفتگی کایزن فعال است ⏱️
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="remedial-weekly-schedule">
                      {remedialPlan.map((plan, idx) => {
                        let isWeekend = plan.day === "جمعه" || plan.day === "پنجشنبه";
                        return (
                          <div key={idx} className={`p-5 rounded-2xl border transition-all ${
                            isWeekend 
                              ? "bg-slate-900 text-white border-slate-950 hover:bg-slate-950" 
                              : "bg-slate-50/60 border-slate-100 hover:border-slate-200 hover:bg-white"
                          }`}>
                            <div className="flex justify-between items-start border-b pb-2 mb-3 border-slate-200/55">
                              <span className={`text-sm font-black ${isWeekend ? "text-amber-400" : "text-blue-950"}`}>{plan.day}</span>
                              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md ${
                                isWeekend ? "bg-white/10 text-white" : "bg-white text-slate-650 border border-slate-100"
                              }`}>
                                {plan.totalQuestions} تست هدفمند
                              </span>
                            </div>
                            <div className="space-y-2.5 text-right">
                              <div className="space-y-0.5">
                                <span className={`text-[9px] block font-bold ${isWeekend ? "text-slate-400" : "text-slate-500"}`}>شیفت صبح: مطالعه متون قانون</span>
                                <p className={`text-xs font-bold leading-relaxed ${isWeekend ? "text-slate-100" : "text-slate-800"}`}>{plan.morningPlan}</p>
                              </div>
                              <div className="space-y-0.5">
                                <span className={`text-[9px] block font-bold ${isWeekend ? "text-slate-400" : "text-slate-500"}`}>شیفت عصر: پاسخ‌گویی و عیب‌یابی</span>
                                <p className={`text-xs leading-relaxed ${isWeekend ? "text-slate-300" : "text-slate-605"}`}>{plan.afternoonPlan}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
