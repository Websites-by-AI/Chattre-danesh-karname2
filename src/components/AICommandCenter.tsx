import React from "react";
import { 
  Zap, Brain, ShieldAlert, Target, TrendingUp, AlertTriangle, 
  CheckCircle, Clock, HeartPulse, Activity, Bell
} from "lucide-react";
import { motion } from "motion/react";
import { toPersianNum } from "../lib/utils";

interface AICommandCenterProps {
  studentName: string;
  readinessScore: number;
  anxiety: number;
  fatigue: number;
  criticalTraps: number;
  lawUpdates: number;
  successRate: number;
  onQuickAction: (type: string) => void;
}

export default function AICommandCenter({ 
  studentName, 
  readinessScore, 
  anxiety, 
  fatigue, 
  criticalTraps, 
  lawUpdates, 
  successRate,
  onQuickAction 
}: AICommandCenterProps) {
  
  const getStatusInference = () => {
    if (fatigue > 75) return { 
      label: "وضعیت بحرانی (اشباع ذهن)", 
      color: "text-rose-500", 
      bg: "bg-rose-50", 
      border: "border-rose-100",
      advice: "مغز شما در حالت 'حفاظت انتخابی' است. ادامه مطالعه باعث تثبیت اشتباهات می‌شود. ۳ ساعت خواب عمیق الزامی است."
    };
    if (anxiety > 70) return { 
      label: "هشدار اضطراب (شتاب تستی)", 
      color: "text-amber-600", 
      bg: "bg-amber-50", 
      border: "border-amber-100",
      advice: "الگوی پاسخگویی شما شتاب‌زده است. قبل از شروع مبحث مدنی، تمرین تمرکز آلفا را انجام دهید."
    };
    if (readinessScore > 80) return { 
      label: "وضعیت کوانتومی (آمادگی عالی)", 
      color: "text-emerald-600", 
      bg: "bg-emerald-50", 
      border: "border-emerald-100",
      advice: "تراز شناختی شما عالی است. بهترین زمان برای حل 'تله‌های حقوق تجارت کانون' همین الان است." 
    };
    return { 
      label: "ثبات درسی (در حال پیشرفت)", 
      color: "text-indigo-600", 
      bg: "bg-indigo-50", 
      border: "border-indigo-100",
      advice: "روند مطالعه شما منظم است. برای افزایش تراز، روی تثبیت مواعد آیین دادرسی متمرکز شوید."
    };
  };

  const status = getStatusInference();

  return (
    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden font-sans text-right">
      {/* Top Identity & AI Bar */}
      <div className="bg-gradient-to-l from-slate-900 to-indigo-950 p-6 text-white relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-right">
            <h2 className="text-xl font-black flex items-center gap-2 justify-center md:justify-start">
              <span>سلام {studentName} عزیز؛ خلبان خودکار چتر دانش روشن است</span>
              <Zap size={20} className="text-amber-400 fill-amber-400 animate-pulse" />
            </h2>
            <p className="text-indigo-200/70 text-xs font-bold">
              آخرین تحلیل بیومتریک و آمار تست‌های شما در ثانیه جاری تجمیع شد.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className={`px-4 py-2 rounded-2xl border backdrop-blur-md flex items-center gap-2 ${status.bg} ${status.border}`}>
               <div className="text-right">
                  <span className={`text-[9px] font-black uppercase tracking-tighter block ${status.color}`}>وضعیت سیستم عصبی</span>
                  <span className={`text-xs font-black ${status.color}`}>{status.label}</span>
               </div>
               <HeartPulse size={18} className={`${status.color} animate-bounce`} />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gauge Section (4 cols) */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center border-l border-slate-50 pl-4 space-y-4">
           <div className="relative w-48 h-48">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                <motion.circle 
                  cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                  strokeDasharray={553}
                  initial={{ strokeDashoffset: 553 }}
                  animate={{ strokeDashoffset: 553 - (553 * readinessScore) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeLinecap="round"
                  className={readinessScore > 75 ? "text-emerald-500" : readinessScore > 50 ? "text-amber-500" : "text-rose-500"} 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5">
                 <span className="text-4xl font-black text-slate-800 font-sans">{toPersianNum(readinessScore)}٪</span>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تراز آمادگی وکالت</span>
              </div>
           </div>
           
           <div className="grid grid-cols-2 gap-2 w-full">
              <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-bold">نرخ موفقیت</span>
                <span className="text-xs font-black text-slate-700">{toPersianNum(successRate)}٪</span>
              </div>
              <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                <span className="text-[10px] text-slate-400 block font-bold">پایداری ذهنی</span>
                <span className="text-xs font-black text-slate-700">{toPersianNum(100 - fatigue)}٪</span>
              </div>
           </div>
        </div>

        {/* Intelligence Actions (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className={`p-5 rounded-3xl border-2 border-dashed ${status.border} ${status.bg} relative overflow-hidden group`}>
            <div className="flex gap-4 items-start relative z-10">
               <div className={`p-3 rounded-2xl ${status.color.replace('text-', 'bg-')}/10`}>
                 <Brain size={24} className={status.color} />
               </div>
               <div className="space-y-1.5 flex-1">
                 <h3 className={`text-sm font-black ${status.color}`}>مأموریت پیشنهادی کوانتومی برای شما:</h3>
                 <p className="text-xs text-slate-700 font-bold leading-relaxed">
                   {status.advice}
                 </p>
               </div>
               <button 
                onClick={() => onQuickAction("mission")}
                className={`px-4 py-2 rounded-xl text-[10px] font-black text-white transition hover:scale-105 active:scale-95 cursor-pointer ${status.color.replace('text-', 'bg-')}`}
               >
                 تأیید مأموریت 🚀
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Law Alert */}
            <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100 flex items-center justify-between group cursor-pointer hover:bg-amber-50 transition" onClick={() => onQuickAction("laws")}>
               <div className="flex items-center gap-3">
                 <div className="p-2 bg-white rounded-xl shadow-sm text-amber-600">
                    <Bell size={18} className={lawUpdates > 0 ? "animate-swing" : ""} />
                 </div>
                 <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-black block">قوانین خاص جدید</span>
                    <span className="text-xs font-black text-slate-800">{toPersianNum(lawUpdates)} مورد تغییر داغ (Hot-Swap)</span>
                 </div>
               </div>
               <ChevronLeft size={16} className="text-slate-300 group-hover:text-amber-500 transition" />
            </div>

            {/* Traps Alert */}
            <div className="bg-rose-50/40 p-4 rounded-2xl border border-rose-100 flex items-center justify-between group cursor-pointer hover:bg-rose-50 transition" onClick={() => onQuickAction("traps")}>
               <div className="flex items-center gap-3">
                 <div className="p-2 bg-white rounded-xl shadow-sm text-rose-600">
                    <Target size={18} />
                 </div>
                 <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-black block">تله‌های تستی بحرانی</span>
                    <span className="text-xs font-black text-slate-800">{toPersianNum(criticalTraps)} مورد نیاز به مرور فوری</span>
                 </div>
               </div>
               <ChevronLeft size={16} className="text-slate-300 group-hover:text-rose-500 transition" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronLeft({ size, className }: { size: number, className: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
