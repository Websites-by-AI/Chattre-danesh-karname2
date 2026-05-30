import { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, RotateCw, Coffee, Brain, Volume2, VolumeX, 
  Bell, BellOff, HelpCircle, Sparkles, CheckCircle2, ChevronRight, 
  AlertCircle, LayoutGrid, Timer, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { addSystemLog } from "../lib/syslogs";

interface Toast {
  id: string;
  title: string;
  message: string;
  type: "success" | "info" | "warning";
}

const MOTIVATIONAL_QUOTES = {
  work: [
    "موفقیت در آزمون کانون حاصل استمرار متمرکز است. هر ثانیه تمرکز شما را به پروانه وکالت نزدیک‌تر می‌کند.",
    "روی متن صریح قانون و استدلال‌های حقوقی متمرکز بمانید. تله‌های تستی فقط با تمرکز عمیق غلبه می‌شوند.",
    "زمان شما ارزشمندترین سرمایه کایزن شماست. تمام عوامل حواس‌پرتی را خاموش و تفکر حقوقی خود را بکار بگیرید.",
    "آرامش، کلید استخراج مفاهم اصول فقه و پیچیدگی‌های تجارت است. نفس عمیقی بکشید و ادامه دهید."
  ],
  break: [
    "استراحت کوتاه حافظه فعال شما را بازسازی می‌کند. چند دقیقه چشم از صفحه بردارید.",
    "نوشیدن آب و حرکت کششی عضلات ذهن را برای فاز تستی نفس‌گیر بعدی کالیبره می‌کند.",
    "زمان استراحت، پاداش تلاش شماست. بگذارید مغزتان اطلاعات پارت قبل را سازماندهی کند.",
    "آماده برای دور تکمیلی؟ استراحت که تمام شد پرقدرت به سراغ مواد قانونی می‌رویم."
  ]
};

const POPULAR_SUBJECTS = [
  "حقوق مدنی",
  "آیین دادرسی مدنی",
  "حقوق تجارت",
  "اصول فقه & متون فقه",
  "حقوق جزا",
  "آیین دادرسی کیفری",
  "حقوق اساسی & قوانین خاص"
];

export default function PomodoroTimer() {
  // Timer durations (in minutes)
  const [workTime, setWorkTime] = useState(25);
  const [shortBreak, setShortBreak] = useState(5);
  const [longBreak, setLongBreak] = useState(15);
  
  const [mode, setMode] = useState<"work" | "shortBreak" | "longBreak">("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState("حقوق مدنی");
  const [customSubject, setCustomSubject] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  
  // Notifications Permissions State
  const [notificationStatus, setNotificationStatus] = useState<NotificationPermission | "unsupported">("default");
  
  // Custom Toast notification states
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [currentQuoteIdx, setCurrentQuoteIdx] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync initial state if durations change
  useEffect(() => {
    if (!isActive) {
      if (mode === "work") setTimeLeft(workTime * 60);
      else if (mode === "shortBreak") setTimeLeft(shortBreak * 60);
      else if (mode === "longBreak") setTimeLeft(longBreak * 60);
    }
  }, [workTime, shortBreak, longBreak, mode, isActive]);

  // Check notification support on load
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("Notification" in window) {
        setNotificationStatus(Notification.permission);
        // Load completed sessions count from local storage
        const savedCount = localStorage.getItem("chatre_pomodoro_completed_count");
        if (savedCount) {
          try {
            setCompletedSessions(parseInt(savedCount, 10));
          } catch(e) {}
        }
      } else {
        setNotificationStatus("unsupported");
      }
    }
  }, []);

  // Update motivational quote when mode changes
  useEffect(() => {
    const quotes = mode === "work" ? MOTIVATIONAL_QUOTES.work : MOTIVATIONAL_QUOTES.break;
    const randomIdx = Math.floor(Math.random() * quotes.length);
    setCurrentQuoteIdx(randomIdx);
  }, [mode]);

  // Toast adder
  const addToast = (title: string, message: string, type: "success" | "info" | "warning") => {
    const id = `toast-${Date.now()}`;
    const newToast = { id, title, message, type };
    setToasts(prev => [...prev, newToast]);
    
    // Auto remove toast after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5500);
  };

  // Synthesize soft procedural beeps to bypass media loading
  const playPerfectChime = (toneType: "start" | "end" | "alert") => {
    if (isMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const playTone = (frequency: number, startTime: number, duration: number, type: OscillatorType = "sine") => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.05);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      if (toneType === "start") {
        // Upward pleasant arpeggio
        playTone(523.25, ctx.currentTime, 0.25); // C5
        playTone(659.25, ctx.currentTime + 0.15, 0.25); // E5
        playTone(783.99, ctx.currentTime + 0.3, 0.4); // G5
      } else if (toneType === "end") {
        // Celebratory alert chime
        playTone(880.00, ctx.currentTime, 0.2, "triangle"); // A5
        playTone(880.00, ctx.currentTime + 0.15, 0.2, "triangle");
        playTone(1046.50, ctx.currentTime + 0.3, 0.5, "sine"); // C6
      } else {
        // Short double click accent sound
        playTone(440.00, ctx.currentTime, 0.1); 
        playTone(554.37, ctx.currentTime + 0.08, 0.15);
      }
    } catch (e) {
      console.warn("Audio chime block:", e);
    }
  };

  // Trigger Native browser Notification & Fallback to UI Toast
  const triggerSystemNotification = (title: string, text: string) => {
    // 1. Native Notification
    if (notificationStatus === "granted") {
      try {
        const notification = new Notification(title, {
          body: text,
          icon: "https://ais-dev-q2aadunitatthzoloinz7a-58110825943.europe-west2.run.app/favicon.ico",
          tag: "chatre-pomodoro",
          requireInteraction: true
        });
        
        notification.onclick = () => {
          window.focus();
        };
      } catch (e) {
        console.warn("Browser iframe security blocked direct instantiation of Notification constructor.", e);
      }
    }
    
    // 2. Fallback UI Toast Popup (Visible regardless of browser context)
    addToast(title, text, mode === "work" ? "success" : "info");
    
    // 3. Log on centralized administrative hub
    const detailLog = `پومودورو [${mode === "work" ? "تمرکز عمیق" : "استراحت بلند/کوتاه"}] - درس مورد مطالعه: ${selectedSubject} - جزئیات: ${text}`;
    addSystemLog("سیستم مدیریت تمایز ذهنی داوطلب (Pomodoro)", "داوطلب آزمون کانون", detailLog);
  };

  // Request browser Notification API permissions
  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      addToast("عدم پشتیبانی سخت‌افزاری", "مرورگر شما از قابلیت ارسال اعلان سیستم عامل پشتیبانی نمی‌کند.", "warning");
      return;
    }
    
    try {
      playPerfectChime("alert");
      const perm = await Notification.requestPermission();
      setNotificationStatus(perm);
      if (perm === "granted") {
        addToast("دسترسی صادر شد ✓", "از این پس اطلاعیه‌های شروع و پایان مطالعه در پس‌زمینه و روی صفحه نمایش داده می‌شوند.", "success");
        addSystemLog("اجازه دسترسی به اعلان ها", "داوطلب", "کاربر سیستم اجازه دسترسی مرورگر به نوتیفیکیشن‌ها را برای یادآور کایزن صادر کرد.");
      } else {
        addToast("دسترسی محدود شد", "اعلان‌ها در مرورگر مسدود شدند. برای فعال‌سازی مجدد لطفا از نوار آدرس روی ایکون قفل کلیک کنید.", "warning");
      }
    } catch (e) {
      addToast("خطا در درخواست دسترسی", "لطفاً این گزینه را در تب جدید خارج از آی‌فریم شبیه‌سازی تست کنید.", "warning");
    }
  };

  // Timer Core Interval Logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsActive(false);
            
            // Timer Finished actions
            handleTimerCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, mode, workTime, shortBreak, longBreak]);

  // Handle completion events of any phase
  const handleTimerCompletion = () => {
    playPerfectChime("end");
    const activeSubjectName = customSubject.trim() ? customSubject.trim() : selectedSubject;
    
    if (mode === "work") {
      const nextCount = completedSessions + 1;
      setCompletedSessions(nextCount);
      localStorage.setItem("chatre_pomodoro_completed_count", String(nextCount));
      
      const switchLong = nextCount % 4 === 0;
      const nextModeName = switchLong ? "استراحت طولانی" : "استراحت کوتاه";
      
      triggerSystemNotification(
        "🏁 پایان بازه تمرکز طلایی کایزن!",
        `پک ۲۵ دقیقه‌ای مطالعه عمیق بر روی مباحث درس «${activeSubjectName}» با فرکانس متوازن ایده آل به پایان رسید. اکنون زمان ۵ الی ۱۵ دقیقه ${nextModeName} است.`
      );
      
      // Auto-switch to break
      if (switchLong) {
        setMode("longBreak");
        setTimeLeft(longBreak * 60);
      } else {
        setMode("shortBreak");
        setTimeLeft(shortBreak * 60);
      }
    } else {
      // Break is finished
      triggerSystemNotification(
        "⚡ استراحت به پایان رسید!",
        `آماده جهت شروع دور متمرکز بعدی از برنامه مطالعاتی چتر دانش با موضوع «${activeSubjectName}» هستید؟ روی «شروع فرآیند» ضربه بزنید.`
      );
      setMode("work");
      setTimeLeft(workTime * 60);
    }
  };

  // Manual Trigger: Start / Pause
  const toggleTimer = () => {
    playPerfectChime("alert");
    if (!isActive) {
      // Start
      const activeSubjectName = customSubject.trim() ? customSubject.trim() : selectedSubject;
      const title = mode === "work" ? "⏳ آغاز تایمر تمرکز عمیق" : "☕ شروع پارت استراحت";
      const body = mode === "work" 
        ? `بازه هوشمند برای خواندن مباحث «${activeSubjectName}» کانون وکلا برقرار شد. به مدت ${workTime} دقیقه روی قانون تمرکز کنید.`
        : `پارت بازیابی ذهنی به مدت ${mode === "shortBreak" ? shortBreak : longBreak} دقیقه فعال شد. از مانیتور فاصله بگیرید.`;
        
      triggerSystemNotification(title, body);
    }
    setIsActive(!isActive);
  };

  // Manual Trigger: Reset / Clear
  const resetTimer = () => {
    playPerfectChime("alert");
    setIsActive(false);
    if (mode === "work") {
      setTimeLeft(workTime * 60);
    } else if (mode === "shortBreak") {
      setTimeLeft(shortBreak * 60);
    } else {
      setTimeLeft(longBreak * 60);
    }
    addToast("بازنشانی تایمر", "شمارنده معکوس فرکانس مجدداً از ابتدا پیکربندی شد.", "info");
  };

  // Choose dynamic Pre-sets tailored to standard legal courses
  const applyPreset = (work: number, sBreak: number, lBreak: number, presetName: string) => {
    playPerfectChime("alert");
    setIsActive(false);
    setWorkTime(work);
    setShortBreak(sBreak);
    setLongBreak(lBreak);
    setMode("work");
    setTimeLeft(work * 60);
    addToast("اعمال الگوی کایزن جدید", `ریتم پومودوروی شما بر روی قالب «${presetName}» تنظیم گردید.`, "success");
  };

  // Helper format seconds into MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    const pad = (val: number) => String(val).padStart(2, "0");
    
    // Convert to Persian numbers
    const toPersianNum = (n: string) => {
      const p = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
      return n.replace(/[0-9]/g, (w) => p[parseInt(w, 10)]);
    };
    
    return `${toPersianNum(pad(m))}:${toPersianNum(pad(s))}`;
  };

  // Standard Persian number transformer for counters
  const toPersianNum = (n: number | string) => {
    const p = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return String(n).replace(/[0-9]/g, (w) => p[parseInt(w, 10)]);
  };

  // Percent calc for circle offset
  const maxTimeInSession = (mode === "work" ? workTime : (mode === "shortBreak" ? shortBreak : longBreak)) * 60;
  const progressPercent = Math.max(0, Math.min(100, (1 - timeLeft / (maxTimeInSession || 1)) * 100));

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 text-right relative overflow-hidden" id="pomodoro-intelligent-reminder-hub">
      {/* Absolute floating toasts for instant viewport alerts */}
      <div className="absolute top-4 left-4 z-50 space-y-2 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.95 }}
              className={`p-4 rounded-2xl shadow-xl border flex gap-3 text-right pointer-events-auto ${
                toast.type === "success" 
                  ? "bg-slate-900 border-emerald-500/20 text-white" 
                  : toast.type === "warning"
                  ? "bg-amber-950 border-amber-500/20 text-white"
                  : "bg-slate-900 border-slate-800 text-white"
              }`}
            >
              <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center bg-white/5 border border-white/10">
                {toast.type === "success" && <Sparkles size={16} className="text-emerald-400 animate-spin-slow" />}
                {toast.type === "warning" && <AlertCircle size={16} className="text-amber-400 animate-pulse" />}
                {toast.type === "info" && <Timer size={16} className="text-indigo-400" />}
              </div>
              <div className="space-y-1">
                <h5 className="text-xs font-black">{toast.title}</h5>
                <p className="text-[10px] text-slate-300 leading-relaxed font-semibold">{toast.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Title & Top Configuration row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-indigo-50 text-indigo-700 text-[10px] rounded-lg font-black border border-indigo-100 uppercase tracking-wide">
              سیستم کایزن
            </span>
            <h3 className="text-md font-black text-slate-900 flex items-center gap-1.5">
              <Brain size={18} className="text-indigo-600 animate-pulse" />
              <span>پیشگاه همزمان پومودورو و دستیار یادآور مطالعه چتر دانش</span>
            </h3>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed font-medium">
            تکنیک هوشمند مینی‌فرکانس تمرکز جهت یادآوری خودکار فازهای شروع صریح‌خوانی کتب مرجع قانون کانون وکلا و فترت‌های بازیابی مغز بازه به بازه.
          </p>
        </div>

        {/* Action icons / setup */}
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-center ${
              isMuted 
                ? "bg-red-50 border-red-150 text-red-600 hover:bg-red-100" 
                : "bg-slate-50 border-slate-150 text-slate-700 hover:bg-slate-100"
            }`}
            title={isMuted ? "وصل کردن صدای هشدار" : "بی‌صدا کردن صدای هشدار فازها"}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          {/* Core system browser notification authorization button */}
          {notificationStatus === "granted" ? (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-800 text-[11px] font-bold rounded-xl border border-emerald-200">
              <Bell size={13} className="text-emerald-600" />
              <span>اعلان مرورگر فعال است ✓</span>
            </div>
          ) : (
            <button
              onClick={requestNotificationPermission}
              className={`px-3 py-2 text-[11px] font-black rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                notificationStatus === "denied"
                  ? "bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-600 shadow-md"
              }`}
            >
              <BellOff size={13} className={notificationStatus !== "denied" ? "animate-bounce" : ""} />
              <span>{notificationStatus === "denied" ? "اعلان مرورگر مسدود است (راهنما)" : "فعال‌سازی هوشمند اعلان‌های سیستمی مرورگر"}</span>
            </button>
          )}
        </div>
      </div>

      {notificationStatus === "denied" && (
        <div className="bg-amber-50/50 border border-amber-100 p-3 rounded-2xl text-[10px] text-amber-800 leading-relaxed font-semibold flex items-start gap-2">
          <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>نکته مهم در مورد اعلان‌های مسدود شده:</strong> تنظیم خودکار اعلان مرورگر در حال حاضر توسط تنظیمات حریم خصوصی شما یا آی‌فریم شبیه‌ساز غیرفعال است. جهت رفع این مسئله، در مرورگر خود روی نماد قفل آدرس‌بار (آیکون کنار URL دامنه‌تان) کلیک نموده و سطح دسترسی Notification را به مجاز تغییر دهید تا از هشدارهای پاپ‌آپ صامت بهره‌مند گردید. همزمان ما همواره اعلان‌های درونی کانون چتر دانش را روی صفحه به صورت زنده نمایش می‌دهیم!
          </span>
        </div>
      )}

      {/* Main Workspace split into Timer and Subject selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-gradient-to-tr from-slate-50 to-blue-50/20 p-6 rounded-3xl border border-slate-100/50 relative">

        {/* Circle Progressive Radial and Main numeric countdown col-md-5 */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-4">
          <div className="relative w-44 h-44 flex items-center justify-center bg-white rounded-full shadow-inner border border-slate-100">
            {/* SVG circle stroke representation to trace progress elegant */}
            <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-slate-100 fill-none"
                strokeWidth="5"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="44"
                className={`fill-none transition-colors duration-300 ${
                  mode === "work" 
                    ? "stroke-indigo-600" 
                    : mode === "shortBreak" 
                    ? "stroke-emerald-500" 
                    : "stroke-purple-500"
                }`}
                strokeWidth="5.5"
                strokeDasharray="276.4"
                initial={{ strokeDashoffset: 276.4 }}
                animate={{ strokeDashoffset: 276.4 - (276.4 * progressPercent) / 100 }}
                transition={{ duration: 0.8 }}
                strokeLinecap="round"
              />
            </svg>

            {/* Inner text countdown */}
            <div className="text-center space-y-1 relative z-10">
              <span className={`text-[10px] font-black tracking-wide uppercase px-2 py-0.5 rounded-full ${
                mode === "work" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : mode === "shortBreak" 
                  ? "bg-emerald-50 text-emerald-700" 
                  : "bg-purple-50 text-purple-700"
              }`}>
                {mode === "work" ? "پارت صریح‌خوانی" : mode === "shortBreak" ? "استراحت کوتاه" : "استراحت بلند"}
              </span>
              <div className="text-3xl font-mono font-extrabold text-slate-900 tracking-tight select-none">
                {formatTime(timeLeft)}
              </div>
              <div className="text-[10px] text-slate-400 font-bold">
                حالت: {mode === "work" ? "تمرکز عمیق" : "ریکاوری کوتاه"}
              </div>
            </div>
          </div>

          {/* Quick core control buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTimer}
              className={`cursor-pointer px-6 py-2.5 rounded-full font-black text-xs flex items-center gap-1.5 transition-all shadow-md ${
                isActive 
                  ? "bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/10" 
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10"
              }`}
            >
              {isActive ? <Pause size={14} /> : <Play size={14} />}
              <span>{isActive ? "توقف موقت" : "شروع فرآیند تمرکز"}</span>
            </button>

            <button
              onClick={resetTimer}
              className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition rounded-full cursor-pointer"
              title="بازنشانی مجدد به شروع پارت"
            >
              <RotateCw size={14} />
            </button>
          </div>
        </div>

        {/* Selection study courses and configured presets col-md-7 */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Preset selections tabs customized for chatredanesh legal course hours */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold block">انتخاب ریتم و الگوی کایزن زمانی براساس پیچیدگی دروس کانون:</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => applyPreset(25, 5, 15, "پومودورو کلاسیک")}
                className={`px-3 py-2.5 rounded-2xl border text-right transition cursor-pointer text-xs flex items-center gap-2 ${
                  workTime === 25 
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm font-black" 
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-bold"
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${workTime === 25 ? "bg-white" : "bg-indigo-400"}`} />
                <div className="flex-1">
                  <span className="block font-black text-[11px]">پومودورو کلاسیک (۲۵د)</span>
                  <span className="block text-[9px] opacity-80 mt-0.5">۵د استراحت / ۴ پارت</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => applyPreset(50, 10, 20, "کایزن حقوق مدنی و جزا")}
                className={`px-3 py-2.5 rounded-2xl border text-right transition cursor-pointer text-xs flex items-center gap-2 ${
                  workTime === 50 
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm font-black" 
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-bold"
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${workTime === 50 ? "bg-white" : "bg-emerald-400"}`} />
                <div className="flex-1">
                  <span className="block font-black text-[11px]">قوانین سنگین (۵۰د)</span>
                  <span className="block text-[9px] opacity-80 mt-0.5">۱۰د استراحت اختصاصی</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => applyPreset(60, 15, 30, "آزمون شبیه‌ساز زمان‌دار")}
                className={`px-3 py-2.5 rounded-2xl border text-right transition cursor-pointer text-xs flex items-center gap-2 ${
                  workTime === 60 
                    ? "bg-purple-600 text-white border-purple-600 shadow-sm font-black" 
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 font-bold"
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${workTime === 60 ? "bg-white" : "bg-purple-400"}`} />
                <div className="flex-1">
                  <span className="block font-black text-[11px]">پک شبیه‌سازی تست (۶۰د)</span>
                  <span className="block text-[9px] opacity-80 mt-0.5">۱۵د رهاسازی کامل ذهن</span>
                </div>
              </button>
            </div>
          </div>

          {/* Subject selection bound to active studied text book */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-slate-500 font-bold block">نام کتاب قانون یا درس حقوقی که الان به آن متعهد هستید:</label>
              <span className="text-[9px] font-bold text-indigo-700">اتصال به پایش تله‌های تستی</span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
              {POPULAR_SUBJECTS.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(sub);
                    setCustomSubject("");
                    playPerfectChime("alert");
                  }}
                  className={`px-2 py-1.5 rounded-lg border text-center text-[10px] font-black transition cursor-pointer truncate ${
                    selectedSubject === sub && !customSubject
                      ? "bg-slate-900 border-slate-900 text-white" 
                      : "bg-white border-slate-150 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Manual input case */}
            <div className="relative">
              <input
                type="text"
                placeholder="ثبت درس حقوقی دلخواه دیگر..."
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="w-full text-xs font-black p-3 bg-white border border-slate-200 rounded-xl focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-right pr-9"
              />
              <BookOpen size={14} className="absolute right-3 top-3.5 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Motivational Bottom Box & Counter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 text-white p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3 text-right">
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 shrink-0 flex items-center justify-center text-amber-400">
            {mode === "work" ? <Brain size={18} className="animate-pulse" /> : <Coffee size={18} />}
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] text-slate-400 font-bold block">توصیه مشاوری کایزن در این پاسخ زمانی:</span>
            <p className="text-[11px] text-slate-200 leading-relaxed font-semibold">
              {MOTIVATIONAL_QUOTES[mode === "work" ? "work" : "break"][currentQuoteIdx]}
            </p>
          </div>
        </div>

        {/* Counter of completed sessions for motivation retention */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-2 px-4 shrink-0 text-center min-w-[120px]">
          <span className="text-[8px] text-slate-400 block font-black">پومودوروهای موفق امروز</span>
          <div className="flex items-center justify-center gap-1.5 mt-0.5">
            <CheckCircle2 size={13} className="text-emerald-450" />
            <span className="font-mono text-base font-extrabold text-white animate-pulse">
              {toPersianNum(completedSessions)} پارت
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
