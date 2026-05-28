import { TestTrap } from "../types";

export const getTestTraps = (): TestTrap[] => {
  const saved = localStorage.getItem("chatre_test_traps");
  if (!saved) return [
    {
      id: "TRAP-1",
      questionTitle: "خیار شرط و مدت معلوم",
      subject: "حقوق مدنی",
      category: "قانون‌محور",
      trapType: "تله عدم ذکر مدت",
      correctAnswer: "باطل و مبطل است (ماده ۴۰۱ ق.م)",
      userMistake: "فکر کردم فقط خیار باطل است.",
      legalNote: "اگر برای خیار شرط مدت معین نشده باشد، هم شرط و هم عقد باطل است.",
      importance: "high",
      createdAt: "۱۴۰۵/۰۲/۲۸"
    },
    {
      id: "TRAP-2",
      questionTitle: "صلاحیت دادگاه در دعاوی ورشکستگی",
      subject: "آیین دادرسی مدنی",
      category: "مفهومی",
      trapType: "تله صلاحیت انحصاری",
      correctAnswer: "دادگاه اقامتگاه تاجر",
      userMistake: "محل وقوع معامله را علامت زدم.",
      legalNote: "دعوای ورشکستگی باید در دادگاهی اقامه شود که متوقف در حوزه آن اقامت دارد.",
      importance: "medium",
      createdAt: "۱۴۰۵/۰۲/۲۸"
    }
  ];
  try {
    return JSON.parse(saved);
  } catch (e) {
    return [];
  }
};

export const saveTestTrap = (trap: Omit<TestTrap, "id" | "createdAt">) => {
  const traps = getTestTraps();
  const newTrap: TestTrap = {
    ...trap,
    id: `TRAP-${Date.now()}`,
    createdAt: new Date().toLocaleDateString("fa-IR")
  };
  localStorage.setItem("chatre_test_traps", JSON.stringify([newTrap, ...traps]));
  return newTrap;
};

export const deleteTestTrap = (id: string) => {
  const traps = getTestTraps();
  const filtered = traps.filter(t => t.id !== id);
  localStorage.setItem("chatre_test_traps", JSON.stringify(filtered));
};
