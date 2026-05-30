import { useState } from "react";
import { MessageSquare, Bell, Sliders, TrendingUp, AlertTriangle, ShieldAlert, Check, Smartphone, Send, History } from "lucide-react";
import { Student, ParentingAlert } from "../types";

interface ParentsViewProps {
  student: Student;
}

export default function ParentsView({ student }: ParentsViewProps) {
  const [alerts, setAlerts] = useState<ParentingAlert[]>([
    { id: "1", type: "success", message: `داوطلب گرامی در مبحث ارث حقوق مدنی با بهبود چشمگیر ۳۲٪ تراز علمی مواجه شده و رتبه اول آزمون دوره‌ای را از آن خود کرد.`, date: "۲۹ اردیبهشت" },
    { id: "2", type: "warning", message: `کاهش ریتم مطالعه در شیفت عصر روز گذشته (افت تمرکز در تست‌زنی متون فقه) گزارش شد. برنامه کایزن ترمیمی به طور خودکار صادر گردید.`, date: "۱۵ اردیبهشت" },
    { id: "3", type: "info", message: `ساعت مطالعه خالص ثبت شده دیروز: ۷ ساعت کامل شامل تسلط بر مواد قوانین خاص آیین دادرسی مدنی.`, date: "۱۴ اردیبهشت" }
  ]);

  // --- PARENTAL SMS GATEWAY STATE ---
  const [smsTemplate, setSmsTemplate] = useState<"A" | "B" | "C">("A");
  const [customPhone, setCustomPhone] = useState("09123456789");
  const [sentSmsLedger, setSentSmsLedger] = useState<{ id: string; content: string; date: string; status: "delivered" | "pending" }[]>([
    { id: "sms-1", content: `حامی گرامی، داوطلب وکالت ${student.name} در آخرین آزمون کارگاهی به تراز کل پیشرفته ۵۵۷۵ دست یافته است. رتبه تقریبی: ۹۲ کشوری.`, date: "۲۹ اردیبهشت - ۱۰:۴۵", status: "delivered" }
  ]);
  const [sendingSms, setSendingSms] = useState(false);

  const getSmsPreviewContent = (tpl: "A" | "B" | "C") => {
    if (tpl === "A") {
      return `حامی گرامی تراز کارنامه جدید ${student.name} صادر شد. تراز کل: ۵۵۷۵ (رشد تراز جدید نسبت به تراز قبلی). دپارتمان سنجش چتر دانش.`;
    }
    if (tpl === "B") {
      return `ملاقات مشاور علمی با داوطلب ${student.name} انجام شد. تصمیم ترمیمی: ارتقای ۲ ساعت فشرده تست‌زنی آیین دادرسی مدنی.`;
    }
    return `حامی گرامی، پرداخت قسط سوم شهریه شبیه‌ساز وکالت و قضاوت فرزند شما با موفقیت تایید شد. مانده معوقه: تسویه نهایی.`;
  };

  const handleSendMockSms = () => {
    setSendingSms(true);
    setTimeout(() => {
      const newSms = {
        id: `sms-${Date.now()}`,
        content: getSmsPreviewContent(smsTemplate),
        date: "هم‌اکنون",
        status: "delivered" as const
      };
      setSentSmsLedger(prev => [newSms, ...prev]);
      setSendingSms(false);
    }, 1200);
  };

  const [notifSms, setNotifSms] = useState(true);
  const [notifDrop, setNotifDrop] = useState(true);
  const [notifProgress, setNotifProgress] = useState(true);
  const [notifCounselor, setNotifCounselor] = useState(false);

  const handleToggleSmsAlert = (config: string) => {
    if (config === "notifSms") setNotifSms(!notifSms);
    if (config === "notifDrop") setNotifDrop(!notifDrop);
    if (config === "notifProgress") setNotifProgress(!notifProgress);
    if (config === "notifCounselor") setNotifCounselor(!notifCounselor);
  };

  return (
    <div className="space-y-6" id="parents-view-container">
      {/* Visual Welcome Board */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm bg-gradient-to-tr from-indigo-50/10 to-transparent text-right">
        <div>
          <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 inline-block mb-1.5">سامانه پایش والدین چتر دانش</span>
          <h2 className="text-xl font-black text-slate-900">پورتال پایش و نظارت برخط والدین و حامیان علمی</h2>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            اولیاء محترم؛ در این صفحه می‌توانید تراز علمی آزمون‌های شبیه‌ساز، میزان پیشرفت درصدی دروس، هشدارهای مشاور تخصصی و استریک‌های روزانه داوطلب گرامی **{student.name}** را مانیتور کنید.
          </p>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3">
          <Bell className="text-slate-500" size={24} />
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-bold block">شماره تماس پیامک اضطراری حامی</span>
            <span className="text-xs font-mono font-bold text-slate-800">0912****628</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-right">
        {/* Statistics and alerts summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4" id="parent-messages-timeline">
            <span className="font-bold text-slate-805 text-sm block flex items-center gap-1.5 border-b border-slate-50 pb-2 text-right justify-start">
              <MessageSquare className="text-blue-900" size={18} />
              <span>اعلانات خودکار و بازخورد مربیان ناظر موسسه چتر دانش</span>
            </span>

            <div className="space-y-3">
              {alerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`p-4 rounded-2xl border flex gap-4 items-start text-right ${
                    alert.type === "success" 
                      ? "bg-emerald-50/40 border-emerald-100 text-emerald-950" 
                      : alert.type === "warning" 
                        ? "bg-red-50/40 border-red-100 text-red-950" 
                        : "bg-blue-50/40 border-blue-100 text-blue-950"
                  }`}
                >
                  <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                    alert.type === "success" 
                      ? "bg-emerald-600 text-white" 
                      : alert.type === "warning" 
                        ? "bg-rose-600 text-white" 
                        : "bg-blue-900 text-white"
                  }`}>
                    {alert.type === "success" && <TrendingUp size={14} />}
                    {alert.type === "warning" && <AlertTriangle size={14} />}
                    {alert.type === "info" && <Bell size={14} />}
                  </div>
                  <div className="flex-1 space-y-1 text-right">
                    <p className="text-xs/relaxed font-semibold leading-relaxed">{alert.message}</p>
                    <span className="text-[10px] text-slate-400 block font-mono font-medium">{alert.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SMS Gateway Simulation Box */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-5 text-right">
            <span className="font-bold text-slate-805 text-sm block flex items-center gap-1.5 border-b border-slate-50 pb-2 justify-start">
              <Smartphone className="text-indigo-650 animate-pulse" size={18} />
              <span>درگاه پیامکی و رهگیری آنی گزارشات حامیان (s_sms Module Gateway)</span>
            </span>

            <p className="text-xs text-slate-500 leading-relaxed">
              این سیستم با اتصال به زیرساخت مخابراتی هوش مصنوعی موسسه چتر دانش، فرآیند مخابره پیامک کارنامه، افت تراز و استریک روزانه والدین را عهده‌دار است. در ذیل می‌توانید عملکرد ارسال پیامک زنده را تست و ارزیابی کنید:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Template Choice & Sandbox trigger */}
              <div className="space-y-4 bg-slate-50 p-4.5 rounded-2xl border border-slate-150">
                <span className="text-[11px] font-black text-slate-500 block">۱. انتخاب قالب پیامک آماده جهت ارسال به حامی:</span>
                
                <div className="space-y-2">
                  <button
                    onClick={() => setSmsTemplate("A")}
                    className={`w-full text-right p-3 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center justify-between ${
                      smsTemplate === "A" 
                        ? "bg-white border-indigo-200 text-indigo-900 shadow-xs" 
                        : "bg-slate-100/55 border-slate-100 text-slate-550 hover:bg-slate-200"
                    }`}
                  >
                    <span>📊 کارنامه و تراز جدید علمی (سنجش)</span>
                    {smsTemplate === "A" && <span className="w-1 rounded-full h-1 bg-indigo-650"></span>}
                  </button>

                  <button
                    onClick={() => setSmsTemplate("B")}
                    className={`w-full text-right p-3 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center justify-between ${
                      smsTemplate === "B" 
                        ? "bg-white border-indigo-200 text-indigo-900 shadow-xs" 
                        : "bg-slate-100/55 border-slate-100 text-slate-550 hover:bg-slate-200"
                    }`}
                  >
                    <span>🩺 برنامه کایزن ترمیمی (مربیگری)</span>
                    {smsTemplate === "B" && <span className="w-1 rounded-full h-1 bg-indigo-600"></span>}
                  </button>

                  <button
                    onClick={() => setSmsTemplate("C")}
                    className={`w-full text-right p-3 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center justify-between ${
                      smsTemplate === "C" 
                        ? "bg-white border-indigo-200 text-indigo-900 shadow-xs" 
                        : "bg-slate-100/55 border-slate-100 text-slate-550 hover:bg-slate-200"
                    }`}
                  >
                    <span>💳 شهریه و اقساط تحصیلی (Student Finance)</span>
                    {smsTemplate === "C" && <span className="w-1 rounded-full h-1 bg-indigo-600"></span>}
                  </button>
                </div>

                <div className="space-y-1 pt-1">
                  <label className="text-[10px] font-bold text-slate-450 block font-sans">پیش‌نمایش پیامک آماده مخابره:</label>
                  <div className="bg-slate-900 text-emerald-400 font-mono text-[11px] p-3 rounded-xl border border-slate-800 leading-relaxed text-right dir-rtl font-sans font-bold">
                    « {getSmsPreviewContent(smsTemplate)} »
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customPhone}
                    onChange={(e) => setCustomPhone(e.target.value)}
                    placeholder="شماره همراه حامی..."
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-center focus:outline-none focus:ring-2 focus:ring-indigo-600 text-slate-805"
                  />
                  <button
                    onClick={handleSendMockSms}
                    disabled={sendingSms}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-indigo-600/10 active:scale-95"
                  >
                    <Send size={11} className="rotate-180" />
                    <span>{sendingSms ? "در حال ارسال..." : "ارسال پیامک"}</span>
                  </button>
                </div>
              </div>

              {/* Sent Ledgers (Status track) */}
              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2 flex-grow">
                  <span className="text-[11px] font-black text-slate-400 block flex items-center gap-1 justify-start">
                    <History size={12} className="inline" />
                    <span>آرشیو گزارش بورد پیامکی صادر شده حامی:</span>
                  </span>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {sentSmsLedger.map((sms) => (
                      <div key={sms.id} className="p-3 bg-white border border-slate-150 rounded-xl text-right relative overflow-hidden space-y-1">
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="font-mono text-slate-400">{sms.date}</span>
                          <span className="bg-emerald-50 text-emerald-600 font-bold px-1.5 py-0.5 rounded border border-emerald-100">تحویل داده شد (Delivered)</span>
                        </div>
                        <p className="text-[10.5px] font-black text-slate-650 leading-relaxed font-sans">
                          {sms.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-[10px] text-indigo-950 font-bold">
                  💡 مدل خودکار: هنگامی که تراز آزمون جدید داوطلب صادر می‌شود، سیستم کایزن چتر دانش پیامک تراز تستی ترمیمی را مستقیماً به شماره اولیاء صادر خواهد کرد.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alert Configurations Box */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-5" id="parent-notification-switches">
          <span className="font-bold text-slate-800 text-sm block flex items-center gap-1.5 border-b border-slate-50 pb-2 text-right justify-start">
            <Sliders className="text-blue-900" size={18} />
            <span>تنظیمات پیام‌های برخط حامیان علمی</span>
          </span>

          <p className="text-xs text-slate-400 leading-relaxed text-right">
            آستانه و نحوه اطلاع‌رسانی از روند یادگیری فرزندتان و دریافت گزارش‌های کایزن در پیوند با ترازهای آزمون وکالت را شخصی‌سازی کنید:
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="text-right">
                <strong className="text-xs font-black text-slate-800 block">ارسال خلاصه تراز کیفی هفتگی</strong>
                <span className="text-[9px] text-slate-400 block mt-0.5">دریافت گزارش هفتگی تراز آزمون و رتبه کشوری داوطلب در پایان هفته</span>
              </div>
              <button 
                onClick={() => handleToggleSmsAlert("notifSms")}
                className={`w-11 h-6 rounded-full p-1 transition flex items-center leading-none border cursor-pointer ${
                  notifSms ? "bg-blue-900 border-blue-900 flex-row-reverse" : "bg-slate-100 border-slate-200"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full shadow-sm block"></span>
              </button>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="text-right">
                <strong className="text-xs font-black text-slate-800 block">پیام خطر کاهش اضطراری تراز</strong>
                <span className="text-[9px] text-slate-400 block mt-0.5">ارسال پیامک هشدار در صورت افت تراز علمی به زیر مرز ۵,۰۰۰</span>
              </div>
              <button 
                onClick={() => handleToggleSmsAlert("notifDrop")}
                className={`w-11 h-6 rounded-full p-1 transition flex items-center leading-none border cursor-pointer ${
                  notifDrop ? "bg-blue-900 border-blue-900 flex-row-reverse" : "bg-slate-100 border-slate-200"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full shadow-sm block"></span>
              </button>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="text-right">
                <strong className="text-xs font-black text-slate-800 block">ثبت رکوردهای استثنایی و مداومت</strong>
                <span className="text-[9px] text-slate-400 block mt-0.5">اعلام تراز بالای ۶,۲۰۰ و رکوردهای برتر استریک‌های مطالعاتی</span>
              </div>
              <button 
                onClick={() => handleToggleSmsAlert("notifProgress")}
                className={`w-11 h-6 rounded-full p-1 transition flex items-center leading-none border cursor-pointer ${
                  notifProgress ? "bg-blue-900 border-blue-900 flex-row-reverse" : "bg-slate-100 border-slate-200"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full shadow-sm block"></span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-right">
                <strong className="text-xs font-black text-slate-800 block">ارسال نسخه گزارش‌های تحلیلی AI</strong>
                <span className="text-[9px] text-slate-400 block mt-0.5">دریافت توصیه‌های عارضه‌یابی و مربی‌گری مشاور هوش مصنوعی</span>
              </div>
              <button 
                onClick={() => handleToggleSmsAlert("notifCounselor")}
                className={`w-11 h-6 rounded-full p-1 transition flex items-center leading-none border cursor-pointer ${
                  notifCounselor ? "bg-blue-900 border-blue-900 flex-row-reverse" : "bg-slate-100 border-slate-200"
                }`}
              >
                <span className="w-4 h-4 bg-white rounded-full shadow-sm block"></span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-2.5 text-right">
            <ShieldAlert className="text-amber-600 flex-shrink-0 mt-0.5" size={16} />
            <div className="text-[10px] text-amber-900 leading-relaxed text-right">
              پیکربندی هوشمند شما با موفقیت ذخیره شد. کادر ناظرین چتر دانش اهتمام مستمر خود را در همیاری داوطلبان به کار خواهد بست.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
