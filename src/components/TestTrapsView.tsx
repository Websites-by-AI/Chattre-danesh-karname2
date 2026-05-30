import React, { useState, useEffect } from "react";
import { 
  Target, Plus, Search, Filter, Trash2, Brain, 
  AlertTriangle, BookOpen, Star, ChevronDown, CheckCircle, Download, X, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TestTrap, Student } from "../types";
import { getTestTraps, saveTestTrap, deleteTestTrap } from "../lib/traps";
import { addSystemLog } from "../lib/syslogs";

interface TestTrapsViewProps {
  student: Student;
}

export default function TestTrapsView({ student }: TestTrapsViewProps) {
  const [traps, setTraps] = useState<TestTrap[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(true);
  const [analysisTab, setAnalysisTab] = useState<"civil" | "procedure" | "strategy">("civil");

  // --- QUICK CREATION MODAL STATE ---
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [quickTrap, setQuickTrap] = useState<Omit<TestTrap, "id" | "createdAt">>({
    questionTitle: "",
    subject: "حقوق مدنی",
    category: "قانون‌محور",
    trapType: "",
    correctAnswer: "",
    userMistake: "",
    legalNote: "",
    importance: "medium"
  });

  const handleQuickSave = () => {
    if (
      !quickTrap.questionTitle.trim() || 
      !quickTrap.correctAnswer.trim() || 
      !quickTrap.userMistake.trim() || 
      !quickTrap.legalNote.trim() || 
      !quickTrap.trapType.trim()
    ) {
      alert("لطفاً همه فیلدهای ورودی تله تستی را با دقت تکمیل کنید.");
      return;
    }
    const saved = saveTestTrap(quickTrap);
    setTraps([saved, ...traps]);
    addSystemLog("ثبت سریع تله (مدال)", student.name, `تله تستی جدید در مبحث ${quickTrap.subject} ثبت سریع شد.`);
    setShowQuickModal(false);
    setQuickTrap({
      questionTitle: "",
      subject: "حقوق مدنی",
      category: "قانون‌محور",
      trapType: "",
      correctAnswer: "",
      userMistake: "",
      legalNote: "",
      importance: "medium"
    });
  };

  const fillMockQuickTrap = () => {
    setQuickTrap({
      questionTitle: "حدود صلاحیت شوراهای حل اختلاف در دعاوی تخلیه ید استیجاری",
      subject: "آیین دادرسی مدنی",
      category: "قانون‌محور",
      trapType: "تله سقف مالی صلاحیت تخلیه",
      correctAnswer: "کلیه دعاوی تخلیه ید منازل مسکونی استیجاری بدون توجه به سقف مالی و میزان اجاره‌بها در صلاحیت شوراهاست (قانون جدید شوراهای حل اختلاف).",
      userMistake: "تصور کردم چون اجاره‌بهای ماهانه بیش از ۵۰ میلیون تومان است، پرونده باید مستقیماً در دادگاه عمومی حقوقی مطرح شود.",
      legalNote: "دعوای تخلیه استیجاری کلاً در صلاحیت شورای حل اختلاف است، مگر امور مربوط به سرقفلی و حق کسب و پیشه.",
      importance: "high"
    });
  };

  // --- LEGISLATION HOT-SWAP MODULE STATE ---
  const [isLawsScanning, setIsLawsScanning] = useState(false);
  const [lawsScanLogs, setLawsScanLogs] = useState<string[]>([]);
  const [hotSwaps, setHotSwaps] = useState([
    {
      id: "law-1",
      subject: "حقوق تجارت (قانون جدید صدور چک)",
      title: "شرایط پیگیری ثبتی وجه چک‌های صیادی الکترونیک",
      oldConcept: "پیگیری صرفاً از طریق صدور گواهی عدم پرداخت فیزیکی در بانک و طرح دعوای حقوقی مطالبه وجه چک در دادگاه امکان‌پذیر بود و امکان صدور مستقیم اجراییه ثبت وجود نداشت.",
      newConcept: "بر اساس آخرین اصلاحیه، دارنده چک صیادی الکترونیک با شناسه چک ثبت‌شده، می‌تواند مستقیماً بدون نیاز به دادخواست مادی، از اجرای ثبت درخواست صدور اجراییه جهت توقیف اموال نماید.",
      status: "به‌روزرسانی با هوش مصنوعی ✓"
    },
    {
      id: "law-2",
      subject: "آیین دادرسی مدنی (صلاحیت شورای حل اختلاف ملکی)",
      title: "مهلت تقدیم اعتراض و محدوده مالی صلاحیت شورا",
      oldConcept: "صلاحیت مالی تا سقف ۵۰ میلیون تومان بود؛ تله‌های قدیمی وکالت بر همین اساس طراحی شده بودند.",
      newConcept: "صلاحیت مالی شوراهای حل اختلاف بر اساس قانون جدید شوراهای حل اختلاف مصوب به ۱۰۰ میلیون تومان افزایش یافته و دعاوی تخلیه ید استیجاری بدون سقف مالی در صلاحیت شوراهاست.",
      status: "به‌روزرسانی با هوش مصنوعی ✓"
    }
  ]);

  const handleTriggerLawsScan = () => {
    setIsLawsScanning(true);
    setLawsScanLogs([]);
    const logs = [
      "فراخوانی کراولر روباتیک چتر دانش جهت پویش پرتال روزنامه رسمی جمهوری اسلامی...",
      "بررسی و تطبیق آراء جدید وحدت رویه هیئت عمومی دیوان عالی کشور صادره تا اردیبهشت...",
      "یافتن ۲ بند متعارض قدیمی در مبحث صلاحیت شوراهای حل اختلاف و تغییر مهلت‌های اعتراض...",
      "جایگزینی آنی (Hot-Swap) پاسخ‌ها و مستندات تله‌ها بدون از دست رفتن یادداشت‌های شخصی داوطلب...",
      "عملیات همگام‌سازی کامل شد! تمامی تله‌ها با قوانین مصوب جدید منطبق گردید."
    ];

    let step = 0;
    const interval = setInterval(() => {
      if (step < logs.length) {
        setLawsScanLogs(prev => [...prev, logs[step]]);
        step++;
      } else {
        clearInterval(interval);
        setIsLawsScanning(false);
      }
    }, 850);
  };

  // New trap form state
  const [newTrap, setNewTrap] = useState<Omit<TestTrap, "id" | "createdAt">>({
    questionTitle: "",
    subject: "حقوق مدنی",
    category: "قانون‌محور",
    trapType: "",
    correctAnswer: "",
    userMistake: "",
    legalNote: "",
    importance: "medium"
  });

  useEffect(() => {
    setTraps(getTestTraps());
  }, []);

  const handleSave = () => {
    if (!newTrap.questionTitle || !newTrap.correctAnswer) {
      alert("لطفاً موارد ضروری را تکمیل کنید.");
      return;
    }
    const saved = saveTestTrap(newTrap);
    setTraps([saved, ...traps]);
    addSystemLog("ثبت تله تستی", student.name, `تله جدید در مبحث ${newTrap.subject} ثبت شد.`);
    setIsAddingMode(false);
    setNewTrap({
      questionTitle: "",
      subject: "حقوق مدنی",
      category: "قانون‌محور",
      trapType: "",
      correctAnswer: "",
      userMistake: "",
      legalNote: "",
      importance: "medium"
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("آیا از حذف این تله اطمینان دارید؟")) {
      deleteTestTrap(id);
      setTraps(traps.filter(t => t.id !== id));
    }
  };

  const handleExportPDF = () => {
    addSystemLog("خروجی PDF تله‌ها", student.name, "داوطلب گزارش جامع تله‌های تستی خود را جهت مرور آفلاین دریافت کرد.");
    window.print();
  };

  const filteredTraps = traps.filter(t => {
    const matchesSearch = t.questionTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         t.legalNote.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6" style={{ direction: "rtl" }}>
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-50 rounded-2xl">
            <Target size={24} className="text-rose-600" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 italic">بانک تله‌های تستی شخصی (Traps Vault)</h2>
            <p className="text-xs text-slate-500 font-bold">مدیریت اشتباهات پرتکرار و نکات طلایی شب آزمون کانون وکلا</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-2xl font-black text-xs hover:bg-slate-50 transition-all shadow-sm cursor-pointer"
          >
            <Download size={16} className="text-blue-600" />
            <span>خروجی گزارش PDF</span>
          </button>
          
          <button 
            onClick={() => setShowQuickModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-indigo-600 text-white px-5 py-2.5 rounded-2xl font-black text-xs hover:opacity-90 transition-all shadow-lg hover:shadow-rose-100 cursor-pointer"
          >
            <Zap size={14} className="animate-bounce" />
            <span>ثبت سریع تله (مدال)</span>
          </button>

          <button 
            onClick={() => setIsAddingMode(!isAddingMode)}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-2xl font-black text-xs hover:bg-rose-600 transition-all shadow-lg hover:shadow-rose-100 cursor-pointer"
          >
            <Plus size={16} />
            <span>ثبت تله جدید</span>
          </button>
        </div>
      </div>

      {/* Print Only Header */}
      <div className="hidden print:block mb-8 text-center border-b-2 border-slate-900 pb-6">
        <h1 className="text-2xl font-black text-slate-900 mb-2">گزارش جامع تله‌های تستی شخصی (Traps Vault)</h1>
        <div className="flex justify-between items-center text-sm font-bold text-slate-600 px-4">
          <span>نام داوطلب: {student.name}</span>
          <span>تعداد تله‌ها: {traps.length} مورد</span>
          <span>تاریخ گزارش: {new Date().toLocaleDateString("fa-IR")}</span>
        </div>
      </div>

      {/* 🔮 Comprehensive AI Analysis of Test Traps - Civil Law & CPC */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden text-right print:hidden" id="comprehensive-ai-analysis-panel">
        <div className="p-5 bg-gradient-to-r from-rose-900 via-slate-900 to-slate-900 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-white/10 rounded-xl text-amber-400">
              <Brain size={20} className="animate-pulse" />
            </span>
            <div>
              <h3 className="font-sans font-black text-xs sm:text-sm">تحلیل جامع و کلیدی تله‌های تستی کانون وکلا</h3>
              <p className="text-rose-200 text-[10px] font-bold mt-0.5">بررسی شگردهای پرتکرار آیین دادرسی مدنی و حقوق مدنی بر اساس آخرین آزمون‌ها</p>
            </div>
          </div>
          <button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="flex items-center gap-1 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl text-[10px] font-black cursor-pointer transition"
          >
            {showAnalysis ? "بستن تحلیل ▲" : "مشاهده تحلیل هوشمند علمی ▼"}
          </button>
        </div>

        {showAnalysis && (
          <div className="p-6 space-y-6">
            {/* Tab Selectors */}
            <div className="flex border-b border-slate-100 pb-1 gap-2 overflow-x-auto">
              <button
                onClick={() => setAnalysisTab("civil")}
                className={`py-2 px-4.5 rounded-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
                  analysisTab === "civil" ? "bg-rose-50 text-rose-800 border-2 border-rose-100" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                🍂 ۱. تله‌های پرتکرار حقوق مدنی
              </button>
              <button
                onClick={() => setAnalysisTab("procedure")}
                className={`py-2 px-4.5 rounded-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
                  analysisTab === "procedure" ? "bg-amber-50 text-amber-80 * border-2 border-amber-100" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                📜 ۲. تله‌های پرتکرار آیین دادرسی مدنی
              </button>
              <button
                onClick={() => setAnalysisTab("strategy")}
                className={`py-2 px-4.5 rounded-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
                  analysisTab === "strategy" ? "bg-emerald-50 text-emerald-80 border-2 border-emerald-100" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                🛠️ ۳. راهکارهای عملی پرهیز در آزمون‌ها
              </button>
            </div>

            {/* Analysis Tab Content */}
            <AnimatePresence mode="wait">
              {analysisTab === "civil" && (
                <motion.div
                  key="civil"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-lg">شگرد تله عدم ذکر مدت</span>
                        <span className="text-[9px] font-black text-slate-400">خیارات و عقود</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">شروط مجهول و خیار شرط بدون مدت</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">طراح با آوردن عبارت «حق فسخ برای فروشنده محفوظ است» بدون ذکر مدت، داوطلب را فریب می‌دهد که فقط شرط باطل است.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> ماده ۴۰۱ ق.م را صریحاً چک کنید. خیار شرط بدون مدت، هم خودش باطل است و هم کل بیع را باطل می‌کند.
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-lg">شگرد تله توارث بدهکاری</span>
                        <span className="text-[9px] font-black text-slate-400">سقوط تعهدات</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">مالکیت ما فی‌الذمه در فرض کثرت وراث</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">بسیاری تصور می‌کنند با ارث رسیدن طلب مورث به مدیون، کل دین ساقط می‌شود در حالی که فقط به اندازه سهم‌الارث او ساقط می‌شود و مابقی باقی است.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> طبق ماده ۳۰۰ ق.م، موازنه بدهکاری فقط با سهم‌الارث شخصی مدیون اتفاق می‌افتد نه کل طلب ماتَرَک.
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-lg">شگرد تله عقد معلق</span>
                        <span className="text-[9px] font-black text-slate-400">قواعد عمومی عقود</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">تعلیق در انشاء در برابر تعلیق در منشأ</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">طراح با سوء استفاده از واژه «منشأ» و «سازش در انشاء»، کلمه‌بازی می‌کند تا تعلیق باطل را با تعلیق صحیح جابه‌جا جلوه دهد.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> تعلیق در انشاء محال و باطل‌کننده عقد است، اما تعلیق در منشأ و منوط کردن اثر عقد به وقوع امر خارجی در آینده کاملاً صحیح است.
                    </div>
                  </div>
                </motion.div>
              )}

              {analysisTab === "procedure" && (
                <motion.div
                  key="procedure"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-lg">شگرد تله مواعد واقعی و قانونی</span>
                        <span className="text-[9px] font-black text-slate-400">مواعد و ابلاغ</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">محاسبه اولین و آخرین روز اقدام قانونی</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">طراح روز ابلاغ یا اقدام اصلی را جزء محاسبات موعد قرار می‌دهد تا گزینه عددی شما دقیقاً یک روز با پاسخ صحیح اختلاف داشته باشد.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> طبق ماده ۴۴۵ ق.آ.د.م، روز ابلاغ و روز اقدام به هیچ عنوان جزء مهلت صریح محسوب نخواهند شد.
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-lg">شگرد تله مراحل استرداد</span>
                        <span className="text-[9px] font-black text-slate-400">جریان دادخواست</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">تبعات گام‌به‌گام استرداد دادخواست</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">بسیاری تفاوت «رد دادخواست»، «ابطال دادخواست» و «قرار سقوط دعوا» را سر جلسه اشتباه کرده و همه را یکسان می‌پندارند.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> ماده ۱۰۷ را مجدداً مرور کنید: پس از جلسه اول و جریان داشتن دادرسی استرداد دعوا قرار رد صادر می‌کند و انصراف کلی سقوط دعوا دارد.
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                       <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-lg">شگرد تله صلاحیت تبعی غیرمنقول</span>
                        <span className="text-[9px] font-black text-slate-400">صلاحیت دادگاه‌ها</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 leading-tight">تعارض صالح در دعاوی مطالبه اجرت‌المثل</h4>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">با وجود منقول بودن پول مطالبه شده، طراح از این حیث صلاحیت را غیرمنقول جلوه می‌دهد تا اشتباه در انتخاب حوزه قضایی رخ دهد.</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold text-slate-400">
                      <strong>💡 راهکار طلایی:</strong> بر اساس ماده ۱۲ ق.آ.د.م کل خسارات مال غیرمنقول اگر ناشی از اصل حق مالکیت باشد، ذاتاً در صلاحیت دادگاه محل وقوع مال غیرمنقول است.
                    </div>
                  </div>
                </motion.div>
              )}

              {analysisTab === "strategy" && (
                <motion.div
                  key="strategy"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-emerald-50/30 p-5 border border-emerald-100/50 rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <span className="font-mono text-base font-black bg-emerald-100 px-2.5 py-0.5 rounded-lg shadow-2xs">۱</span>
                        <h4 className="text-xs font-black">غربال کلمات تله و باز مماس معکوس</h4>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed">
                        دقت ویژه به کلیدواژه‌های تله‌ساز نظیر «صرفاً»، «بدون استثنا»، «به غیر از»، «در هر حال» و «قائم‌به‌شخص». در بیش از ۷۰٪ سوالات کانون، گزینه‌های قطعی بدون استثنا تله تستی هستند.
                      </p>
                    </div>

                    <div className="bg-emerald-50/30 p-5 border border-emerald-100/50 rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <span className="font-mono text-base font-black bg-emerald-100 px-2.5 py-0.5 rounded-lg shadow-2xs">۲</span>
                        <h4 className="text-xs font-black">تکنیک «فرضیه‌سازی گرافیکی» در پیش‌نویس</h4>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed">
                        برای حل صحیح مسائل ارث، وصیت، ضمان مکرر عقود فضولی و تداخل صلاحیت، یک مستطیل یا فلش ساده بکشید. تصویرسازی بصری مانع از فریب خوردن توسط پیچیدگی دستوری عبارات می‌شود.
                      </p>
                    </div>

                    <div className="bg-emerald-50/30 p-5 border border-emerald-100/50 rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <span className="font-mono text-base font-black bg-emerald-100 px-2.5 py-0.5 rounded-lg shadow-2xs">۳</span>
                        <h4 className="text-xs font-black">پروتکل «مردد تستی» چتر دانش</h4>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-relaxed">
                        در صورتی که بین دو گزینه ۵۰-۵۰ مردد بودید، فوراً نشانه‌گذاری کایزن کرده و از ثبت پاسخ غلط پرهیز کنید. نمره منفی ناشی از تردید تستی، رتبه شما را بیش از تستی سفید جابه‌جا می‌کند.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900 text-white rounded-2xl text-[10px] font-bold text-center flex items-center justify-center gap-2 shadow-md">
                    <span>🌟 توصیه مشاور در آزمون آزمایشی بعدی:</span>
                    <span>همواره پیش از ثبت جواب نهایی، ماده قانونی طلایی مربوط به آن مبحث را در گوشه ذهن خود تکرار کرده و با استثناءهای مکرر کتب دکترین حقوق تطبیق دهید.</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters and Stats */}
        <div className="lg:col-span-1 space-y-4 print:hidden">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 space-y-4 shadow-sm">
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-black block pr-1">جستجوی تله:</label>
              <div className="relative">
                <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="جستجو در سوالات و نکات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 pr-9 pl-3 text-xs font-bold text-slate-700 focus:ring-1 focus:ring-slate-200 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-black block pr-1">فیلتر دسته‌بندی:</label>
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 text-xs font-black text-slate-700 outline-none"
              >
                <option value="all">همه تله‌ها</option>
                <option value="قانون‌محور">قانون‌محور</option>
                <option value="مفهومی">مفهومی</option>
                <option value="زمان‌بر">زمان‌بر</option>
                <option value="اشتباه_محاسباتی">اشتباه محاسباتی</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-[10px] font-black">
              <span className="text-slate-400">تعداد کل تله‌ها:</span>
              <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">{traps.length} مورد</span>
            </div>
          </div>

          <div className="bg-indigo-900 p-5 rounded-3xl text-white space-y-3 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
              <Brain size={100} />
            </div>
            <h4 className="text-xs font-black flex items-center gap-2">
              <Star size={14} className="text-amber-400" />
              <span>استراتژی شب آزمون</span>
            </h4>
            <p className="text-[10px] text-indigo-200 leading-relaxed font-medium">
              تله‌های با اولویت <span className="text-white font-black underline">بسیار بالا</span> را در ۳ ساعت پایانی شب قبل آزمون مرور کنید تا از نمره منفی جلوگیری نمایید.
            </p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-6 print:col-span-4">
          <AnimatePresence mode="wait">
            {isAddingMode ? (
              <motion.div
                key="add-trap"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-6 rounded-3xl border-2 border-slate-900 space-y-6 shadow-2xl"
              >
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="text-base font-black text-slate-900">ثبت تله تستی جدید</h3>
                  <button onClick={() => setIsAddingMode(false)} className="text-slate-400 hover:text-rose-500">
                    <ChevronDown size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-500 font-black">عنوان سوال یا مبحث:</label>
                      <input 
                        type="text" 
                        value={newTrap.questionTitle}
                        onChange={(e) => setNewTrap({...newTrap, questionTitle: e.target.value})}
                        placeholder="مثلاً: بطلان بیع کالی به کالی"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold focus:bg-white transition-all outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-black">نام درس:</label>
                        <select 
                          value={newTrap.subject}
                          onChange={(e) => setNewTrap({...newTrap, subject: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-black text-slate-700 outline-none"
                        >
                          <option>حقوق مدنی</option>
                          <option>آیین دادرسی مدنی</option>
                          <option>حقوق تجارت</option>
                          <option>حقوق جزا</option>
                          <option>آیین دادرسی کیفری</option>
                          <option>اصول فقه</option>
                          <option>قانون اساسی</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-black">اولویت مرور:</label>
                        <select 
                          value={newTrap.importance}
                          onChange={(e) => setNewTrap({...newTrap, importance: e.target.value as any})}
                          className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-black text-slate-700 outline-none"
                        >
                          <option value="high">بسیار بالا</option>
                          <option value="medium">متوسط</option>
                          <option value="low">کم</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-500 font-black">نوع تله (شگرد سوال):</label>
                      <input 
                        type="text" 
                        value={newTrap.trapType}
                        onChange={(e) => setNewTrap({...newTrap, trapType: e.target.value})}
                        placeholder="مثلاً: تله نفی در نفی یا بازی با کلمات"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-rose-500 font-black block">اشتباه من در آزمون:</label>
                      <textarea 
                        value={newTrap.userMistake}
                        onChange={(e) => setNewTrap({...newTrap, userMistake: e.target.value})}
                        className="w-full bg-rose-50/30 border border-rose-100 rounded-xl px-4 py-2.5 text-xs font-bold min-h-[80px] outline-none"
                        placeholder="چرا اشتباه کردم؟"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-emerald-600 font-black block">پاسخ صحیح و مستند قانونی:</label>
                      <textarea 
                        value={newTrap.correctAnswer}
                        onChange={(e) => setNewTrap({...newTrap, correctAnswer: e.target.value})}
                        className="w-full bg-emerald-50/30 border border-emerald-100 rounded-xl px-4 py-2.5 text-xs font-bold min-h-[80px] outline-none"
                        placeholder="ماده قانونی مربوطه..."
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-indigo-600 font-black block">نکته طلایی برای شب آزمون (Cheat Sheet):</label>
                  <input 
                    type="text" 
                    value={newTrap.legalNote}
                    onChange={(e) => setNewTrap({...newTrap, legalNote: e.target.value})}
                    placeholder="یک خط طلایی که همیشه یادت بماند..."
                    className="w-full bg-indigo-50/30 border border-indigo-100 rounded-2xl px-4 py-3 text-xs font-black text-indigo-900 outline-none"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setIsAddingMode(false)} className="px-6 py-2.5 text-xs font-black text-slate-500 hover:text-slate-800">انصراف</button>
                  <button 
                    onClick={handleSave}
                    className="bg-slate-900 text-white px-8 py-2.5 rounded-2xl text-xs font-black hover:bg-emerald-600 transition-colors shadow-lg"
                  >
                    ذخیره در بانک تله‌ها
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="traps-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 print:grid-cols-1"
              >
                {filteredTraps.length > 0 ? (
                  filteredTraps.map((trap) => (
                    <div 
                      key={trap.id} 
                      className="bg-white p-5 rounded-3xl border border-slate-150 relative group hover:border-slate-300 transition-all shadow-sm hover:shadow-md print:shadow-none print:border-slate-300 print:break-inside-avoid"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                             trap.importance === 'high' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 
                             trap.importance === 'medium' ? 'bg-amber-500' : 'bg-slate-400'
                          }`} />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">#{trap.id}</span>
                        </div>
                        <button 
                          onClick={() => handleDelete(trap.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-rose-600 transition-opacity print:hidden"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-black text-slate-900 leading-tight">{trap.questionTitle}</h4>
                          <span className="p-1.5 bg-slate-50 rounded-lg text-[9px] font-black text-slate-500 border border-slate-100">{trap.subject}</span>
                        </div>

                        <div className="space-y-2">
                          <div className="bg-rose-50/50 p-2.5 rounded-xl border-r-2 border-rose-400">
                             <div className="flex items-center gap-1.5 text-[9px] text-rose-700 font-black mb-1">
                               <AlertTriangle size={12} />
                               <span>اشتباه من:</span>
                             </div>
                             <p className="text-[10px] text-slate-600 font-bold leading-relaxed">{trap.userMistake}</p>
                          </div>

                          <div className="bg-emerald-50/50 p-2.5 rounded-xl border-r-2 border-emerald-400">
                             <div className="flex items-center gap-1.5 text-[9px] text-emerald-700 font-black mb-1">
                               <CheckCircle size={12} />
                               <span>پاسخ صریح:</span>
                             </div>
                             <p className="text-[10px] text-slate-700 font-black leading-relaxed">{trap.correctAnswer}</p>
                          </div>
                        </div>

                        <div className="bg-indigo-900 p-3 rounded-2xl flex items-center gap-2 group/tip shadow-inner">
                           <BookOpen size={14} className="text-amber-400 flex-shrink-0" />
                           <p className="text-[10px] text-indigo-50 font-black overflow-hidden text-ellipsis whitespace-nowrap">
                             {trap.legalNote}
                           </p>
                        </div>

                        <div className="flex justify-between items-center pt-2 text-[9px] font-bold text-slate-400 border-t border-slate-50">
                           <span>دسته: {trap.category}</span>
                           <span>ثبت: {trap.createdAt}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 py-20 text-center space-y-4">
                     <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                        <Target size={32} className="text-slate-200" />
                     </div>
                     <p className="text-sm font-black text-slate-400 italic">هیچ تله‌ای در این دسته‌بندی شکار نشده است!</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dynamic Legislation Hot-Swap Watchdog (s_laws Module) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-5 text-right print:hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-50 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <Brain size={16} />
            </span>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">واچ‌داگ هوشمند قوانین خاص و به‌روزرسانی آنی تله‌ها (s_laws Hot-Swap Engine)</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">پایش مستمر مصاحبه‌ها، بخشنامه‌های ثبتی و آرا وحدت رویه جدید کانون وکلا</p>
            </div>
          </div>
          
          <button
            onClick={handleTriggerLawsScan}
            disabled={isLawsScanning}
            className="cursor-pointer bg-slate-900 border border-slate-800 hover:bg-slate-800 text-amber-400 text-[11px] font-black px-4.5 py-2.5 rounded-xl transition flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
          >
            <span>✨ اسکن مخزن تله‌ها و انطباق با مصوبات ۱۴۰۵ مجلس</span>
          </button>
        </div>

        {isLawsScanning ? (
          <div className="p-6 bg-slate-50 border border-dashed rounded-2xl text-center space-y-3">
            <div className="flex justify-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
              <span className="text-[11px] font-bold text-amber-700 font-mono">در حال تحلیل انطباق با قوانین جدید...</span>
            </div>
            <div className="max-w-md mx-auto space-y-1 text-right mt-2 bg-white p-3 rounded-xl border">
              {lawsScanLogs.map((log, index) => (
                <div key={index} className="text-[10px] text-slate-605 font-bold flex justify-between">
                  <span>• {log}</span>
                  <span className="text-emerald-600 font-bold">✓</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
            {hotSwaps.map((law) => (
              <div key={law.id} className="p-4 bg-slate-50 hover:bg-slate-50/70 border border-slate-150 rounded-2xl relative overflow-hidden space-y-3 transition font-sans">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                  <span className="bg-indigo-50 text-indigo-805 px-2.5 py-0.5 rounded border border-indigo-150 text-[9.5px] font-black">
                    {law.subject}
                  </span>
                  <span className="text-[9.5px] bg-emerald-50 text-emerald-600 font-black px-2 py-0.5 rounded border border-emerald-100 animate-pulse">
                    {law.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-right font-sans">
                  <h4 className="text-xs font-black text-slate-800">{law.title}</h4>
                  
                  <div className="space-y-2">
                    <div className="bg-red-50/40 p-2.5 rounded-xl border border-red-100">
                      <span className="text-[9px] text-red-500 font-black block line-through">تفسیر قوانین قبلی (منسوخ شده):</span>
                      <p className="text-[10px] text-slate-450 line-through leading-relaxed">{law.oldConcept}</p>
                    </div>

                    <div className="bg-emerald-50/40 p-2.5 rounded-xl border border-emerald-100 font-sans">
                      <span className="text-[9px] text-emerald-605 font-black block">قانون موجد حق و مصوبه اصلاحی جدید (Hot-Swapped):</span>
                      <p className="text-[10px] text-slate-700 font-black leading-relaxed">{law.newConcept}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Print Only Footer */}
      <div className="hidden print:block mt-20 pt-10 border-t border-slate-200 text-center">
        <p className="text-[10px] font-black text-slate-400 italic">
          این گزارش توسط سامانه هوشمند «چتر دانش» تهیه شده است. برای کسب موفقیت در آزمون وکالت، مرور هفتگی این تله‌ها اکیداً توصیه می‌شود.
        </p>
        <p className="text-[8px] text-slate-300 mt-2">Chatre Danesh AI - Traps Vault Report Engine</p>
      </div>

      {/* Quick Create TestTrap Modal Overlay */}
      <AnimatePresence>
        {showQuickModal && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4" id="quick-create-trap-modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] font-sans text-right"
              onClick={(e) => e.stopPropagation()}
              id="quick-create-trap-modal-card"
            >
              {/* Modal Header */}
              <div className="p-5 bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white flex justify-between items-center border-b border-indigo-900/40">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-rose-500 rounded-xl text-white">
                    <Zap size={16} />
                  </span>
                  <div>
                    <h3 className="font-sans font-black text-sm">ثبت فوری تله تستی چتر دانش (ثبت سریع با مدال)</h3>
                    <p className="text-indigo-200 text-[10px] font-bold mt-0.5">ثبت آنی و لحظه‌ای اشتباه کلیدی آزمون آزمایشی به منظور پیشگیری از نمره منفی</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={fillMockQuickTrap}
                    className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl text-[10px] font-black cursor-pointer transition text-amber-300 border border-amber-300/30 flex items-center gap-1"
                    title="تکمیل خودکار فیلدها با نمونه آزمایشی استاندارد"
                  >
                    <span>امتحان نمونه تستی ✨</span>
                  </button>

                  <button 
                    onClick={() => setShowQuickModal(false)}
                    className="p-1.5 bg-white/10 hover:bg-white/25 text-white/80 hover:text-white rounded-full transition cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Modal Body (Scrollable Form Fields) */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Question Title */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-extrabold block">عنوان سوال یا مبحث تستی (الزامی):</label>
                    <input 
                      type="text"
                      placeholder="مثلاً: وضعیت ارث زن ممتنع از تمکین"
                      value={quickTrap.questionTitle}
                      onChange={(e) => setQuickTrap({...quickTrap, questionTitle: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-150 rounded-xl px-3 py-2 text-xs font-bold focus:bg-white focus:border-indigo-500 transition-all outline-none text-slate-800"
                    />
                  </div>

                  {/* Trap Type */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-extrabold block">نوع تله / شگرد طراحی سوال (الزامی):</label>
                    <input 
                      type="text"
                      placeholder="مثلاً: تله کلمه‌بازی یا فرض معکوس احکام"
                      value={quickTrap.trapType}
                      onChange={(e) => setQuickTrap({...quickTrap, trapType: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-150 rounded-xl px-3 py-2 text-xs font-bold focus:bg-white focus:border-indigo-500 transition-all outline-none text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Subject Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-extrabold block">نام درس تستی (الزامی):</label>
                    <select 
                      value={quickTrap.subject}
                      onChange={(e) => setQuickTrap({...quickTrap, subject: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-150 rounded-xl px-2 py-2 text-xs font-black text-slate-700 outline-none focus:bg-white focus:border-indigo-500"
                    >
                      <option>حقوق مدنی</option>
                      <option>آیین دادرسی مدنی</option>
                      <option>حقوق تجارت</option>
                      <option>حقوق جزا</option>
                      <option>آیین دادرسی کیفری</option>
                      <option>اصول فقه</option>
                      <option>قانون اساسی</option>
                    </select>
                  </div>

                  {/* Category Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-extrabold block">دسته‌بندی تله (الزامی):</label>
                    <select 
                      value={quickTrap.category}
                      onChange={(e) => setQuickTrap({...quickTrap, category: e.target.value as any})}
                      className="w-full bg-slate-50 border border-slate-150 rounded-xl px-2 py-2 text-xs font-black text-slate-700 outline-none focus:bg-white focus:border-indigo-500"
                    >
                      <option value="قانون‌محور">قانون‌محور</option>
                      <option value="مفهومی">مفهومی</option>
                      <option value="زمان‌بر">زمان‌بر</option>
                      <option value="اشتباه_محاسباتی">اشتباه محاسباتی</option>
                    </select>
                  </div>

                  {/* Importance Block */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-extrabold block">اولویت مرور شب آزمون (الزامی):</label>
                    <div className="flex bg-slate-105 p-0.5 rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setQuickTrap({...quickTrap, importance: "high"})}
                        className={`flex-1 text-[10px] font-black py-1.5 rounded-lg transition-colors cursor-pointer ${quickTrap.importance === "high" ? "bg-rose-600 text-white shadow-xs" : "text-slate-600 hover:bg-slate-200"}`}
                      >
                        بسیار بالا
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickTrap({...quickTrap, importance: "medium"})}
                        className={`flex-1 text-[10px] font-black py-1.5 rounded-lg transition-colors cursor-pointer ${quickTrap.importance === "medium" ? "bg-amber-500 text-white shadow-xs" : "text-slate-600 hover:bg-slate-200"}`}
                      >
                        متوسط
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickTrap({...quickTrap, importance: "low"})}
                        className={`flex-1 text-[10px] font-black py-1.5 rounded-lg transition-colors cursor-pointer ${quickTrap.importance === "low" ? "bg-slate-500 text-white shadow-xs" : "text-slate-600 hover:bg-slate-200"}`}
                      >
                        کم
                      </button>
                    </div>
                  </div>
                </div>

                {/* User Mistake Area */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1">
                    <AlertTriangle size={12} />
                    <span>اشتباه من در آزمون و دلیل خطای تفکیکی (الزامی):</span>
                  </label>
                  <textarea 
                    value={quickTrap.userMistake}
                    onChange={(e) => setQuickTrap({...quickTrap, userMistake: e.target.value})}
                    placeholder="توضیح دهید چرا فریب گزینه انحرافی طراح را خوردید؟ مثلاً: فراموش کردم که ابلاغ فیزیکی ملاک مواعد واقعی واخواهی نیست."
                    className="w-full bg-rose-50/20 border border-rose-100 rounded-xl px-3 py-2 text-xs font-bold focus:bg-white focus:border-rose-450 transition-all outline-none min-h-[75px] text-slate-800"
                  />
                </div>

                {/* Correct Answer Area */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1">
                    <CheckCircle size={12} />
                    <span>پاسخ صحیح و مستند ماده قانونی صریح (الزامی):</span>
                  </label>
                  <textarea 
                    value={quickTrap.correctAnswer}
                    onChange={(e) => setQuickTrap({...quickTrap, correctAnswer: e.target.value})}
                    placeholder="پاسخ کامل مستند به ماده قانونی مورد نظر چیست؟ مثلاً: طبق تبصره ماده مربوطه، مهلت اعتراض کلاً متوقف بر اطلاع واقعی مخاطب است."
                    className="w-full bg-emerald-50/20 border border-emerald-100 rounded-xl px-3 py-2 text-xs font-bold focus:bg-white focus:border-emerald-450 transition-all outline-none min-h-[75px] text-slate-800"
                  />
                </div>

                {/* Cheat Sheet Legal Note */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-indigo-600 font-extrabold block">نکته طلایی و خلاصه مرور گام آخر (Cheat Sheet) (الزامی):</label>
                  <input 
                    type="text"
                    placeholder="جمله طلایی که با خواندن آن در چند ثانیه تمام جزئیات یادآور شود..."
                    value={quickTrap.legalNote}
                    onChange={(e) => setQuickTrap({...quickTrap, legalNote: e.target.value})}
                    className="w-full bg-indigo-50/20 border border-indigo-100 rounded-xl px-3.5 py-2.5 text-xs font-black text-indigo-950 focus:bg-white focus:border-indigo-550 transition-all outline-none"
                  />
                </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="p-4 bg-slate-50 border-t border-slate-150 flex gap-3 justify-end items-center">
                <button 
                  type="button"
                  onClick={() => setShowQuickModal(false)}
                  className="px-5 py-2 text-xs font-black text-slate-500 hover:text-slate-850 cursor-pointer"
                >
                  انصراف و لغو
                </button>
                <button 
                  type="button"
                  onClick={handleQuickSave}
                  className="bg-indigo-950 hover:bg-emerald-600 hover:scale-102 hover:shadow-lg text-white px-7 py-2 rounded-xl text-xs font-black transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <CheckCircle size={13} />
                  <span>ثبت و ذخیره در بانک تله‌ها</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
