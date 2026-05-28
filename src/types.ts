export interface Student {
  id: string;
  name: string; // نام داوطلب آزمون‌های حقوقی چتر دانش
  code: string; // شماره داوطلبی یا شناسه کاربری
  field: "cosmetics" | "disposables" | "corsets"; // لاین‌های آزمون: وکالت (corsets)، سردفتری (disposables)، قضاوت (cosmetics)
  grade: string; // نام شعبه یا دوره آموزشی (مثلا "دوره آمادگی وکالت - تهران")
}

export interface Exam {
  id: string;
  date: string; // تاریخ برگزاری آزمون آزمایشی چتر دانش
  title: string; // عنوان آزمون (مثلا "شبیه‌ساز جامع کانون وکلا شماره ۴")
  traz: number; // تراز علمی داوطلب (بین ۴۰۰۰ تا ۸۵۰۰)
  rank: number; // رتبه داوطلب در کل کشور
  overallPercentage: number; // میانگین درصد پاسخگویی داوطلب (%)
  lessons: LessonDetail[]; // جزئیات درصد ممیزی درس‌ها
}

export interface LessonDetail {
  lessonName: string; // نام درس حقوقی (مثلا "حقوق مدنی"، "آیین دادرسی مدنی"، "حقوق تجارت")
  percentage: number; // درصد پاسخگویی درس مربوطه
  correct: number; // تعداد تست‌های پاسخ صحیح
  wrong: number; // تعداد تست‌های پاسخ غلط (نمره منفی)
  empty: number; // تعداد تست‌های بدون پاسخ (نزده)
}

export interface Weakness {
  topic: string; // مبحث قانونی ضعیف (مثلا "تملک آپارتمان‌ها" یا "سقوط تعهدات")
  subject: string; // نام درس تخصصی آسیب‌دیده
  percentage: number; // سطح تسلط فعلی داوطلب در این مبحث
  recommendation: string; // توصیه مربیان چتر دانش جهت اصلاح علمی و حذف تله تستی
  questionsCount: number; // تعداد تست‌های تمرینی پیشنهادی در آزمون بعدی جهت غلبه بر چالش
  severity: "critical" | "warning" | "mild"; // میزان اضطرار رفع اشکال علمی
}

export interface PsychologicalAnalysis {
  pattern: string; // الگوی فرسودگی ذهنی یا اضطراب آزمون (مثلا "وسواس فکری پاسخ غلط"، "نوسان تمرکز در زمان خستگی")
  description: string; // تحلیل روانشناختی و برنامه‌ریزی مربیان چتر دانش درباره ریتم مطالعاتی داوطلب
  correctToWrongRate: number; // درصد پاسخ‌های نادرست به سوالات کل آزمون (%)
  suggestion: string; // پیشنهاد تخصصی افزایش تاب‌آوری روحی و شگردهای آرامش متمرکز
  cardColor: "red" | "orange" | "amber" | "blue";
  stressLevel: number; // سطح اضطراب و خستگی ذهنی داوطلب (۰-۱۰۰)
  stressAnalysis: {
    avgResponseTimeWrong: number; // متوسط زمان هدررفته روی سوال‌های دارای پاسخ غلط (ثانیه)
    avgResponseTimeCorrect: number; // متوسط زمان ثبت پاسخ صحیح هر تست (ثانیه)
    consecutiveErrorsCount: number; // توالی خطاهای مکرر در دور آخر به دلیل فرسودگی توجه داوطلب
    stressLabel: "بحرانی" | "متوسط" | "سالم" | "خفیف"; // برآورد وضعیت روحی/بهداشت ذهنی
    technicalDetail: string; // شرح فنی علائم استرس و تعادل مطالعاتی داوطلب
  };
}

export interface DailyPlan {
  day: string; // روز هفته برای برنامه مطالعاتی و مربی‌گری
  morningPlan: string; // برنامه مطالعاتی فشرده شیفت صبح (خواندن کتب صریح قوانین و اصول فقه)
  afternoonPlan: string; // برنامه حل تست‌های زمان‌دار و بررسی دفترچه پاسخ تشریحی شیفت عصر
  totalQuestions: number; // تعداد هدف تستی تالیفی یا شناسنامه‌دار آن روز داوطلب
  completed?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface SystemLog {
  id: string;
  action: string; // نام عملیات (مثلاً ایجاد حساب یا کایزن)
  username: string; // نام کاربری انجام دهنده
  timestamp: string; // زمان دقیق ثبت لاگ
  detail: string; // جزئیات عملیات سیستمی
}

export interface TestTrap {
  id: string;
  questionTitle: string; // عنوان یا صورت سوال تستی
  subject: string; // نام درس (مثلاً حقوق مدنی)
  category: "مفهومی" | "قانون‌محور" | "زمان‌بر" | "اشتباه_محاسباتی"; // دسته‌بندی تله تستی
  trapType: string; // نوع تله (مثلاً تله گزینه‌های مشابه، تله نفی در نفی)
  correctAnswer: string; // پاسخ صحیح مستند به قانون
  userMistake: string; // اشتباه داوطلب و دلیل آن
  legalNote: string; // نکته قانونی طلایی جهت مرور سریع
  importance: "high" | "medium" | "low"; // میزان اهمیت برای شب آزمون
  createdAt: string;
}

export interface ParentingAlert {
  id: string;
  type: "success" | "warning" | "info";
  message: string; // پیام‌های مدیریتی نظارت والدین یا مربیان ناظر ارشد بر یادگیری فرزندان
  date: string;
}
