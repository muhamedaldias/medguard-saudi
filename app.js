// MedGuard Saudi: منطق الواجهات الثلاث
// النصوص العربية والإنجليزية في الكائن T (ابحثوا عن: const T =)
{
const SEED = window.MEDGUARD_SEED;
const VOICE = window.MEDGUARD_VOICE || {};
const BASE = "2026-12-03", KEY = "medguard_db_" + (window.MEDGUARD_DATA_VERSION || "1");
const pad = n => String(n).padStart(2, "0");
const fmtD = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => fmtD(new Date());
const parseD = s => { const [y, m, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return fmtD(d) + s.slice(10); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const nowISO = () => today() + "T" + nowHM() + ":00";
const mins = hm => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
// Grace window after a scheduled dose time: the "I took it" button stays open
// this long, then closes for good and the occurrence is recorded as missed.
// One constant shared by doseState(), missedOccurrences() and the ticker so
// the patient card, the caregiver banner and the doctor file always agree.
const MISSED_GRACE_MIN = 60;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4);

function freshSeed() {
  const off = diffDays(BASE, today());
  const walk = v => {
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) return addDays(v, off);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = walk(v[k]); return o; }
    return v;
  };
  return walk(SEED);
}
function load() { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {} return freshSeed(); }
let db = load();
let bc = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} try { bc && bc.postMessage(1); } catch (e) {} }

let lang = "ar"; try { lang = localStorage.getItem("mg_lang") || "ar"; } catch (e) {}
const T = {
ar: {
  tagline: "ملف دوائي موحّد يربط المريض والمرافق والصيدلي، ومساعد صوتي يتحدث باللهجة السعودية.",
  demoNote: "نموذج أولي لهاكاثون الابتكار الصحي. جميع البيانات افتراضية.",
  home: "الرئيسية", rPatient: "واجهة المريض", rCare: "واجهة المرافق", rPharm: "لوحة الصيدلي",
  rPatientD: "أدوية اليوم بالألوان والأرقام والرموز، مع شرح صوتي بضغطة واحدة.", rCareD: "إضافة الأدوية بالتصوير، ومتابعة الجرعات والكميات عن بُعد.", rPharmD: "الملف الدوائي الموحد، وكشف التعارضات والتكرار، واعتماد التعليمات.",
  langBtn: "English", reset: "إعادة ضبط البيانات", resetQ: "هل تريد إعادة جميع البيانات إلى وضع البداية؟ ستُحذف كل التغييرات.", resetYes: "نعم، أعد الضبط", cancel: "إلغاء", resetDone: "أُعيدت البيانات إلى وضع البداية",
  hello: "مرحبًا يا", todayT: "أدويتي اليوم", reminders: "التذكيرات",
  morning: "الصباح", noon: "الظهر", evening: "المساء", prn: "عند الحاجة فقط", tapHint: "الضغط على الرمز الملوّن أو العلبة يشغّل شرح الدواء صوتيًا.",
  takeIt: "أخذتها", taken: "أُخذت", late: "متأخرة", overdue: "فات موعدها", missedLbl: "فائتة", tookOne: "أخذت حبة", timesToday: "عدد المرات اليوم:",
  rngMorning: "5:00 – 11:59 ص", rngNoon: "12:00 – 4:59 م", rngEvening: "5:00 م – 4:59 ص",
  noticeTitle: "تنبيهات مواعيد الجرعات", noticeIn30: "بعد نصف ساعة", noticeNow: "حان موعد الدواء الآن",
  missedNote: "أُغلق زر الجرعة بعد ساعة من موعدها وسُجّلت كجرعة فائتة لدى المرافق", takeOpens: "يُفتح زر «أخذتها» عند حلول الموعد",
  logged: "سُجّلت الجرعة بنجاح", tab1: "حبة", tabN: "حبات",
  listen: "استمع", share: "إرسال عبر واتساب", close: "إغلاق", instructions: "التعليمات", duration: "مدة العلاج", precautions: "الاحتياطات", ingredient: "المادة الفعالة", num: "رقم",
  askMe: "اسألني عن أدويتك", assistHint: "اضغط زر الاتصال وتحدّث. أفهم اللهجة السعودية.",
  assistCall: "ابدأ الاتصال الصوتي", backToday: "رجوع إلى أدويتي اليوم",
  noAgent: "يظهر المساعد الصوتي هنا بعد إضافة agent-id في أعلى الكود (const AGENT_ID).", micNote: "يعمل الميكروفون على الرابط المنشور عبر متصفح Edge أو Chrome.",
  ex: ["كم حبة آخذ من أسبوسيد؟", "متى أوقات الأدوية؟", "ايش أدويتي الظهر؟"], 
  nextDoses: "الجرعات القادمة", appts: "المواعيد الطبية", remind3: "تذكير قبل الموعد بثلاثة أيام", remindNight: "تذكير ليلة الموعد", refill: "أدوية قاربت على النفاد",
  daysLeft: "يكفي تقريبًا", days: "أيام", noRefill: "جميع الأدوية تكفي أكثر من أسبوع", allDone: "اكتملت جرعات اليوم",
  shareTitle: "إرسال التعليمات عبر واتساب", sendTo: "إلى", voiceNote: "رسالة صوتية: تعليمات", sendBtn: "إرسال", sent: "تم الإرسال", simNote: "محاكاة: سيُربط مع واتساب في النسخة الفعلية.",
  patientSel: "التجربة باسم المريض:", consentQ: "هل توافق على أن يتابع مرافقك أدويتك؟", consentYes: "أوافق",
  careFor: "متابعة", consented: "بموافقة المريض", cHome: "الرئيسية", cAdd: "إضافة دواء", cProfile: "الملف الدوائي", cLog: "سجل الجرعات", cAppts: "المواعيد والتغييرات", cSend: "الإرسال للصيدلي",
  adherence: "نسبة الالتزام اليوم", missed3: "الجرعات الفائتة (آخر 3 أيام)", medsCount: "الأدوية المعتمدة", pendingCount: "بانتظار المراجعة",
  alertsFor: "التنبيهات", noAlerts: "لا توجد تنبيهات جديدة", activity: "آخر النشاطات", pharmNotes: "ملاحظات الصيدلي",
  step1: "1. تصوير العلبة أو اختيار صورة", step2: "2. نتيجة التعرّف", step3: "3. التأكيد",
  pickSample: "صور جاهزة للتجربة:", upload: "رفع صورة علبة من الجهاز", scanning: "جارٍ قراءة النص على العلبة…",
  brand: "الاسم التجاري", strength: "التركيز", confidence: "دقة المطابقة", changeMatch: "تصحيح المطابقة عند الحاجة", dupNote: "تنبيه: المادة الفعالة نفسها موجودة في",
  source: "نوع الدواء", otc: "دون وصفة", supplement: "مكمل غذائي", prescription: "بوصفة طبية", qty: "عدد الحبات في العلبة",
  confirmMatch: "تم التأكد من مطابقة الاسم والتركيز للعلبة", addBtn: "إضافة إلى الملف وإرسال للمراجعة", added: "أُضيف الدواء وأُرسل للصيدلي للمراجعة", addedAlerts: "أُضيف الدواء، ورفع النظام تنبيهات للصيدلي",
  status_approved: "معتمد", status_pending_review: "بانتظار المراجعة", status_rejected: "غير معتمد",
  remaining: "المتبقي التقديري", lastCount: "آخر عدّ", endDate: "ينفد تقريبًا في", countBtn: "عدّ الحبات", countSave: "حفظ العدد", countSaved: "حُفظ العدد",
  earlyAlert: "تنبيه نفاد مبكر: العدد أقل من المتوقع", notLogged: "لم تُسجَّل", by_patient: "المريض", by_caregiver: "المرافق", by_system: "النظام",
  planChanges: "تغييرات الخطة العلاجية", sendSummary: "ملخص الملف قبل الإرسال", sendRev: "إرسال الملف للصيدلي", reviewSent: "أُرسل الملف للصيدلي",
  reviewPending: "أُرسل الملف، وهو بانتظار مراجعة الصيدلي", reviewDone: "آخر مراجعة مكتملة", newAlerts: "وصلت تنبيهات جديدة", justTook: "سجّل جرعة",
  noLogs: "لا توجد سجلات", day: "اليوم", time: "الوقت", med: "الدواء", stat: "الحالة", by: "سُجّلت بواسطة",
  patients: "المرضى", reviewReq: "طلب مراجعة", profile: "الملف الموحد", alertsT: "التنبيهات", checklist: "الفحص السريع", approve: "الاعتماد",
  ackBtn: "تمت المراجعة", acked: "تمت مراجعته", sev_high: "عالية", sev_medium: "متوسطة", sev_low: "منخفضة",
  type_duplicate_ingredient: "تكرار مادة فعالة", type_interaction: "تعارض دوائي", type_early_depletion: "نفاد مبكر", type_renal_elderly: "الكلى وكبار السن", type_missed_dose: "جرعات فائتة", type_refill_request: "طلب تحضير دواء",
  dup: "مكرر", colSticker: "الملصق", colBrand: "الاسم التجاري", colIng: "المادة الفعالة", colStrength: "التركيز", colDose: "الجرعة والوقت", colSource: "النوع", colBy: "أضافه", colStatus: "الحالة",
  ck_dose: "الجرعات مناسبة", ck_duration: "مدة العلاج واضحة", ck_kidney: "وظائف الكلى والكبد", ck_elderly: "ملاءمة الأدوية لكبار السن", notes: "ملاحظات",
  saveCheck: "حفظ المراجعة", checkSaved: "حُفظت المراجعة", times: "أوقات الجرعة", asNeeded: "عند الحاجة", color: "اللون", number: "الرقم", symbol: "الرمز",
  insAr: "التعليمات بالعربية", insEn: "Instructions (English)", durAr: "مدة العلاج", precAr: "الاحتياطات", rejectNote: "ملاحظة للمرافق (مطلوبة عند عدم الاعتماد)",
  approveBtn: "اعتماد وإظهار للمريض", rejectBtn: "عدم الاعتماد", approvedMsg: "اعتُمد الدواء وظهر للمريض والمرافق", rejectedMsg: "أُرسلت الملاحظة إلى المرافق", needNote: "يرجى كتابة ملاحظة للمرافق أولًا",
  noPending: "لا توجد أدوية بانتظار الاعتماد", years: "سنة", egfr: "وظائف الكلى", allergies: "الحساسية", caregiver: "المرافق", related: "التنبيهات المرتبطة", chooseTime: "يرجى اختيار وقت الجرعة أو «عند الحاجة»",
  systemNote: "النظام يرفع التنبيهات فقط، والقرار للمختص.", ongoing: "مستمر", reviewDoneBy: "راجعه", male: "ذكر", female: "أنثى", dosesUnit: "جرعة",
  remind1d: "تذكير قبل الموعد بيوم", remind1h: "تذكير قبل الموعد بساعتين",
  openMap: "افتح الموقع في الخريطة", previewRem: "معاينة التذكير",
  tomorrowAppt: "موعدك غدًا", soonAppt: "موعدك بعد أقل من ساعتين",
  remMsg1d: "تذكير: عندك موعد غدًا", remMsg1h: "تذكير: موعدك بعد ساعتين",
  apptUpcoming: "قادم", apptWent: "راح للموعد", apptMissed: "ما راح للموعد", apptAsk: "هل راح للموعد؟",
  btnWent: "نعم، راح", btnMissed: "لا، ما راح", apptRemindNow: "ذكّره الحين", apptReminded: "أُرسل تذكير للمريض",
  careApptSoon: "عنده موعد قريب",careApptPast: "فات موعده، تأكد إذا راح",
  bookApptBtn: "إضافة موعد جديد",
  callPharmBtn: "طلب تحضير الدواء من الصيدلي",
  apptBookedMsg: "تم تسجيل الموعد وإضافته لجدولك",
  pharmCalledMsg: "تم إرسال طلب تحضير الدواء للصيدلي",
  type_new_appointment: "موعد جديد مضاف",
  prnToday: "اليوم", prnOf: "من", limitReached: "بلغتَ الحد اليومي المحدد من الطبيب لهذا الدواء", limitNote: "راجع الصيدلي أو الطبيب قبل تناول المزيد", nextIn: "يمكن تسجيل جرعة أخرى بعد", hours: "ساعة", minutes: "دقيقة",
  prnLimitTitle: "حد «عند الحاجة» اليومي", maxDaily: "الحد الأقصى اليومي (عدد الجرعات)", minInterval: "أقل فاصل بين الجرعات (ساعات)", enforcement: "عند بلوغ الحد", enfBlock: "منع تسجيل جرعة إضافية", enfWarn: "السماح مع تحذير",
  needLimit: "حدّد الحد الأقصى اليومي (جرعة واحدة على الأقل)", blockWarnT: "تجاوز الحد اليومي", blockWarnQ: "هذه الجرعة تتجاوز الحد اليومي أو الفاصل الزمني الذي حدده الطبيب. هل تريد تسجيلها مع تسجيل تحذير للصيدلي؟", forceTake: "تسجيل مع تحذير",
  assistNetErr: "تعذر تحميل المساعد الصوتي. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.", retry: "إعادة المحاولة",
  missedTitle: "جرعة لم تُؤخذ في وقتها", missedTakeBtn: "سجّل الجرعة الآن", missedRemindBtn: "ذكّره الآن", missedHandled: "أُرسل التذكير", missedClosed: "انتهى يومها بلا تسجيل", missedTaken: "سُجّلت متأخرة",
  doctorNav: "الطبيب", doctorGate: "بوابة الطبيب", doctorGateD: "وصول آمن لملف المريض الدوائي عبر نفاذ، بموافقة صريحة وموثقة من المريض.",
  nafathLogin: "الدخول عبر نفاذ", nafathNote: "محاكاة لخدمة نفاذ الوطنية الموحدة للتجربة — أي بيانات تُدخلها تُقبل ولا تُرسل لأي جهة.",
  nafathId: "رقم الهوية الوطنية", nafathVerifiedChip: "موثّق عبر نفاذ", nafathLinked: "ملف مرتبط بالهوية الوطنية", idLast4: "ينتهي بـ", nafathLogout: "خروج من نفاذ",
  loginName: "الاسم (اختياري)", loginIdHint: "أدخل رقم الهوية (يبدأ بـ 1 أو 2)",
  loginWelcome: "تم تسجيل الدخول بنجاح", logoutDone: "تم تسجيل الخروج",
  loginPick: "اختر نوع الحساب لتسجيل الدخول:",
  myPatients: "مرضاي", docConsentActive: "موافقة نشطة", docConsentNone: "لا توجد موافقة", docConsentPending: "بانتظار موافقة المريض",
  docViewFile: "عرض الملف الدوائي", docRequestAccess: "طلب موافقة المريض", docRequested: "أُرسل الطلب إلى المريض وسيظهر له فورًا",
  docReadOnly: "عرض للقراءة فقط", docBack: "رجوع إلى مرضاي", docNoConsent: "لا يمكن عرض الملف إلا بموافقة المريض الصريحة الموثقة عبر نفاذ",
  docAdherence7: "الالتزام بالجرعات (آخر 7 أيام)", docTaken7: "جرعات مسجلة", docMissed7: "تنبيهات فائتة",
  consentT: "موافقة الطبيب على الوصول",
  consentScope: "نطاق الموافقة", scopeMeds: "عرض قائمة الأدوية والجرعات", scopeLogs: "عرض سجل الالتزام بالجرعات", readOnlyNote: "قراءة فقط: لا يستطيع الطبيب التعديل أو الاعتماد من هذه البوابة",
  consentDuration: "مدة الموافقة", dur7: "7 أيام", dur30: "30 يومًا", dur90: "90 يومًا",
  grantBtn: "منح الوصول", grantDone: "مُنح الطبيب صلاحية العرض بموافقة موثقة عبر نفاذ", revokeBtn: "إلغاء الموافقة",
  revokeQ: "هل تريد إلغاء موافقة الطبيب؟ لن يستطيع عرض ملفك الدوائي بعد الآن.", revokeDone: "أُلغيت موافقة الطبيب",
  consentActive: "الموافقة تنتهي في", consentNone: "لم تمنح طبيبك صلاحية الوصول بعد",
  pendingReqT: "طلب وصول من طبيبك", pendingReqBody: "د. خالد العمري يطلب الوصول لملفك الدوائي (للقراءة فقط). الموافقة تتطلب توثيق هويتك عبر نفاذ أولًا.",
  declineReq: "رفض الطلب", declinedMsg: "رُفض طلب الطبيب",
  consentAuditT: "سجل الموافقة (تدقيق)", audit_granted: "منح الوصول", audit_revoked: "إلغاء الوصول", audit_requested: "طلب الطبيب الوصول", audit_declined: "رفض طلب الطبيب", audit_viewed: "عرض الطبيب الملف", audit_expired: "انتهت الموافقة تلقائيًا",
  patientVerified: "هويتك موثقة عبر نفاذ",
  type_access_request: "طلب وصول الطبيب", type_consent_change: "تغيير في صلاحية الوصول"
},
en: {
  tagline: "One medication record for patient, caregiver and pharmacist, with a voice assistant that speaks Saudi Arabic.",
  demoNote: "Prototype for the Health Innovation Hackathon. All data is fictional.",
  home: "Home", rPatient: "Patient", rCare: "Caregiver", rPharm: "Pharmacist",
  rPatientD: "Today's medicines by colour, number and symbol, with spoken instructions.", rCareD: "Add medicines by photo, follow doses and quantities remotely.", rPharmD: "Unified record, interactions, duplicates and approval.",
  langBtn: "عربي", reset: "Reset data", resetQ: "Reset all data to the starting state? Your changes will be lost.", resetYes: "Yes, reset", cancel: "Cancel", resetDone: "Data reset",
  hello: "Welcome,", todayT: "Today's medicines", reminders: "Reminders",
  morning: "Morning", noon: "Afternoon", evening: "Evening", prn: "Only when needed", tapHint: "Tap the coloured symbol to hear about the medicine.",
  takeIt: "I took it", taken: "Taken", late: "Late", overdue: "Missed time", missedLbl: "Missed", tookOne: "I took one", timesToday: "Today:",
  rngMorning: "5:00 – 11:59 AM", rngNoon: "12:00 – 4:59 PM", rngEvening: "5:00 PM – 4:59 AM",
  noticeTitle: "Dose reminders", noticeIn30: "In 30 minutes", noticeNow: "Medicine time now",
  missedNote: "Dose closed an hour after its time and recorded as missed for the caregiver", takeOpens: "“I took it” unlocks at dose time",
  logged: "Dose recorded. Well done!", tab1: "tablet", tabN: "tablets",
  listen: "Listen", share: "Send on WhatsApp", close: "Close", instructions: "Instructions", duration: "Duration", precautions: "Precautions", ingredient: "Active ingredient", num: "No.",
  askMe: "Ask me about your medicines", assistHint: "Press the call button and speak.",
  assistCall: "Start voice call", backToday: "Back to Today's medicines",
  noAgent: "The voice assistant appears here once the agent-id is pasted at the top of the code (const AGENT_ID).", micNote: "The microphone works on the published link in Edge or Chrome.",
  ex: ["What do I take at noon?", "What is the red pill?", "When is my next appointment?", "وش أدويتي الليلة؟"],
  nextDoses: "Next doses", appts: "Appointments", remind3: "Reminder 3 days before", remindNight: "Reminder the night before", refill: "Running low",
  daysLeft: "Lasts about", days: "days", noRefill: "Every medicine lasts more than a week", allDone: "All of today's doses are done",
  shareTitle: "Send instructions on WhatsApp", sendTo: "To", voiceNote: "Voice note: instructions for", sendBtn: "Send", sent: "Sent", simNote: "Simulation: the real version connects to WhatsApp.",
  patientSel: "Try as patient:", consentQ: "Do you agree that your caregiver can follow your medicines?", consentYes: "I agree",
  careFor: "Following", consented: "Patient consent given", cHome: "Overview", cAdd: "Add medicine", cProfile: "Medication record", cLog: "Dose log", cAppts: "Appointments", cSend: "Send to pharmacist",
  adherence: "Adherence today", missed3: "Missed doses (3 days)", medsCount: "Approved medicines", pendingCount: "Awaiting review",
  alertsFor: "Alerts", noAlerts: "No new alerts", activity: "Latest activity", pharmNotes: "Pharmacist notes",
  step1: "1. Photograph the box or pick a sample", step2: "2. Recognition result", step3: "3. Confirm",
  pickSample: "Sample photos:", upload: "Upload a photo of a box", scanning: "Reading the text on the box…",
  brand: "Brand name", strength: "Strength", confidence: "Match confidence", changeMatch: "Correct the match if needed", dupNote: "Note: the same active ingredient is in",
  source: "Type", otc: "Over the counter", supplement: "Supplement", prescription: "Prescription", qty: "Tablets in box",
  confirmMatch: "I checked the name and strength match the box", addBtn: "Add to record and send for review", added: "Added and sent to the pharmacist", addedAlerts: "Added. The system raised alerts for the pharmacist",
  status_approved: "Approved", status_pending_review: "Awaiting review", status_rejected: "Not approved",
  remaining: "Estimated left", lastCount: "Last count", endDate: "Runs out about", countBtn: "Count tablets", countSave: "Save count", countSaved: "Count saved",
  earlyAlert: "Early depletion alert: fewer tablets than expected", notLogged: "Not recorded", by_patient: "Patient", by_caregiver: "Caregiver", by_system: "System",
  planChanges: "Treatment plan changes", sendSummary: "Summary before sending", sendRev: "Send record to the pharmacist", reviewSent: "Record sent to the pharmacist",
  reviewPending: "The record is waiting for the pharmacist", reviewDone: "Last completed review", newAlerts: "New alerts arrived", justTook: "recorded a dose of",
  noLogs: "No records", day: "Day", time: "Time", med: "Medicine", stat: "Status", by: "Recorded by",
  patients: "Patients", reviewReq: "Review request", profile: "Unified record", alertsT: "Alerts", checklist: "Quick check", approve: "Approval",
  ackBtn: "Mark reviewed", acked: "Reviewed", sev_high: "High", sev_medium: "Medium", sev_low: "Low",
  type_duplicate_ingredient: "Duplicate ingredient", type_interaction: "Interaction", type_early_depletion: "Early depletion", type_renal_elderly: "Kidney & elderly", type_missed_dose: "Missed doses", type_refill_request: "Medicine preparation request", 
  dup: "Duplicate", colSticker: "Sticker", colBrand: "Brand", colIng: "Ingredient", colStrength: "Strength", colDose: "Dose & time", colSource: "Type", colBy: "Added by", colStatus: "Status",
  ck_dose: "Doses are appropriate", ck_duration: "Treatment duration is clear", ck_kidney: "Kidney and liver function", ck_elderly: "Suitable for older adults", notes: "Notes",
  saveCheck: "Save review", checkSaved: "Review saved", times: "Dose times", asNeeded: "As needed", color: "Colour", number: "Number", symbol: "Symbol",
  insAr: "التعليمات بالعربي", insEn: "Instructions (English)", durAr: "Duration", precAr: "Precautions", rejectNote: "Note to caregiver (required if not approved)",
  approveBtn: "Approve and show to patient", rejectBtn: "Do not approve", approvedMsg: "Approved and shown to patient and caregiver", rejectedMsg: "Your note was sent to the caregiver", needNote: "Write a note to the caregiver first",
  noPending: "Nothing awaiting approval", years: "years", egfr: "Kidney function", allergies: "Allergies", caregiver: "Caregiver", related: "Related alerts", chooseTime: "Pick a time or as needed",
  systemNote: "The system only raises alerts. The decision is the clinician's.", ongoing: "Ongoing", reviewDoneBy: "Reviewed by", male: "Male", female: "Female", dosesUnit: "doses",
  remind1d: "Reminder 1 day before", remind1h: "Reminder 2 hours before",
  openMap: "Open location in maps", previewRem: "Preview reminder",
  tomorrowAppt: "Your appointment is tomorrow", soonAppt: "Your appointment is within 2 hours",
  remMsg1d: "Reminder: you have an appointment tomorrow", remMsg1h: "Reminder: your appointment is in 2 hours",
  apptUpcoming: "Upcoming", apptWent: "Attended", apptMissed: "Missed", apptAsk: "Did they attend?",
  btnWent: "Yes, attended", btnMissed: "No, missed", apptRemindNow: "Remind now", apptReminded: "Reminder sent to the patient",
  careApptSoon: "Has an appointment soon", careApptPast: "Time has passed, check if they went",
  bookApptBtn: "Add new appointment",
  callPharmBtn: "Call pharmacist to prepare medicine",
  apptBookedMsg: "Appointment booked and added to your schedule",
  pharmCalledMsg: "Medicine preparation request sent to pharmacist",
  type_new_appointment: "New appointment added",
  prnToday: "Today", prnOf: "of", limitReached: "You have reached the daily limit set by the doctor for this medicine", limitNote: "Check with your pharmacist or doctor before taking more", nextIn: "Next dose can be recorded in", hours: "h", minutes: "min",
  prnLimitTitle: "Daily as-needed limit", maxDaily: "Maximum doses per day", minInterval: "Minimum time between doses (hours)", enforcement: "When the limit is reached", enfBlock: "Block extra doses", enfWarn: "Allow with a warning",
  needLimit: "Set the maximum daily limit (at least 1 dose)", blockWarnT: "Daily limit exceeded", blockWarnQ: "This dose exceeds the daily limit or minimum interval set by the doctor. Record it with a warning to the pharmacist?", forceTake: "Record with warning",
  assistNetErr: "Could not load the voice assistant. Check your connection and try again.", retry: "Retry",
  missedTitle: "A dose was not taken on time", missedTakeBtn: "Record dose now", missedRemindBtn: "Remind now", missedHandled: "Reminder sent", missedClosed: "Day ended without a dose", missedTaken: "Recorded late",
  doctorNav: "Doctor", doctorGate: "Doctor portal", doctorGateD: "Secure access to the patient's medication record via Nafath, with the patient's explicit consent.",
  nafathLogin: "Sign in with Nafath", nafathNote: "Simulation of the national Nafath service for the demo — any details you enter are accepted and nothing is sent anywhere.",
  nafathId: "National ID", nafathVerifiedChip: "Nafath verified", nafathLinked: "Record linked to national ID", idLast4: "ends with", nafathLogout: "Sign out",
  loginName: "Name (optional)", loginIdHint: "Enter your ID number (starts with 1 or 2)",
  loginWelcome: "Signed in successfully", logoutDone: "Signed out",
  loginPick: "Pick an account type to sign in:",
  myPatients: "My patients", docConsentActive: "Active consent", docConsentNone: "No consent", docConsentPending: "Awaiting patient consent",
  docViewFile: "View medication record", docRequestAccess: "Request patient consent", docRequested: "Request sent to the patient — it appears to them instantly",
  docReadOnly: "Read-only view", docBack: "Back to my patients", docNoConsent: "The record can only be viewed with the patient's explicit Nafath-verified consent",
  docAdherence7: "Dose adherence (last 7 days)", docTaken7: "recorded doses", docMissed7: "missed-dose alerts",
  consentT: "Doctor access consent",
  consentScope: "Consent scope", scopeMeds: "View the medicine list and dose schedule", scopeLogs: "View the dose adherence log", readOnlyNote: "Read-only: the doctor cannot edit or approve from this portal",
  consentDuration: "Consent duration", dur7: "7 days", dur30: "30 days", dur90: "90 days",
  grantBtn: "Grant access", grantDone: "Doctor granted read-only access with Nafath-verified consent", revokeBtn: "Revoke consent",
  revokeQ: "Revoke the doctor's consent? They will no longer be able to view your medication record.", revokeDone: "Doctor consent revoked",
  consentActive: "Consent ends on", consentNone: "You have not granted your doctor access yet",
  pendingReqT: "Access request from your doctor", pendingReqBody: "Dr. Khalid Alomari requests access to your medication record (read-only). Approving requires verifying your identity via Nafath first.",
  declineReq: "Decline request", declinedMsg: "The doctor's request was declined",
  consentAuditT: "Consent audit trail", audit_granted: "Access granted", audit_revoked: "Access revoked", audit_requested: "Doctor requested access", audit_declined: "Doctor's request declined", audit_viewed: "Doctor viewed the record", audit_expired: "Consent expired automatically",
  patientVerified: "Your identity is Nafath verified",
  type_access_request: "Doctor access request", type_consent_change: "Access permission change"
}};
const t = k => T[lang][k] ?? T.ar[k] ?? k;
const L = (o, f) => o ? (o[f + "_" + lang] ?? o[f + "_ar"] ?? o[f + "_en"] ?? "") : "";
const byId = (a, id) => db[a].find(x => x.id === id);
const drugOf = m => byId("drug_catalog", m.drug_id);
const ING = { metformin: ["ميتفورمين", "Metformin"], bisoprolol: ["بيسوبرولول", "Bisoprolol"], atorvastatin: ["أتورفاستاتين", "Atorvastatin"], aspirin: ["أسبرين", "Aspirin"], paracetamol: ["باراسيتامول", "Paracetamol"], ibuprofen: ["إيبوبروفين", "Ibuprofen"], levothyroxine: ["ليفوثيروكسين", "Levothyroxine"], "calcium carbonate": ["كربونات الكالسيوم", "Calcium carbonate"], amlodipine: ["أملوديبين", "Amlodipine"] };
// RAWAN-4: short one-line description of what the medicine is for (by active ingredient)
const USE = {
  metformin: ["يساعد على ضبط سكر الدم (السكري من النوع الثاني)", "Helps control blood sugar (type 2 diabetes)"],
  bisoprolol: ["يخفض ضغط الدم ويهدّئ ضربات القلب", "Lowers blood pressure and slows the heart rate"],
  atorvastatin: ["يخفض الكوليسترول ويحمي القلب والشرايين", "Lowers cholesterol and protects the heart and arteries"],
  aspirin: ["يقلل خطر الجلطات (حماية القلب والأوعية)", "Reduces the risk of blood clots (protects the heart)"],
  paracetamol: ["لتسكين الألم وخفض الحرارة", "Relieves pain and lowers fever"],
  ibuprofen: ["لتسكين الألم وتخفيف الالتهاب وخفض الحرارة", "Relieves pain, inflammation and fever"],
  levothyroxine: ["لتعويض نقص هرمون الغدة الدرقية", "Replaces missing thyroid hormone"],
  "calcium carbonate": ["مكمّل كالسيوم لتقوية العظام", "Calcium supplement for strong bones"],
  amlodipine: ["يخفض ضغط الدم", "Lowers blood pressure"]
};
const useTxt = d => (USE[d.active_ingredient] || ["", ""])[lang === "ar" ? 0 : 1];
// RAWAN-5: possible side effects (by active ingredient), shown in the caregiver view only
const SIDE = {
  metformin: ["غثيان أو إسهال أو انتفاخ، وهذا أشيع في البداية. راجعوا الطبيب فوراً عند ألم عضلي شديد أو تعب غير معتاد أو صعوبة في التنفس.", "Nausea, diarrhoea or bloating, mostly at the start. Call the doctor right away for severe muscle pain, unusual tiredness or trouble breathing."],
  bisoprolol: ["تعب أو دوخة أو بطء في النبض أو برودة في الأطراف. راجعوا الطبيب عند إغماء أو نبض بطيء جداً.", "Tiredness, dizziness, slow pulse or cold hands and feet. Call the doctor for fainting or a very slow pulse."],
  atorvastatin: ["ألم أو ضعف في العضلات، وأحياناً اضطراب بسيط في المعدة. راجعوا الطبيب إذا كان الألم شديداً أو مع بول داكن.", "Muscle pain or weakness, sometimes mild stomach upset. Call the doctor if severe or with dark urine."],
  aspirin: ["تهيّج المعدة وسهولة الكدمات والنزيف. راجعوا الطبيب فوراً عند براز أسود أو قيء فيه دم.", "Stomach irritation, easy bruising and bleeding. Call the doctor right away for black stools or vomiting blood."],
  paracetamol: ["قليلة الآثار عند الالتزام بالجرعة، لكن تجاوز الحد اليومي يضر الكبد. تأكدوا أنه لا يؤخذ مع أدوية أخرى فيها باراسيتامول.", "Few side effects at the right dose, but exceeding the daily limit harms the liver. Do not combine with other medicines containing paracetamol."],
  ibuprofen: ["تهيّج المعدة، ورفع الضغط، وتأثير على الكلى خصوصاً لكبار السن.", "Stomach irritation, higher blood pressure and kidney strain, especially in older adults."],
  levothyroxine: ["إذا زادت الجرعة: خفقان أو رجفة أو أرق أو تعرّق.", "If the dose is too high: palpitations, tremor, insomnia or sweating."],
  "calcium carbonate": ["إمساك أو انتفاخ.", "Constipation or bloating."],
  amlodipine: ["تورّم في الكاحلين، صداع، احمرار في الوجه أو دوخة.", "Swollen ankles, headache, flushing or dizziness."]
};
const sideTxt = d => (SIDE[d.active_ingredient] || ["", ""])[lang === "ar" ? 0 : 1];
const ingName = (i, lg = lang) => (ING[i] || [i, i])[lg === "ar" ? 0 : 1];
const PALETTE = [["#2563EB", "الأزرق", "blue"], ["#DC2626", "الأحمر", "red"], ["#7C3AED", "البنفسجي", "purple"], ["#EA580C", "البرتقالي", "orange"], ["#CA8A04", "الأصفر", "yellow"], ["#16A34A", "الأخضر", "green"], ["#DB2777", "الوردي", "pink"], ["#0D9488", "الفيروزي", "teal"], ["#92400E", "البني", "brown"]];
const colorName = h => { const p = PALETTE.find(x => x[0].toLowerCase() === String(h).toLowerCase()); return p ? p[lang === "ar" ? 1 : 2] : ""; };
const SYMS = { circle: ["دائرة", "circle"], heart: ["قلب", "heart"], moon: ["هلال", "moon"], star: ["نجمة", "star"], triangle: ["مثلث", "triangle"], sun: ["شمس", "sun"], square: ["مربع", "square"], diamond: ["معيّن", "diamond"] };
const symName = s => (SYMS[s] || ["", ""])[lang === "ar" ? 0 : 1];
const PACK = { D01: "#1E6FB8", D02: "#B91C1C", D03: "#4C1D95", D04: "#C2410C", D05: "#0F766E", D06: "#B45309", D07: "#9D174D", D08: "#166534", D09: "#475569", D10: "#1E3A8A" };

function symPath(s, f) {
  switch (s) {
    case "heart": return `<path fill="${f}" d="M12 21s-7.6-4.6-9.4-9.3C1.3 8.3 3.6 4.8 7 4.8c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.7 3.5 4.4 6.9C19.6 16.4 12 21 12 21z"/>`;
    case "moon": return `<path fill="${f}" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/>`;
    case "star": return `<polygon fill="${f}" points="12,2.5 14.9,8.6 21.5,9.3 16.6,13.8 18,20.4 12,17.1 6,20.4 7.4,13.8 2.5,9.3 9.1,8.6"/>`;
    case "triangle": return `<polygon fill="${f}" points="12,3 22,20.5 2,20.5"/>`;
    case "sun": return `<circle fill="${f}" cx="12" cy="12" r="5"/><path stroke="${f}" stroke-width="2.2" stroke-linecap="round" d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/>`;
    case "square": return `<rect fill="${f}" x="4" y="4" width="16" height="16" rx="3"/>`;
    case "diamond": return `<polygon fill="${f}" points="12,2 22,12 12,22 2,12"/>`;
    default: return `<circle fill="${f}" cx="12" cy="12" r="8.5"/>`;
  }
}
const symSVG = (s, f, z) => `<svg class="stk-sym" viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true">${symPath(s, f)}</svg>`;
function sticker(m, size = "md") {
  if (!m.color) return `<span class="stk stk-${size} pending" title="${esc(t("status_pending_review"))}">?</span>`;
  const z = size === "lg" ? 28 : 16;
  return `<span class="stk stk-${size}" style="background:${esc(m.color)}" title="${esc(colorName(m.color) + " " + m.number + " " + symName(m.symbol))}">${symSVG(m.symbol, "#fff", z)}<b>${esc(m.number)}</b></span>`;
}
function boxSVG(d, m) {
  const c = PACK[d.id] || "#334155";
  const st = m && m.color ? `<g transform="translate(140 122)"><circle r="19" fill="${esc(m.color)}" stroke="#fff" stroke-width="3"/><g transform="translate(-6 -16) scale(.5)">${symPath(m.symbol, "#fff")}</g><text y="12" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="Tajawal,sans-serif">${esc(m.number)}</text></g>` : "";
  return `<svg class="box" viewBox="0 0 220 152" role="img" aria-label="${esc(d.brand_en + " " + d.strength)}"><polygon points="20,40 60,12 200,12 160,40" fill="${c}" opacity=".7"/><polygon points="160,40 200,12 200,118 160,146" fill="${c}" opacity=".5"/><rect x="20" y="40" width="140" height="106" fill="#fff" stroke="${c}" stroke-width="2"/><rect x="20" y="40" width="140" height="28" fill="${c}"/><text x="90" y="59" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Tajawal,sans-serif">${esc(d.brand_en)}</text><text x="78" y="92" text-anchor="middle" font-size="15" font-weight="800" fill="#1f2937" font-family="Tajawal,sans-serif" direction="ltr" unicode-bidi="embed">${esc(d.strength)}</text><text x="78" y="110" text-anchor="middle" font-size="10" fill="#475569" font-family="Tajawal,sans-serif">${esc(d.active_ingredient)}</text>${st}</svg>`;
}
function timeLabel(hm) {
  const [h, m] = hm.split(":").map(Number); const h12 = ((h + 11) % 12) + 1;
  return lang === "ar" ? `${h12}:${pad(m)} ${h < 12 ? "ص" : "م"}` : `${h12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}
const dateLabel = s => parseD(s).toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
const tabsTxt = n => lang === "ar" ? (n == 1 ? "حبة واحدة" : n == 2 ? "حبتان" : `${n} حبات`) : `${n} ${n == 1 ? t("tab1") : t("tabN")}`;
const SEP = () => lang === "ar" ? "، " : " · ";
const schedTxt = m => m.as_needed || !m.times.length ? t("asNeeded") : m.times.map(timeLabel).join(SEP());
/* ---------- appointment reminders ---------- */
const apptDT = a => new Date(a.date);
const apptPlace = a => L(a, "place");
const mapUrl = a => a.map_url || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(a.place_en || a.place_ar || ""));
const remAt = (a, minutes) => new Date(apptDT(a).getTime() - minutes * 60000);
const fmtDT = d => dateLabel(fmtD(d)) + " · " + timeLabel(pad(d.getHours()) + ":" + pad(d.getMinutes()));
const nextAppt = pid => db.appointments.filter(a => a.patient_id === pid && a.attended == null && apptDT(a) > new Date()).sort((a, b) => apptDT(a) - apptDT(b))[0];
const placeLine = a => apptPlace(a) ? `<p>📍 ${esc(apptPlace(a))} · <a href="${esc(mapUrl(a))}" target="_blank" rel="noopener">${t("openMap")}</a></p>` : "";

function apptCard(a) {
  return `<div><b>${esc(L(a, "type"))}</b><p>${dateLabel(a.date)} · ${timeLabel(a.date.slice(11, 16))}</p>${placeLine(a)}
  <p class="small muted">🔔 ${t("remind1d")}: ${fmtDT(remAt(a, 1440))}</p>
  <p class="small muted">🔔 ${t("remind1h")}: ${fmtDT(remAt(a, 120))}</p>
  <button class="btn ghost" style="margin-top:8px" data-act="prev-rem" data-ap="${db.appointments.indexOf(a)}">${t("previewRem")}</button></div>`;
}
function remBanner(p) {
  const a = nextAppt(p.id); if (!a) return "";
  const diff = (apptDT(a) - new Date()) / 60000; if (diff > 1440) return "";
  const hour = diff <= 120;
  return `<div class="remind-banner ${hour ? "hour" : ""}" role="alert"><b>🔔 ${t(hour ? "soonAppt" : "tomorrowAppt")}</b><p>${esc(L(a, "type"))} · ${timeLabel(a.date.slice(11, 16))}</p>${placeLine(a)}</div>`;
}
function openRem(i) {
  const a = db.appointments[i]; if (!a) return;
  const msg = k => `<div class="bubble"><b>🔔 ${t(k)}</b><p>${esc(L(a, "type"))} · ${dateLabel(a.date)} · ${timeLabel(a.date.slice(11, 16))}</p>${placeLine(a)}</div>`;
  openModal(`<h2>${t("previewRem")}</h2>${msg("remMsg1d")}${msg("remMsg1h")}<button class="btn ghost" data-act="close">${t("close")}</button>`);
}
function apptStatus(a) {
  if (a.attended === true) return `<span class="chip ok">✓ ${t("apptWent")}</span>`;
  if (a.attended === false) return `<span class="chip high">${t("apptMissed")}</span>`;
  return apptDT(a) < new Date() ? `<span class="chip medium">${t("careApptPast")}</span>` : `<span class="chip">${t("apptUpcoming")}</span>`;
}
function careApptCard(a) {
  const i = db.appointments.indexOf(a), past = apptDT(a) < new Date(), soon = !past && (apptDT(a) - new Date()) / 60000 <= 1440;
  return `<div class="alert ${past && a.attended == null ? "dup" : ""}"><div class="row"><b>${esc(L(a, "type"))}</b><span class="sp">${apptStatus(a)}</span></div>
  <p>${dateLabel(a.date)} · ${timeLabel(a.date.slice(11, 16))}</p>${placeLine(a)}
  <p class="small muted">🔔 ${t("remind1d")}: ${fmtDT(remAt(a, 1440))}</p><p class="small muted">🔔 ${t("remind1h")}: ${fmtDT(remAt(a, 120))}</p>
  <div class="row">${past && a.attended == null ? `<span class="small"><b>${t("apptAsk")}</b></span><button class="btn" data-act="appt-went" data-ap="${i}">${t("btnWent")}</button><button class="btn ghost" data-act="appt-missed" data-ap="${i}">${t("btnMissed")}</button>` : ""}
  ${soon ? `<button class="btn" data-act="appt-remind" data-ap="${i}">${t("apptRemindNow")}</button>` : ""}
  <button class="btn ghost" data-act="prev-rem" data-ap="${i}">${t("previewRem")}</button></div></div>`;
}
function careApptBanner(p) {
  const a = db.appointments.filter(x => x.patient_id === p.id && x.attended == null && (apptDT(x) < new Date() || (apptDT(x) - new Date()) / 60000 <= 1440)).sort((x, y) => apptDT(x) - apptDT(y))[0];
  if (!a) return "";
  const past = apptDT(a) < new Date();
  return `<div class="remind-banner ${past ? "hour" : ""}" role="alert"><b>🔔 ${t(past ? "careApptPast" : "careApptSoon")}</b><p>${esc(L(a, "type"))} · ${dateLabel(a.date)} · ${timeLabel(a.date.slice(11, 16))}</p>${placeLine(a)}</div>`;
}
/* ---------- voice-agent callable actions (Rawan's feature) ----------
   Exposed on window so the ElevenLabs agent (client tools) and the fallback
   buttons in the assistant chrome can trigger them. Booking a visit or
   requesting medicine preparation always writes an audit alert for the
   clinic, then persists and re-renders. Only one definition of each function
   is kept: the audit-alert version (the previously duplicated definitions
   on main silently overrode each other). */
window.bookApptByVoice = function (pid = S.patientId, typeAr, placeAr, dateISO) {
  const targetPid = pid || S.patientId || "PT1";
  const apptTypeAr = typeAr || "موعد متابعة (جديد عبر المساعد الصوتي)";
  const apptTypeEn = "Follow-up Appointment (New via Voice)";
  const apptPlaceAr = placeAr || "عيادة الصفا - جدة";
  const apptPlaceEn = "Al-Safa Clinic - Jeddah";
  const apptDate = dateISO || addDays(today(), 2) + "T10:00:00";
  db.appointments.push({
    id: uid("AP"),
    patient_id: targetPid,
    type_ar: apptTypeAr,
    type_en: apptTypeEn,
    place_ar: apptPlaceAr,
    place_en: apptPlaceEn,
    date: apptDate,
    attended: null
  });
  addAlert({
    patient_id: targetPid,
    type: "new_appointment",
    severity: "low",
    med_ids: [],
    message_ar: `تم حجز موعد جديد: ${apptTypeAr} في (${apptPlaceAr}) بتاريخ ${dateLabel(apptDate)} · ${timeLabel(apptDate.slice(11, 16))}`,
    message_en: `New appointment booked: ${apptTypeEn} at (${apptPlaceEn}) on ${dateLabel(apptDate)} · ${timeLabel(apptDate.slice(11, 16))}`
  });
  save();
  toast(t("apptBookedMsg"));
  if (typeof render === "function") render();
};

window.callPharmacistToPrepare = function (pid = S.patientId, medId) {
  const targetPid = pid || S.patientId || "PT1";
  const m = medId ? byId("patient_meds", medId) : null;
  const d = m ? drugOf(m) : null;
  const medNameAr = d ? d.brand_ar : "الأدوية المعتمدة";
  const medNameEn = d ? d.brand_en : "approved medicines";
  addAlert({
    patient_id: targetPid,
    type: "refill_request",
    severity: "low",
    med_ids: m ? [m.id] : [],
    message_ar: `طلب تحضير دواء (${medNameAr}) عبر المساعد الصوتي للمريض/المرافق`,
    message_en: `Preparation request for (${medNameEn}) via voice assistant`
  });
  save();
  toast(t("pharmCalledMsg"));
  if (typeof render === "function") render();
};


/* ---------- data actions ---------- */
function dosesToday(pid) {
  const d = today(), out = [];
  db.patient_meds.filter(m => m.patient_id === pid && m.status === "approved" && !m.as_needed).forEach(m => (m.times || []).forEach(tm => {
    const sch = d + "T" + tm + ":00";
    out.push({ m, tm, sch, log: db.dose_logs.find(l => l.patient_med_id === m.id && l.scheduled_at === sch) });
  }));
  return out.sort((a, b) => mins(a.tm) - mins(b.tm));
}
function doseState(x) {
  if (x.log) return x.log.status;
  const late = mins(nowHM()) - mins(x.tm);
  // upcoming = before the scheduled time (live countdown, button locked),
  // due = the open window, overdue = past the grace window (button closed,
  // occurrence recorded as missed). Times come from the device clock.
  return late > MISSED_GRACE_MIN ? "overdue" : late >= 0 ? "due" : "upcoming";
}
function logDose(mid, sch, override, by) {
  const m = byId("patient_meds", mid); if (!m) return;
  const s = sch || nowISO();
  const late = !!sch && mins(nowHM()) - mins(s.slice(11, 16)) > 60;
  const log = { id: uid("L"), patient_med_id: mid, scheduled_at: s, taken_at: nowISO(), status: late ? "late" : "taken", recorded_by: by || "patient" };
  if (override) log.override = true;
  db.dose_logs.push(log);
  m.qty_remaining_est = Math.max(0, (m.qty_remaining_est || 0) - (m.dose_tabs || 1));
  save(); toast(t("logged")); render();
}
function addAlert(a) { db.alerts.push(Object.assign({ id: uid("A"), status: "new", created_at: nowISO() }, a)); }
function detect(m) {
  const p = byId("patients", m.patient_id), d = drugOf(m); let n = 0;
  db.patient_meds.filter(x => x.patient_id === m.patient_id && x.id !== m.id && x.status !== "rejected").forEach(o => {
    const od = drugOf(o);
    if (od.active_ingredient === d.active_ingredient) {
      addAlert({ patient_id: p.id, type: "duplicate_ingredient", severity: "high", med_ids: [o.id, m.id],
        message_ar: `تكرار مادة فعالة: ${od.brand_ar} و${d.brand_ar} كلاهما ${ingName(d.active_ingredient, "ar")}. خطر تجاوز الحد اليومي`,
        message_en: `Duplicate ingredient: ${od.brand_en} and ${d.brand_en} are both ${ingName(d.active_ingredient, "en")}. Risk of exceeding the daily limit` }); n++;
    }
    const r = db.interaction_rules.find(r => (r.ingredient_a === d.active_ingredient && r.ingredient_b === od.active_ingredient) || (r.ingredient_b === d.active_ingredient && r.ingredient_a === od.active_ingredient));
    if (r) { addAlert({ patient_id: p.id, type: "interaction", severity: r.severity, med_ids: [m.id, o.id], rule_id: r.id,
      message_ar: `تعارض محتمل: ${d.brand_ar} مع ${od.brand_ar}. ${r.note_ar}`, message_en: `Possible interaction: ${d.brand_en} with ${od.brand_en}. ${r.note_en}` }); n++; }
  });
  if (d.elderly_note_ar && (p.age >= 65 || p.egfr < 60)) { addAlert({ patient_id: p.id, type: "renal_elderly", severity: "medium", med_ids: [m.id],
    message_ar: `${d.brand_ar} لمريض عمره ${p.age} ووظائف الكلى eGFR ${p.egfr}: ${d.elderly_note_ar}`, message_en: `${d.brand_en} for a ${p.age}-year-old with eGFR ${p.egfr}: needs review` }); n++; }
  return n;
}
function recordCount(mid, val) {
  const m = byId("patient_meds", mid), d = drugOf(m), est = m.qty_remaining_est;
  m.last_actual_count = val;
  if (val < 0.8 * est) {
    addAlert({ patient_id: m.patient_id, type: "early_depletion", severity: "medium", med_ids: [m.id],
      message_ar: `نفاد مبكر: المتوقع ${est} حبة ${d.brand_ar} والعدد الفعلي ${val}. احتمال استخدام زائد أو جرعات مضاعفة`,
      message_en: `Early depletion: ${est} ${d.brand_en} tablets expected, ${val} counted. Possible overuse or double doses` });
    toast(t("earlyAlert"));
  } else toast(t("countSaved"));
  m.qty_remaining_est = val; S.countFor = null; save(); render();
}
const sevRank = { high: 0, medium: 1, low: 2 };
const alertsOf = pid => db.alerts.filter(a => a.patient_id === pid).sort((a, b) => (a.status === "new" ? 0 : 1) - (b.status === "new" ? 0 : 1) || sevRank[a.severity] - sevRank[b.severity] || (b.created_at > a.created_at ? 1 : -1));
const medsOf = pid => db.patient_meds.filter(m => m.patient_id === pid);
const daysLeft = m => { const daily = m.as_needed && m.max_daily_tabs ? m.max_daily_tabs : (m.times || []).length * (m.dose_tabs || 1); return daily ? Math.floor((m.qty_remaining_est || 0) / daily) : null; };
const dateOf = s => { const d = parseD(s.slice(0, 10)); const [h, mi] = (s.slice(11, 16) || "00:00").split(":").map(Number); d.setHours(h || 0, mi || 0, 0, 0); return d; };
// Format a duration in minutes as "X h Y min" in the active language.
// Round the total first so 239.5 min becomes "4 h" instead of "3 h 60 min".
// Arabic number agreement: 1 singular, 2 dual, 3-10 plural, 11+ singular
// (ساعة / ساعتين / ساعات / ساعة — دقيقة / دقيقتين / دقائق / دقيقة).
const fmtDur = mt => {
  mt = Math.round(mt);
  const h = Math.floor(mt / 60), mm = mt % 60;
  const ar = lang === "ar";
  const unit = (n, f) => n === 1 ? f[0] : n === 2 ? f[1] : n <= 10 ? f[2] : f[3];
  const hr = n => ar ? unit(n, ["ساعة", "ساعتين", "ساعات", "ساعة"]) : (n === 1 ? "hour" : "hours");
  const mn = n => ar ? unit(n, ["دقيقة", "دقيقتين", "دقائق", "دقيقة"]) : (n === 1 ? "minute" : "minutes");
  const hs = h ? h + " " + hr(h) : "", ms = (mm || !h) ? mm + " " + mn(mm) : "";
  return [hs, ms].filter(Boolean).join(" ");
};
// Live countdown label for a future dose, e.g. "02:45:09" (device clock).
const fmtHMS = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60); };
function prnState(m) {
  const logs = db.dose_logs.filter(l => l.patient_med_id === m.id && l.status !== "missed" && l.taken_at && l.taken_at.startsWith(today()));
  const doses = logs.length, maxD = m.max_daily_doses || null;
  const last = db.dose_logs.filter(l => l.patient_med_id === m.id && l.status !== "missed" && l.taken_at).map(l => l.taken_at).sort().pop();
  const since = last ? (Date.now() - dateOf(last).getTime()) / 60000 : Infinity;
  const intervalLeft = m.min_interval_minutes ? Math.max(0, m.min_interval_minutes - since) : 0;
  return { doses, maxDoses: maxD, atLimit: !!maxD && doses >= maxD, intervalLeft };
}

/* ---------- feature 8: caregiver missed-dose alerts ----------
   Dose Occurrence (what was scheduled) is separated from Dose Event (what
   actually happened). When a scheduled occurrence stays untaken past the
   grace window, an alert record is written to db.missed_alerts and surfaced
   in the caregiver home with two actions: record the dose on the patient's
   behalf, or send a reminder. PRN medicines never generate missed-dose
   alerts (feature 7 rule). Without a backend this is an in-app simulation;
   a real deployment would push the same record over FCM, honouring the same
   quiet-hours rule recorded here for audit. */
const isQuietHours = (hm = nowHM()) => { const m = mins(hm); return m >= 22 * 60 || m < 7 * 60; };

// Scheduled occurrences (non-PRN, approved) that are past the grace window
// and have no dose event recorded.
function missedOccurrences(pid) {
  return dosesToday(pid).filter(x => !x.log && mins(nowHM()) - mins(x.tm) > MISSED_GRACE_MIN);
}

// Sync db.missed_alerts with reality. Idempotent and deduped by
// patient_med_id + scheduled_at (one record per occurrence). Returns true
// only when something changed, so render() saves (and broadcasts) just once
// — otherwise two tabs would ping-pong re-renders forever.
function syncMissedAlerts() {
  let changed = false;
  const cas = db.missed_alerts = db.missed_alerts || [];
  const open = () => cas.filter(a => a.status === "new" || a.status === "reminded");
  // 1) auto-resolve alerts whose dose event arrived (recorded late)
  open().forEach(a => {
    const taken = db.dose_logs.find(l => l.patient_med_id === a.patient_med_id && l.scheduled_at === a.scheduled_at && (l.status === "taken" || l.status === "late"));
    if (taken) { a.status = "resolved"; a.resolved_at = nowISO(); a.resolved_reason = "dose_taken"; changed = true; }
  });
  // 2) close stale open alerts from previous days (audit trail, no nagging)
  open().forEach(a => {
    if (a.scheduled_at.slice(0, 10) < today()) { a.status = "closed"; a.resolved_at = nowISO(); a.resolved_reason = "day_ended"; changed = true; }
  });
  // 3) create records for currently missed occurrences
  db.patients.forEach(p => missedOccurrences(p.id).forEach(x => {
    if (!cas.some(a => a.patient_med_id === x.m.id && a.scheduled_at === x.sch)) {
      cas.push({ id: uid("MA"), patient_id: p.id, patient_med_id: x.m.id, scheduled_at: x.sch, status: "new", created_at: nowISO(), notified_at: null, resolved_at: null, resolved_reason: null, quiet_hours: isQuietHours() });
      changed = true;
    }
  }));
  return changed;
}

// Caregiver banner: open missed-dose alerts for today, with per-alert actions.
// During quiet hours (22:00-07:00) the banner renders in a softer style; a
// real push deployment would suppress delivery entirely in that window.
function missedAlertBanner(p) {
  // Only open alerts for today whose medicine still exists AND is still
  // approved — a med deleted or rejected after the alert was created must not
  // keep an actionable alert alive (nor render an empty alarming shell).
  const open = (db.missed_alerts || []).filter(a => a.patient_id === p.id && a.scheduled_at.slice(0, 10) === today() && (a.status === "new" || a.status === "reminded"))
    .filter(a => { const m = byId("patient_meds", a.patient_med_id); return m && m.status === "approved"; });
  if (!open.length) return "";
  const rows = open.map(a => {
    const m = byId("patient_meds", a.patient_med_id); if (!m || m.status !== "approved") return "";
    const d = drugOf(m);
    return `<div class="row" style="margin-top:10px">${sticker(m, "md")}<div style="flex:1 1 200px"><b>${esc(L(d, "brand"))}</b><p class="small muted">${timeLabel(a.scheduled_at.slice(11, 16))} · ${tabsTxt(m.dose_tabs)}${a.status === "reminded" ? ` · ✓ ${t("missedHandled")}` : ""}</p></div>
    <button class="btn" data-act="missed-take" data-a="${a.id}">${t("missedTakeBtn")}</button>
    ${a.status === "new" ? `<button class="btn ghost" data-act="missed-remind" data-a="${a.id}">${t("missedRemindBtn")}</button>` : ""}</div>`;
  }).join("");
  return `<div class="missed-banner ${isQuietHours() ? "quiet" : ""}" role="alert"><b>⏰ ${t("missedTitle")}</b>${rows}</div>`;
}

/* ---------- dose reminders (in-app, feature: dose-time engine) ----------
   Two reminders per scheduled occurrence, like mainstream medication apps:
   half an hour before the dose time ("pre30") and again when the time
   arrives ("due"). Records are deduped per occurrence + kind and stored in
   db.dose_notices, so ANY tab (patient, caregiver, doctor) can run the sync
   exactly once per event and every other tab sees the same state through
   BroadcastChannel. Old days are pruned on each sync. Real push delivery to
   a locked phone needs the backend phase; here delivery is an in-app toast
   plus the persistent banner in the patient view. */
function syncDoseNotices() {
  let changed = false;
  const ns = db.dose_notices = (db.dose_notices || []).filter(n => n.scheduled_at.slice(0, 10) >= today());
  db.patients.forEach(p => dosesToday(p.id).forEach(x => {
    if (x.log) return;
    const late = mins(nowHM()) - mins(x.tm);
    // "due" is only meaningful inside the open window — past the grace the
    // button is closed and the occurrence is a missed alert, not a reminder.
    const kind = late > MISSED_GRACE_MIN ? null : late >= 0 ? "due" : late >= -30 ? "pre30" : null;
    if (!kind || ns.some(n => n.patient_med_id === x.m.id && n.scheduled_at === x.sch && n.kind === kind)) return;
    ns.push({ id: uid("N"), patient_id: p.id, patient_med_id: x.m.id, scheduled_at: x.sch, kind, created_at: nowISO() });
    changed = true;
    // Toast once, from whichever tab created the record — only in the
    // patient view for that patient (the caregiver/doctor see the same
    // state through the banner and their own screens), and never on the
    // signed-out login screen where a floating toast would be confusing.
    if (route() === "patient" && x.m.patient_id === S.patientId) toast(`🔔 ${kind === "pre30" ? t("noticeIn30") : t("noticeNow")}: ${L(drugOf(x.m), "brand")} — ${timeLabel(x.tm)}`);
  }));
  return changed;
}

// Patient-side reminders banner: only what is still relevant right now. A
// "pre30" notice disappears at dose time (its "due" notice takes over), and
// a "due" notice disappears once the dose is logged or its window closes.
function noticeBanner(p) {
  const ds = dosesToday(p.id);
  const items = (db.dose_notices || []).filter(n => n.patient_id === p.id && n.scheduled_at.slice(0, 10) === today()).map(n => {
    const x = ds.find(x => x.m.id === n.patient_med_id && x.sch === n.scheduled_at); if (!x) return "";
    const late = mins(nowHM()) - mins(x.tm);
    if (n.kind === "pre30" && (x.log || late >= 0)) return "";
    if (n.kind === "due" && (x.log || late > MISSED_GRACE_MIN)) return "";
    const d = drugOf(x.m);
    return `<div class="row"><span class="chip medium">${n.kind === "pre30" ? "⏳ " + t("noticeIn30") : "⏰ " + t("noticeNow")}</span><b>${esc(L(d, "brand"))}</b><span class="sp">${timeLabel(x.tm)} · ${tabsTxt(x.m.dose_tabs)}</span></div>`;
  }).filter(Boolean);
  if (!items.length) return "";
  return `<div class="notice-banner" role="status"><b>🔔 ${t("noticeTitle")}</b>${items.join("")}</div>`;
}

/* ---------- login gate (roles) + patient consent + doctor access ----------
   The site ALWAYS opens on a login screen: the visitor picks a role
   (patient / caregiver / pharmacist / doctor) and signs in through a
   Nafath-styled simulation that deliberately performs NO verification in this
   prototype — any name and any national ID are accepted (empty fields fall
   back to the demo persona). The session lives in sessionStorage (per tab,
   like a real browser session) and render() enforces it as a route guard:
   without a session every hash renders the login screen; with a session only
   the signed-in role's own home route is reachable — any other hash bounces
   straight back to it. Each sign-in is persisted in db.nafath_requests for
   audit. The signed-in patient session is what authorises consent actions;
   doctor access to a patient record stays gated by an explicit, revocable
   patient consent modelled on FHIR R4 Consent (status + scope + period +
   provision) with a full audit trail on each record. Identity numbers are
   fictional demo data (data.js); only masked fragments are ever displayed. */
/* ---------- login gate: per-tab session (the sign-in IS the session) ---------- */
const SESS_KEY = "mg_session";
const ROLE_HOME = { patient: "patient", caregiver: "caregiver", pharmacist: "clinic", doctor: "doctor" };
const ROLE_USER = { patient: "U1", caregiver: "U2", pharmacist: "U4", doctor: "U5" };
const ROLE_LABEL = { patient: "rPatient", caregiver: "rCare", pharmacist: "rPharm", doctor: "doctorNav" };
const appSession = () => { try { return JSON.parse(sessionStorage.getItem(SESS_KEY) || "null"); } catch (e) { return null; } };
function setSession(s) { try { s ? sessionStorage.setItem(SESS_KEY, JSON.stringify(s)) : sessionStorage.removeItem(SESS_KEY); } catch (e) {} }
const maskId = id => id ? "••••••" + String(id).slice(-4) : "";
const doctorSession = () => { const s = appSession(); return s && s.role === "doctor" ? s : null; };
const personaUser = role => byId("users", ROLE_USER[role]);
const roleLabel = role => t(ROLE_LABEL[role] || "home");

// Lazily flip active consents past their end date (idempotent; render() saves only on change).
function syncConsents() {
  let changed = false;
  const cs = db.consents = db.consents || [];
  cs.forEach(c => {
    if (c.status === "active" && c.expires_at <= nowISO()) {
      c.status = "expired";
      (c.audit = c.audit || []).push({ action: "expired", at: nowISO(), by: "system" });
      changed = true;
    }
  });
  return changed;
}

// Doctor U5's live consent for a patient — the ONLY key to the medication record.
function consentFor(pid) {
  return (db.consents || []).find(c => c.patient_id === pid && c.doctor_id === "U5" && c.status === "active" && c.expires_at > nowISO()) || null;
}

const nafathShield = (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l12 4.5v9c0 7.3-5 12.6-12 14.5C9 28.1 4 22.8 4 15.5v-9z" fill="currentColor"/><path d="M11 16.2l3.4 3.4L21.5 12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function consentChip(pid) {
  if (consentFor(pid)) return `<span class="chip ok">✓ ${t("docConsentActive")}</span>`;
  const pend = (db.access_requests || []).find(r => r.patient_id === pid && r.status === "pending");
  if (pend) return `<span class="chip medium">⏳ ${t("docConsentPending")}</span>`;
  return `<span class="chip gray">${t("docConsentNone")}</span>`;
}

function doctorHome(s) {
  const u5 = byId("users", "U5");
  const cards = db.patients.map(p => `<article class="card doc-pt"><div class="row"><div><h3>${esc(L(p, "name"))}</h3><p class="muted small">${p.age} ${t("years")} · ${esc((L(p, "conditions") || []).slice(0, 2).join("، "))}</p></div><span class="sp">${consentChip(p.id)}</span></div>
  <div class="row" style="margin-top:12px">${consentFor(p.id) ? `<button class="btn" data-act="doc-view" data-p="${p.id}">${t("docViewFile")}</button>` : (db.access_requests || []).some(r => r.patient_id === p.id && r.status === "pending") ? `<span class="small muted">⏳ ${t("docConsentPending")}</span>` : `<button class="btn ghost" data-act="doc-request" data-p="${p.id}">${t("docRequestAccess")}</button>`}</div></article>`).join("");
  return `<section class="card nf-session"><div class="row">${nafathShield(30)}<div><b>${esc(s.name || L(u5, "name"))}</b><p class="small muted">${t("nafathVerifiedChip")} · ${u5 && u5.license_no ? " · " + esc(u5.license_no) : ""}${s.national_id ? ` · <bdi dir="ltr">${esc(maskId(s.national_id))}</bdi>` : ""}</p></div><button class="btn ghost sp" data-act="logout">${t("nafathLogout")}</button></div></section>
  <h2 style="margin:18px 0 12px">${t("myPatients")}</h2><div class="list">${cards}</div>`;
}

// Read-only medication record for a consented patient. The consent is re-checked
// on every render so a revoke from another tab closes the view immediately.
function doctorFile(p) {
  const c = consentFor(p.id);
  if (!c) { S.docView = null; return doctorHome(doctorSession()); }
  const ms = medsOf(p.id).filter(m => m.status !== "rejected");
  const from = addDays(today(), -6);
  const schedIds = ms.filter(m => m.status === "approved" && !m.as_needed).map(m => m.id);
  const schedLogs = db.dose_logs.filter(l => schedIds.includes(l.patient_med_id) && l.taken_at && l.taken_at >= from && l.status !== "missed");
  // Expected counts only slots that already came due: full past days entirely,
  // today only up to now (mirrors the patient view's "due" logic) so early in
  // the day the 7-day figure is not systematically dragged down.
  let expected = 0;
  ms.filter(m => m.status === "approved" && !m.as_needed).forEach(m => {
    const start = (m.start_date || "") > from ? m.start_date : from;
    const full = Math.max(0, diffDays(start, today()));
    const todaySlots = (m.times || []).filter(x => mins(x) <= mins(nowHM())).length;
    expected += full * (m.times || []).length + todaySlots;
  });
  const pct = expected ? Math.min(100, Math.round(schedLogs.length * 100 / expected)) : null;
  const missed7 = (db.missed_alerts || []).filter(a => a.patient_id === p.id && a.scheduled_at >= from).length;
  const openAlerts = alertsOf(p.id).filter(a => a.status === "new").length;
  const rows = ms.map(m => { const d = drugOf(m); return `<tr><td>${sticker(m, "sm")}</td><td><b>${esc(L(d, "brand"))}</b></td><td>${esc(ingName(d.active_ingredient))}</td><td><bdi dir="ltr">${esc(d.strength)}</bdi></td><td>${m.status === "approved" ? `${tabsTxt(m.dose_tabs)}${SEP()}${schedTxt(m)}` : "—"}</td><td>${statusChip(m.status)}</td></tr>`; }).join("");
  const missedList = (db.missed_alerts || []).filter(a => a.patient_id === p.id && a.scheduled_at >= from).slice(-3).map(a => { const m = byId("patient_meds", a.patient_med_id); return m ? `<li><span class="chip medium">${timeLabel(a.scheduled_at.slice(11, 16))}</span> <span class="small">${esc(L(drugOf(m), "brand"))} · ${dateLabel(a.scheduled_at)} · ${tabsTxt(m.dose_tabs)}</span></li>` : ""; }).join("");
  const audit = (c.audit || []).slice(-6).reverse().map(x => `<li><span class="chip gray">${esc(t("audit_" + x.action))}</span> <span class="small muted">${dateLabel(x.at)} · ${timeLabel(x.at.slice(11, 16))}</span></li>`).join("");
  return `<button class="btn ghost" data-act="doc-back" style="margin-bottom:14px">${t("docBack")}</button>
  <section class="card"><div class="row"><div><h2>${esc(L(p, "name"))}</h2><p class="muted small">${t("nafathLinked")} · ${t("idLast4")} <bdi dir="ltr">${esc(String(p.national_id || "").slice(-4))}</bdi></p></div><span class="sp chip doc-ro">🔒 ${t("docReadOnly")}</span></div>
  <div class="facts" style="margin-top:10px"><span><b>${p.age}</b> ${t("years")} · ${t(p.gender)}</span><span>${t("egfr")}: <b>eGFR ${p.egfr}</b></span><span>${t("allergies")}: <b>${esc((L(p, "allergies") || []).join("، "))}</b></span><span>${t("consentActive")}: <b>${dateLabel(c.expires_at)}</b></span></div>
  <p class="small muted" style="margin-top:6px">${esc((L(p, "conditions") || []).join(" · "))} · ${t("readOnlyNote")}</p></section>
  <section class="card" style="margin-top:16px"><h2>${t("profile")}</h2><div class="scroll"><table class="stack"><thead><tr><th>${t("colSticker")}</th><th>${t("colBrand")}</th><th>${t("colIng")}</th><th>${t("colStrength")}</th><th>${t("colDose")}</th><th>${t("colStatus")}</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  <div class="grid2" style="margin-top:16px">
    <section class="card"><h2>${t("docAdherence7")}</h2>${pct !== null ? `<div style="font-size:38px;font-weight:800;line-height:1.2">${pct}%</div>` : `<p class="muted">${t("noLogs")}</p>`}
    <p class="small muted" style="margin-top:6px">${t("docTaken7")}: <b>${schedLogs.length}</b> · ${t("docMissed7")}: <b>${missed7}</b> · ${t("alertsT")}: <b>${openAlerts}</b></p>${missedList ? `<ul class="nf-audit" style="margin-top:8px">${missedList}</ul>` : ""}</section>
    <section class="card"><h2>${t("consentAuditT")}</h2><ul class="nf-audit">${audit || `<li class="muted small">—</li>`}</ul><p class="small muted">${t("consentScope")}: ${t("scopeMeds")} · ${t("scopeLogs")}</p></section>
  </div>`;
}

function vDoctor() {
  const s = doctorSession();
  if (!s) return ""; // unreachable: the route guard guarantees a doctor session on #doctor
  if (S.docView) {
    const p = byId("patients", S.docView);
    if (p && consentFor(p.id)) return doctorFile(p);
    S.docView = null; // consent vanished (revoked/expired from another tab): fall back safely
  }
  return doctorHome(s);
}

/* ---------- feature 10: consent lifecycle ---------- */
function grantConsent(pid, days) {
  const p = byId("patients", pid); if (!p) return;
  // Authorised by the signed-in patient session: render()'s route guard
  // guarantees that this code only ever runs inside the patient view with a
  // patient session, so no extra verification step is needed here.
  // One active consent per (patient, doctor) pair: a second grant (two verified
  // tabs) must not create a duplicate that survives a later revoke.
  if (consentFor(pid)) return;
  const reqs = (db.access_requests || []).filter(r => r.patient_id === pid && r.status === "pending");
  const audit = [];
  reqs.forEach(r => { (r.audit || []).forEach(x => audit.push(x)); r.status = "granted"; r.closed_at = nowISO(); } );
  audit.push({ action: "granted", at: nowISO(), by: "patient", method: "nafath_simulated" });
  const expires = addDays(nowISO(), days);
  const u5 = byId("users", "U5") || {};
  const c = { id: uid("C"), patient_id: pid, patient_national_id_last4: String(p.national_id || "").slice(-4), doctor_id: "U5", doctor_national_id_last4: String(u5.national_id || "").slice(-4), status: "active", scope: ["medications", "dose_logs"], granted_at: nowISO(), expires_at: expires, revoked_at: null, method: "nafath_simulated", audit,
    fhir_consent: { resourceType: "Consent", status: "active", scope: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/consentscope", code: "treatment" }] }, category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "INFAO" }] }], patient: { reference: "Patient/" + pid }, provision: { type: "permit", period: { start: nowISO(), end: expires }, data: [{ meaning: "AUTH", reference: "MedicationRequest/" + pid }] } } };
  (db.consents = db.consents || []).push(c);
  p.national_id_verified = true;
  addAlert({ patient_id: pid, type: "consent_change", severity: "low", med_ids: [], message_ar: `منح المريض ${p.name_ar} الطبيب ${u5.name_ar} صلاحية عرض الملف الدوائي حتى ${expires.slice(0, 10)} (موثق عبر نفاذ)`, message_en: `Patient ${p.name_en} granted ${u5.name_en} read-only record access until ${expires.slice(0, 10)} (Nafath verified)` });
  save(); closeModal(); toast(t("grantDone")); render();
}

function revokeConsent(pid) {
  // Authorised by the signed-in patient session (see grantConsent above).
  // Revoke ALL active consents for the pair — never leave a second record
  // keeping the doctor's access alive after the patient pulled the plug.
  const actives = (db.consents || []).filter(c => c.patient_id === pid && c.doctor_id === "U5" && c.status === "active");
  if (!actives.length) return;
  const p = byId("patients", pid), u5 = byId("users", "U5") || {};
  actives.forEach(c => {
    c.status = "revoked"; c.revoked_at = nowISO();
    (c.audit = c.audit || []).push({ action: "revoked", at: nowISO(), by: "patient", method: "nafath_simulated" });
  });
  addAlert({ patient_id: pid, type: "consent_change", severity: "medium", med_ids: [], message_ar: `ألغى المريض ${p.name_ar} موافقة الوصول للطبيب ${u5.name_ar}`, message_en: `Patient ${p.name_en} revoked ${u5.name_en}'s record access` });
  save(); toast(t("revokeDone")); render();
}

function requestAccess(pid) {
  const p = byId("patients", pid);
  if (!p || consentFor(pid) || (db.access_requests || []).some(r => r.patient_id === pid && r.status === "pending")) return;
  (db.access_requests = db.access_requests || []).push({ id: uid("AR"), patient_id: pid, doctor_id: "U5", status: "pending", created_at: nowISO(), closed_at: null, audit: [{ action: "requested", at: nowISO(), by: "doctor", method: "nafath_simulated" }] });
  addAlert({ patient_id: pid, type: "access_request", severity: "low", med_ids: [], message_ar: `طلب د. خالد العمري الوصول إلى ملف ${p.name_ar} الدوائي (للقراءة فقط) عبر بوابة نفاذ`, message_en: `Dr. Khalid Alomari requested read-only access to ${p.name_en}'s medication record via Nafath` });
  save(); toast(t("docRequested")); render();
}

// Close every pending request for the pair (idempotent across duplicate tabs).
function closeAccessRequests(pid, status, by) {
  (db.access_requests || []).filter(r => r.patient_id === pid && r.status === "pending").forEach(r => {
    r.status = status; r.closed_at = nowISO();
    (r.audit = r.audit || []).push({ action: status === "granted" ? "granted" : "declined", at: nowISO(), by, method: "nafath_simulated" });
  });
}

// Patient-side card inside pToday: Nafath verification, doctor access request,
// grant (with scope + duration), revoke, and the audit trail.
// Patient-side card inside pToday: doctor access request, grant (with scope +
// duration), revoke, and the audit trail. The patient signed in through the
// login gate, so consent actions are authorised by that session directly —
// there is no second in-page verification step any more.
function patientConsentCard(p) {
  const s = appSession();
  const c = consentFor(p.id);
  const req = (db.access_requests || []).find(r => r.patient_id === p.id && r.status === "pending");
  const badge = `<div class="row">${nafathShield(30)}<b class="nf-brand">نفاذ</b></div>`;
  const verLine = `<p><span class="chip ok">✓ ${t("patientVerified")}</span>${s && s.national_id ? ` <span class="small muted">${t("idLast4")} <bdi dir="ltr">${esc(maskId(s.national_id))}</bdi></span>` : ""}</p>`;
  const reqBox = req && !c ? `<div class="consent-req" role="alert"><b>🔔 ${t("pendingReqT")}</b><p class="small">${t("pendingReqBody")}</p></div>` : "";
  let body;
  if (c) {
    const audit = (c.audit || []).slice(-6).reverse().map(x => `<li><span class="chip gray">${esc(t("audit_" + x.action))}</span> <span class="small muted">${dateLabel(x.at)} · ${timeLabel(x.at.slice(11, 16))}</span></li>`).join("");
    body = `${verLine}
    <div class="facts" style="margin-top:10px"><span><b>${t("consentActive")}: ${dateLabel(c.expires_at)}</b></span><span>${t("consentScope")}: ${t("scopeMeds")} · ${t("scopeLogs")}</span><span>${t("readOnlyNote")}</span></div>
    <details class="side" style="margin-top:10px"><summary>${t("consentAuditT")}</summary><ul class="nf-audit">${audit}</ul></details>
    <div class="row" style="margin-top:12px"><button class="btn danger" data-act="pt-revoke">${t("revokeBtn")}</button></div>`;
  } else {
    body = `${verLine}${reqBox}
    <p class="muted" style="margin-top:10px">${t("consentNone")}</p>
    <div class="facts" style="margin-top:8px"><span>${t("consentScope")}: ${t("scopeMeds")} · ${t("scopeLogs")}</span><span>${t("readOnlyNote")}</span></div>
    <div class="row" style="margin-top:12px"><label class="field">${t("consentDuration")}<select id="cd-dur"><option value="7">${t("dur7")}</option><option value="30" selected>${t("dur30")}</option><option value="90">${t("dur90")}</option></select></label>
    <button class="btn" data-act="pt-grant">${t("grantBtn")}</button>${req ? `<button class="btn ghost" data-act="pt-decline">${t("declineReq")}</button>` : ""}</div>`;
  }
  return `<section class="card consent-card" style="margin-top:26px">${badge}<h2 style="margin:10px 0 8px">${t("consentT")}</h2>${body}</section>`;
}

/* ---------- state + ui helpers ---------- */
const S = { pTab: "today", cTab: "home", kTab: "profile", kPatient: "PT1", patientId: "PT1", scan: null, countFor: null, err: {}, docView: null, loginRole: null };
const route = () => { const h = (location.hash || "#home").slice(1); return ["home", "patient", "caregiver", "clinic", "doctor"].includes(h) ? h : "home"; };
let toastTimer;
function toast(msg) { const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 3200); }
const modal = document.getElementById("modal");
function openModal(html) { modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; const b = modal.querySelector("button"); b && b.focus(); }
function closeModal() { modal.hidden = true; modal.innerHTML = ""; try { stopAudio(); } catch (e) {} }
const tabBar = (key, items) => `<div class="tabs" role="tablist">${items.map(([v, label]) => `<button role="tab" aria-selected="${S[key] === v}" class="${S[key] === v ? "on" : ""}" data-act="tab" data-k="${key}" data-v="${v}">${label}</button>`).join("")}</div>`;
const sevChip = s => `<span class="chip ${s}">${t("sev_" + s)}</span>`;
const statusChip = s => `<span class="chip ${s === "approved" ? "ok" : s === "rejected" ? "gray" : "medium"}">${t("status_" + s)}</span>`;
const userName = id => { const u = byId("users", id); return u ? L(u, "name") : ""; };
const byLabel = r => t("by_" + r) || r;

function renderTop(r) {
  // Role isolation: the top bar never offers other roles. Signed in, it shows
  // only the session chip (entered name or the demo persona, role, masked ID)
  // plus a sign-out button; signed out, it shows nothing but the brand.
  const s = appSession();
  const chip = s ? `<span class="chip sess">${nafathShield(18)}<span>${esc(s.name || (personaUser(s.role) ? L(personaUser(s.role), "name") : ""))}</span>· ${esc(roleLabel(s.role))}${s.national_id ? ` · <bdi dir="ltr">${esc(maskId(s.national_id))}</bdi>` : ""}</span>` : "";
  document.getElementById("top").innerHTML = `<a class="logo" href="#home"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l12 4.5v9c0 7.3-5 12.6-12 14.5C9 28.1 4 22.8 4 15.5v-9z" fill="#0E6B63"/><rect x="10" y="12" width="12" height="8" rx="4" fill="#fff"/><path d="M16 12h2a4 4 0 0 1 0 8h-2z" fill="#F2B84B"/></svg>MedGuard Saudi</a>
  <nav class="nav">${chip}</nav>
  <button class="tbtn" data-act="lang">${t("langBtn")}</button><button class="tbtn" data-act="reset">${t("reset")}</button>${s ? `<button class="tbtn" data-act="logout">${t("nafathLogout")}</button>` : ""}`;
}

/* ---------- login gate: the first screen everyone sees ---------- */
function vLogin() {
  const m1 = byId("patient_meds", "M1") || { color: "#2563EB", number: 1, symbol: "circle" };
  const roles = [
    ["patient", t("rPatient"), userName("U1"), t("rPatientD")],
    ["caregiver", t("rCare"), userName("U2"), t("rCareD")],
    ["pharmacist", t("rPharm"), userName("U4"), t("rPharmD")],
    ["doctor", t("doctorGate"), userName("U5"), t("doctorGateD")]
  ];
  return `<section class="hero"><div><h1>MedGuard Saudi</h1><p class="lead">${t("tagline")}</p><p class="small">${t("demoNote")}</p></div>
  <div class="hero-pic">${boxSVG(byId("drug_catalog", "D01"), m1)}</div></section>
  <p class="hint" style="margin-top:22px">${t("loginPick")}</p>
  <section class="roles">${roles.map(([role, n, who, d]) => `<button class="role ${S.loginRole === role ? "on" : ""}" data-act="login-pick" data-role="${role}"><h2>${n}</h2><span class="who">${esc(who)}</span><p class="muted">${d}</p></button>`).join("")}</section>
  ${S.loginRole ? loginForm(S.loginRole) : ""}`;
}
// The prototype deliberately performs NO verification: any name and any ID are
// accepted, and empty fields fall back to the demo persona of the chosen role.
function loginForm(role) {
  const u = personaUser(role);
  return `<section class="card login-form"><div class="nf-head">${nafathShield(40)}<div><b class="nf-brand">نفاذ</b><p class="small muted">${t("nafathNote")}</p></div></div>
  <h2>${t("nafathLogin")} — ${esc(roleLabel(role))}</h2>
  <label class="field">${t("loginName")}<input id="lg-name" maxlength="60" placeholder="${esc(u ? L(u, "name") : "")}"></label>
  <label class="field">${t("nafathId")}<input id="lg-id" inputmode="numeric" maxlength="20" dir="ltr" placeholder="${esc(t("loginIdHint"))}" autocomplete="off"></label>
  <div class="row"><button class="btn big" data-act="login-go" data-role="${role}">${t("nafathLogin")}</button><button class="btn ghost" data-act="login-cancel">${t("cancel")}</button></div></section>`;
}
function doLogin(role, name, nid) {
  const u = personaUser(role);
  // Defensive state reset: the patient view is bound to the demo persona, so a
  // future patient-picker can never silently widen consent authority.
  S.patientId = "PT1"; S.pTab = "today"; S.cTab = "home"; S.kTab = "profile";
  (db.nafath_requests = db.nafath_requests || []).push({ id: uid("NF"), role, patient_id: role === "patient" ? "PT1" : null, national_id_last4: String(nid || "").slice(-4), code: null, status: "approved", method: "login_open_sim", created_at: nowISO(), closed_at: nowISO() });
  setSession({ role, name: String(name || "").trim() || (u ? L(u, "name") : ""), national_id: String(nid || "").trim(), at: nowISO() });
  S.loginRole = null; S.docView = null;
  save(); toast(t("loginWelcome"));
  location.hash = ROLE_HOME[role];
  render();
}
function logout() {
  setSession(null); S.loginRole = null; S.docView = null;
  toast(t("logoutDone"));
  location.hash = "home";
  render();
}

/* ---------- patient ---------- */
function vPatient() {
  const p = byId("patients", S.patientId);
  const head = `<div class="pv-head"><div><h1>${t("hello")} ${esc(L(p, "name").split(" ")[0])}</h1><p class="muted">${dateLabel(today())}</p></div></div>`;
  if (!p.caregiver_consent) return head + `<div class="card assist"><h2>${t("consentQ")}</h2><p class="muted">${esc(userName(p.caregiver_id))}</p><button class="btn big" data-act="consent">${t("consentYes")}</button></div>`;
  // The assistant screen itself lives in the persistent #assist-view host;
  // #app only renders the header and tab bar for this tab. There is no
  // dedicated "assistant" tab any more (feature 9 phase 3): the large call
  // button inside "Today's medicines" is the single entry point, so elderly
  // users meet the assistant where their medicines already live.
  const body = S.pTab === "assistant" ? "" : S.pTab === "reminders" ? pReminders(p) : pToday(p);
  const sel = db.patients.map(x => `<option value="${x.id}" ${x.id === S.patientId ? "selected" : ""}>${esc(L(x, "name"))}</option>`).join("");
  return head + remBanner(p) + tabBar("pTab", [["today", t("todayT")], ["reminders", t("reminders")]]) + body;
}
function doseCard(x) {
  const d = drugOf(x.m), st = doseState(x), done = st === "taken" || st === "late";
  // Dose lifecycle driven by the device clock:
  //  - taken/late: green confirmation label (RAWAN-1 hides the card via CSS)
  //  - upcoming:   locked ghost button carrying a live per-second countdown
  //                ([data-cd] is updated by the 1s ticker, never re-rendered)
  //  - due:        the open "I took it" window
  //  - overdue:    past the grace window — button closed for good, red label,
  //                occurrence recorded as missed (syncMissedAlerts)
  let act;
  if (done) act = `<span class="done-lbl">✓ ${t("taken")} ${esc(timeLabel(x.log.taken_at.slice(11, 16)))}</span>`;
  else if (st === "upcoming") act = `<button class="btn big ghost" disabled dir="ltr" data-cd="${x.sch}">⏳ ${fmtHMS(dateOf(x.sch).getTime() - Date.now())}</button><span class="cd-lbl">${t("takeOpens")}</span>`;
  else if (st === "overdue") act = `<button class="btn big missed" disabled>✕ ${t("overdue")}</button><span class="cd-lbl">${t("missedNote")}</span>`;
  else act = `<button class="btn big" data-act="take" data-m="${x.m.id}" data-s="${x.sch}">${t("takeIt")}</button>`;
  return `<article class="dose ${done ? "done" : ""} ${st === "overdue" ? "is-missed" : ""}"><div class="pair"><button class="stk-btn" data-act="openMed" data-m="${x.m.id}" aria-label="${esc(L(d, "brand"))}">${sticker(x.m, "lg")}</button><button class="box-btn" data-act="openMed" data-m="${x.m.id}" tabindex="-1" aria-hidden="true">${boxSVG(d, x.m)}</button></div>
  <div><h3>${esc(L(d, "brand"))}</h3><p>${timeLabel(x.tm)}${SEP()}${tabsTxt(x.m.dose_tabs)}</p><p class="use">${esc(useTxt(d))}</p></div><div class="dose-act">${act}</div></article>`;
}
function pToday(p) {
  const ds = dosesToday(p.id);
  // Three daily periods (standard convention): morning 05:00-11:59, noon &
  // afternoon 12:00-16:59, evening 17:00-04:59 — late-night doses belong to
  // the evening/night period, not to the next calendar morning.
  const slotIcons = { morning: "☀️", noon: "🌤️", evening: "🌙" };
  const slotRanges = { morning: t("rngMorning"), noon: t("rngNoon"), evening: t("rngEvening") };
  const slots = [
    ["morning", x => mins(x.tm) >= 300 && mins(x.tm) < 720],
    ["noon", x => mins(x.tm) >= 720 && mins(x.tm) < 1020],
    ["evening", x => mins(x.tm) >= 1020 || mins(x.tm) < 300]
  ];
  let h = noticeBanner(p) + `<p class="hint">${t("tapHint")}</p>`;
  slots.forEach(([k, f]) => {
    const it = ds.filter(f);
    if (it.length) {
      h += `<section class="slot"><h2>${slotIcons[k] || ""} ${t(k)} <span class="rng">${slotRanges[k]}</span></h2><div class="list">${it.map(doseCard).join("")}</div></section>`;
    }
  });
  const prn = medsOf(p.id).filter(m => m.status === "approved" && m.as_needed);
  if (prn.length) {
    h += `<section class="slot"><h2>🩺 ${t("prn")}</h2><div class="list">${prn.map(m => {
      const d = drugOf(m), ps = prnState(m), blocked = ps.atLimit && (m.enforcement || "block") === "block", wait = ps.intervalLeft > 0;
      const counter = `${t("prnToday")}: ${ps.doses}${ps.maxDoses ? ` ${t("prnOf")} ${ps.maxDoses}` : ""}`;
      const act = blocked ? `<span class="warn">${t("limitReached")}</span><span class="small muted">${t("limitNote")}</span>`
        : `<button class="btn big ghost" data-act="take" data-m="${m.id}" data-s="">${t("tookOne")}</button>${wait ? `<span class="warn">${t("nextIn")} ${fmtDur(ps.intervalLeft)}</span>` : ""}${ps.atLimit ? `<span class="warn">${t("limitReached")}</span><span class="small muted">${t("limitNote")}</span>` : ""}`;
      return `<article class="dose"><div class="pair"><button class="stk-btn" data-act="openMed" data-m="${m.id}" aria-label="${esc(L(d, "brand"))}">${sticker(m, "lg")}</button><button class="box-btn" data-act="openMed" data-m="${m.id}" tabindex="-1" aria-hidden="true">${boxSVG(d, m)}</button></div><div><h3>${esc(L(d, "brand"))}</h3><p>${esc(counter)}</p><p class="use">${esc(useTxt(d))}</p></div><div class="dose-act">${act}</div></article>`;
    }).join("")}</div></section>`;
  }
  // Feature 10: patient-side Nafath verification + doctor consent management.
  h += patientConsentCard(p);
  // Voice assistant launcher: a large, obvious call button for elderly users
  // (feature 9). This is the ONLY entry point — no separate tab.
  h += `<section class="card assist-launch">${micSVG(56)}<div class="launch-txt"><h2>${t("askMe")}</h2><p class="muted small">${t("assistHint")}</p></div><button class="btn big" data-act="go-assist">${t("assistCall")}</button></section>`;
  return h;
}
// NOTE: the old inline pAssist() (which embedded <elevenlabs-convai> in re-rendered
// innerHTML) was replaced by the persistent #assist-view host below (feature 9).
// Rawan's quick actions (book appointment / call pharmacist) moved into the
// persistent chrome in refreshAssistChrome(), using the app's data-act pattern.
function pReminders(p) {
  const next = dosesToday(p.id).filter(x => !x.log && doseState(x) !== "overdue");
  const ap = db.appointments.filter(a => a.patient_id === p.id && a.date.slice(0, 10) >= today()).sort((a, b) => a.date > b.date ? 1 : -1);
  const low = medsOf(p.id).filter(m => m.status === "approved" && daysLeft(m) !== null && daysLeft(m) <= 7);
  return `<div class="grid2"><section class="card"><h2>${t("nextDoses")}</h2><div class="list" style="margin-top:12px">${next.length ? next.map(x => `<div class="row">${sticker(x.m, "md")}<b>${esc(L(drugOf(x.m), "brand"))}</b><span class="sp">${timeLabel(x.tm)}</span></div>`).join("") : `<p class="muted">${t("allDone")}</p>`}</div></section>
  <section class="card"><h2>${t("appts")}</h2><div class="list" style="margin-top:12px">${ap.map(apptCard).join("")}</div></section>
  <section class="card"><h2>${t("refill")}</h2><div class="list" style="margin-top:12px">${low.length ? low.map(m => `<div class="row">${sticker(m, "md")}<b>${esc(L(drugOf(m), "brand"))}</b><span class="sp chip medium">${t("daysLeft")} ${daysLeft(m)} ${t("days")}</span></div>`).join("") : `<p class="muted">${t("noRefill")}</p>`}</div></section></div>`;
}
function medSpeech(m) {
  const d = drugOf(m);
  if (lang === "ar") {
    const FEM = { "#2563eb": "الزرقاء", "#dc2626": "الحمراء", "#7c3aed": "البنفسجية", "#ea580c": "البرتقالية", "#ca8a04": "الصفراء", "#16a34a": "الخضراء", "#db2777": "الوردية", "#0d9488": "الفيروزية", "#92400e": "البنية" };
    const NUM = ["", "واحد", "اثنين", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"];
    const SYM = { circle: "دائرة", heart: "قلب", moon: "هلال", star: "نجمة", triangle: "مثلث", sun: "شمس", square: "مربع", diamond: "معيّن" };
    const said = (m.instructions_ar || "") + (m.precautions_ar || "");
    const dur = m.duration_ar === "مستمر" ? (/وقف/.test(said) ? "وهذا علاج مستمر." : "وهذا علاج مستمر، لا توقفه إلا بكلام الطبيب.") : m.duration_ar ? `ومدته: ${m.duration_ar}.` : "";
    return `هذي الحبة ${FEM[String(m.color).toLowerCase()] || ""}، رقم ${NUM[m.number] || m.number}، اللي عليها ${SYM[m.symbol] || ""}. اسمها ${d.brand_ar}. ${m.instructions_ar || ""}. ${dur} ${m.precautions_ar ? "وانتبه: " + m.precautions_ar + "." : ""}`;
  }
  return `This is the ${colorName(m.color)} tablet, number ${m.number}, with the ${symName(m.symbol)}. It is ${d.brand_en}. ${m.instructions_en || ""}. ${m.duration_en === "Ongoing" ? "It is an ongoing treatment. Do not stop it without your doctor." : ""} ${m.precautions_en ? "Note: " + m.precautions_en + "." : ""}`;
}
function pickVoice() {
  const vs = speechSynthesis.getVoices(), want = lang === "ar" ? "ar" : "en";
  const ok = vs.filter(v => (v.lang || "").toLowerCase().startsWith(want));
  const nat = v => /natural|online|neural/i.test(v.name);
  const pref = lang === "ar" ? ["ar-sa", "ar-ae", "ar-kw", "ar-qa", "ar-bh", "ar-om"] : ["en-us", "en-gb"];
  const male = v => /hamed|naayf|shakir|fahed|hamdan|moaz|male/i.test(v.name) && !/female/i.test(v.name);
  if (lang === "ar") { const m1 = ok.find(v => male(v) && nat(v)) || ok.find(male); if (m1) return m1; }
  for (const p of pref) { const v = ok.find(v => v.lang.toLowerCase() === p && nat(v)); if (v) return v; }
  return ok.find(nat) || ok.find(v => v.lang.toLowerCase() === pref[0]) || ok[0] || null;
}
function speak(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\s+/g, " ").replace(/\.\s*\./g, "."));
    u.lang = lang === "ar" ? "ar-SA" : "en-US"; u.rate = .88;
    const v = pickVoice(); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
let curAudio = null;
function stopAudio() { try { if (curAudio) { curAudio.pause(); curAudio = null; } speechSynthesis.cancel(); } catch (e) {} }
function playMed(m) {
  stopAudio();
  if (lang === "ar" && VOICE[m.id]) { try { curAudio = new Audio(VOICE[m.id]); curAudio.play().catch(() => speak(medSpeech(m))); return; } catch (e) {} }
  speak(medSpeech(m));
}
function openMed(mid, autoplay) {
  const m = byId("patient_meds", mid), d = drugOf(m);
  openModal(`<div class="row">${sticker(m, "lg")}<div><h2>${esc(L(d, "brand"))} <bdi dir="ltr">${esc(d.strength)}</bdi></h2><p class="muted">${esc(colorName(m.color))} · ${t("num")} ${esc(m.number)} · ${esc(symName(m.symbol))}</p></div></div>
  <div style="display:grid;place-items:center">${boxSVG(d, m)}</div>
  <dl><dt>${t("instructions")}</dt><dd>${esc(L(m, "instructions"))}</dd><dt>${t("duration")}</dt><dd>${esc(L(m, "duration") || t("ongoing"))}</dd>${L(m, "precautions") ? `<dt>${t("precautions")}</dt><dd>${esc(L(m, "precautions"))}</dd>` : ""}<dt>${t("ingredient")}</dt><dd>${esc(ingName(d.active_ingredient))}</dd></dl>
  <div class="row"><button class="btn big" data-act="speak" data-m="${m.id}"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>${t("listen")}</button>
  <button class="btn ghost sp" data-act="close">${t("close")}</button></div>`);
  if (autoplay) playMed(m);
}
function openShare(mid, sent) {
  const m = byId("patient_meds", mid), d = drugOf(m), p = byId("patients", m.patient_id);
  openModal(`<h2>${t("shareTitle")}</h2><p>${t("sendTo")}: <b>${esc(userName(p.caregiver_id))}</b></p>
  <div class="bubble"><div style="width:180px">${boxSVG(d, m)}</div><div class="voice"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>${t("voiceNote")} ${esc(L(d, "brand"))} · 0:18</div></div>
  <p class="small muted">${t("simNote")}</p>
  <div class="row">${sent ? `<span class="chip ok">✓ ${t("sent")}</span>` : `<button class="btn" data-act="send-share" data-m="${m.id}">${t("sendBtn")}</button>`}<button class="btn ghost sp" data-act="close">${t("close")}</button></div>`);
}

/* ---------- caregiver ---------- */
function vCare() {
  const u = byId("users", "U2"), p = byId("patients", u.patient_ids[0]);
  const tabs = [["home", t("cHome")], ["add", t("cAdd")], ["profile", t("cProfile")], ["log", t("cLog")], ["appts", t("cAppts")], ["send", t("cSend")]];
  const views = { home: cHome, add: cAdd, profile: cProfile, log: cLog, appts: cAppts, send: cSend };
  return `<div class="row"><div><h1>${t("careFor")} ${esc(L(p, "name"))}</h1><p class="muted">${esc(L(u, "name"))} · ${esc(u.relation_ar && lang === "ar" ? u.relation_ar : "")} <span class="chip ok">✓ ${t("consented")}</span></p></div></div>` +
   missedAlertBanner(p) + careApptBanner(p) + tabBar("cTab", tabs) + (views[S.cTab] || cHome)(p);
}
function cHome(p) {
  const ds = dosesToday(p.id), due = ds.filter(x => mins(x.tm) <= mins(nowHM()));
  const ok = due.filter(x => x.log && x.log.status !== "missed").length, pct = due.length ? Math.round(ok * 100 / due.length) : 100;
  const ids = medsOf(p.id).map(m => m.id), from = addDays(today(), -3);
  const missed = db.dose_logs.filter(l => ids.includes(l.patient_med_id) && l.status === "missed" && l.scheduled_at >= from).length + ds.filter(x => doseState(x) === "overdue").length;
  const al = alertsOf(p.id).filter(a => a.status === "new");
  const notes = medsOf(p.id).filter(m => m.status === "rejected" && m.pharmacist_note);
  const act = db.dose_logs.filter(l => ids.includes(l.patient_med_id) && l.taken_at).sort((a, b) => b.taken_at > a.taken_at ? 1 : -1).slice(0, 5);
  return `<div class="tiles"><div class="tile"><span class="muted small">${t("adherence")}</span><div class="v">${pct}%</div><div class="bar"><i style="width:${pct}%"></i></div></div>
  <div class="tile"><span class="muted small">${t("missed3")}</span><div class="v">${missed}</div></div>
  <div class="tile"><span class="muted small">${t("medsCount")}</span><div class="v">${medsOf(p.id).filter(m => m.status === "approved").length}</div></div>
  <div class="tile"><span class="muted small">${t("pendingCount")}</span><div class="v">${medsOf(p.id).filter(m => m.status === "pending_review").length}</div></div></div>
  <div class="grid2" style="margin-top:16px"><section class="card"><h2>${t("alertsFor")}</h2><div class="list" style="margin-top:12px">${al.length ? al.map(a => alertCard(a)).join("") : `<p class="muted">${t("noAlerts")}</p>`}</div>
  ${notes.length ? `<h3 style="margin-top:16px">${t("pharmNotes")}</h3>${notes.map(m => `<p style="margin-top:6px"><b>${esc(L(drugOf(m), "brand"))}:</b> ${esc(m.pharmacist_note)}</p>`).join("")}` : ""}</section>
  <section class="card"><h2>${t("activity")}</h2><div class="list" style="margin-top:12px">${act.map(l => { const m = byId("patient_meds", l.patient_med_id); return `<div class="row">${sticker(m, "sm")}<span>${esc(L(drugOf(m), "brand"))}</span><span class="sp muted small">${dateLabel(l.taken_at)} · ${timeLabel(l.taken_at.slice(11, 16))}</span></div>`; }).join("") || `<p class="muted">${t("noLogs")}</p>`}</div></section></div>`;
}
function cAdd(p) {
  const active = medsOf(p.id).filter(m => m.status !== "rejected").map(m => m.drug_id);
  const samples = db.drug_catalog.filter(d => !active.includes(d.id));
  let h = `<section class="card"><h2>${t("step1")}</h2><p class="muted small" style="margin:8px 0">${t("pickSample")}</p>
  <div class="samples">${samples.map(d => `<button class="sample ${S.scan && S.scan.drugId === d.id && !S.scan.img ? "on" : ""}" data-act="scan" data-d="${d.id}">${boxSVG(d)}<span>${esc(L(d, "brand"))}</span></button>`).join("")}
  <label class="upload"><input type="file" accept="image/*" id="up">${t("upload")}</label></div></section>`;
  if (S.scan) {
    const d = byId("drug_catalog", S.scan.drugId);
    const pic = S.scan.img ? `<img src="${S.scan.img}" alt="">` : boxSVG(d);
    h += `<section class="card" style="margin-top:16px"><h2>${t("step2")}</h2><div class="row" style="align-items:flex-start;margin-top:12px"><div class="scan ${S.scan.phase === "scanning" ? "go" : ""}" style="width:220px">${pic}</div><div style="flex:1 1 260px">`;
    if (S.scan.phase === "scanning") h += `<p><b>${t("scanning")}</b></p>`;
    else {
      const dupe = medsOf(p.id).filter(m => m.status !== "rejected" && drugOf(m).active_ingredient === d.active_ingredient);
      h += `<table><tr><th>${t("brand")}</th><td><b>${esc(L(d, "brand"))}</b></td></tr><tr><th>${t("strength")}</th><td><bdi dir="ltr">${esc(d.strength)}</bdi></td></tr><tr><th>${t("ingredient")}</th><td>${esc(ingName(d.active_ingredient))}</td></tr><tr><th>${t("confidence")}</th><td>96%</td></tr></table>
      ${dupe.length ? `<p class="chip high" style="margin-top:10px;white-space:normal">${t("dupNote")} ${dupe.map(m => esc(L(drugOf(m), "brand"))).join("، ")}</p>` : ""}
      <label class="field" style="margin-top:12px">${t("changeMatch")}<select id="match">${db.drug_catalog.map(x => `<option value="${x.id}" ${x.id === d.id ? "selected" : ""}>${esc(L(x, "brand"))} \u2066${esc(x.strength)}\u2069</option>`).join("")}</select></label>`;
    }
    h += `</div></div></section>`;
    if (S.scan.phase === "done") {
      const def = /مكمل/.test(d.form_ar || "") ? "supplement" : "otc";
      h += `<section class="card" style="margin-top:16px"><h2>${t("step3")}</h2><div class="grid2" style="margin-top:12px"><label class="field">${t("source")}<select id="src">${["otc", "supplement", "prescription"].map(s => `<option value="${s}" ${s === def ? "selected" : ""}>${t(s)}</option>`).join("")}</select></label>
      <label class="field">${t("qty")}<input id="qty" type="number" min="1" value="20"></label></div>
      <label class="check"><input type="checkbox" id="okmatch"> ${t("confirmMatch")}</label><p class="err" id="er-add"></p>
      <button class="btn" data-act="add-med">${t("addBtn")}</button></section>`;
    }
  }
  return h;
}
function cProfile(p) {
  return `<div class="list">${medsOf(p.id).map(m => {
    const d = drugOf(m), dl = daysLeft(m), ps = m.as_needed && m.status === "approved" ? prnState(m) : null;
    const count = S.countFor === m.id ? `<span class="row"><input id="cnt" type="number" min="0" style="width:100px;min-height:44px;border-radius:10px;border:1px solid var(--line);padding:6px 10px;background:var(--bg)" aria-label="${t("countBtn")}"><button class="btn" data-act="count-save" data-m="${m.id}">${t("countSave")}</button></span>` : `<button class="btn ghost" data-act="count-open" data-m="${m.id}">${t("countBtn")}</button>`;
    return `<article class="card"><div class="row">${sticker(m, "md")}<div><h3>${esc(L(d, "brand"))} <bdi dir="ltr">${esc(d.strength)}</bdi></h3><p class="muted small">${esc(ingName(d.active_ingredient))} · ${esc(t(m.source))}</p></div><span class="sp">${statusChip(m.status)}</span></div>
    <div class="facts" style="margin-top:10px"><span>${t("colDose")}: <b>${m.status === "approved" ? `${tabsTxt(m.dose_tabs)}${SEP()}${schedTxt(m)}` : "—"}</b></span><span>${t("remaining")}: <b>${esc(m.qty_remaining_est)}</b></span>${ps && ps.maxDoses ? `<span>${t("prnToday")}: <b>${ps.doses} ${t("prnOf")} ${ps.maxDoses}</b></span>` : ""}${m.last_actual_count != null ? `<span>${t("lastCount")}: <b>${esc(m.last_actual_count)}</b></span>` : ""}${dl !== null && m.status === "approved" ? `<span>${t("endDate")}: <b>${dateLabel(addDays(today(), dl))}</b></span>` : ""}</div>
    ${m.status === "approved" && L(m, "instructions") ? `<p style="margin-top:8px">${esc(L(m, "instructions"))}</p>` : ""}${m.status === "rejected" && m.pharmacist_note ? `<p style="margin-top:8px"><b>${t("pharmNotes")}:</b> ${esc(m.pharmacist_note)}</p>` : ""}
    ${sideTxt(d) ? `<details class="side"><summary>${lang === "ar" ? "الآثار الجانبية المحتملة" : "Possible side effects"}</summary><p>${esc(sideTxt(d))}</p></details>` : ""}
    ${m.status === "approved" ? `<div style="margin-top:10px">${count}</div>` : ""}</article>`;
  }).join("")}</div>`;
}
function cLog(p) {
  const ids = medsOf(p.id).map(m => m.id), rows = [];
  for (let i = 0; i < 4; i++) {
    const d = addDays(today(), -i);
    db.dose_logs.filter(l => ids.includes(l.patient_med_id) && (l.scheduled_at || "").startsWith(d)).forEach(l => rows.push({ d, tm: l.scheduled_at.slice(11, 16), m: byId("patient_meds", l.patient_med_id), st: l.status, by: l.recorded_by }));
    if (i === 0) dosesToday(p.id).filter(x => !x.log && doseState(x) === "overdue").forEach(x => rows.push({ d, tm: x.tm, m: x.m, st: "missed", by: "" }));
  }
  rows.sort((a, b) => a.d === b.d ? (b.tm > a.tm ? 1 : -1) : (b.d > a.d ? 1 : -1));
  const lab = s => s === "taken" ? `<span class="chip ok">${t("taken")}</span>` : s === "late" ? `<span class="chip medium">${t("late")}</span>` : s === "missed" ? `<span class="chip high">${t("missedLbl")}</span>` : `<span class="chip gray">${t("notLogged")}</span>`;
  return `<div class="card scroll"><table class="stack"><thead><tr><th>${t("day")}</th><th>${t("time")}</th><th>${t("med")}</th><th>${t("stat")}</th><th>${t("by")}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${dateLabel(r.d)}</td><td>${timeLabel(r.tm)}</td><td><span class="row">${sticker(r.m, "sm")}${esc(L(drugOf(r.m), "brand"))}</span></td><td>${lab(r.st)}</td><td>${r.by ? byLabel(r.by) : ""}</td></tr>`).join("")}</tbody></table></div>`;
}
function cAppts(p) {
  const ap = db.appointments.filter(a => a.patient_id === p.id).sort((a, b) => a.date > b.date ? 1 : -1);
  const ch = db.plan_changes.filter(c => c.patient_id === p.id).sort((a, b) => b.date > a.date ? 1 : -1);
  const chHtml = ch.map(c => `<div><b>${esc(L(c, "change"))}</b><p class="small muted">${dateLabel(c.date)} · ${esc(userName(c.by))}</p></div>`).join("");
  return `<div class="grid2">
  <section class="card"><h2>${t("appts")}</h2><div class="list" style="margin-top:12px">${ap.map(careApptCard).join("")}</div></section>
  <section class="card"><h2>${t("planChanges")}</h2><div class="list" style="margin-top:12px">${chHtml}</div></section></div>`;
}
function cSend(p) {
  const rv = db.reviews.filter(r => r.patient_id === p.id).sort((a, b) => b.requested_at > a.requested_at ? 1 : -1);
  const pend = rv.find(r => r.status === "pending"), done = rv.find(r => r.status === "done");
  const al = alertsOf(p.id).filter(a => a.status === "new");
  return `<section class="card"><h2>${t("sendSummary")}</h2><div class="facts" style="margin:12px 0"><span>${t("medsCount")}: <b>${medsOf(p.id).filter(m => m.status === "approved").length}</b></span><span>${t("pendingCount")}: <b>${medsOf(p.id).filter(m => m.status === "pending_review").length}</b></span><span>${t("alertsFor")}: <b>${al.length}</b></span></div>
  ${pend ? `<p class="chip medium">${t("reviewPending")}</p>` : `<button class="btn" data-act="send-review">${t("sendRev")}</button>`}
  ${done ? `<p class="small muted" style="margin-top:12px">${t("reviewDone")}: ${dateLabel(done.requested_at)} · ${esc(userName(done.reviewer))}</p>` : ""}</section>`;
}

/* ---------- clinic ---------- */
function alertCard(a, withAck) {
  const meds = (a.med_ids || []).map(id => byId("patient_meds", id)).filter(Boolean);
  return `<div class="alert ${a.status !== "new" ? "done" : ""}"><div class="row">${sevChip(a.severity)}<b>${t("type_" + a.type)}</b><span class="sp small muted">${dateLabel(a.created_at)}</span></div><p>${esc(L(a, "message"))}</p>
  <div class="row">${meds.map(m => `<span class="row" style="gap:6px">${sticker(m, "sm")}<span class="small">${esc(L(drugOf(m), "brand"))}</span></span>`).join("")}
  ${withAck ? (a.status === "new" ? `<button class="btn ghost sp" data-act="ack" data-a="${a.id}">${t("ackBtn")}</button>` : `<span class="chip gray sp">${t("acked")}</span>`) : ""}</div></div>`;
}
function vClinic() {
  const list = db.patients.map(p => { const al = alertsOf(p.id).filter(a => a.status === "new"); return { p, al, h: al.filter(a => a.severity === "high").length, pend: medsOf(p.id).filter(m => m.status === "pending_review").length, rq: db.reviews.some(r => r.patient_id === p.id && r.status === "pending") }; })
    .sort((a, b) => b.h - a.h || b.al.length - a.al.length);
  const p = byId("patients", S.kPatient);
  const cnt = s => list.find(x => x.p.id === p.id).al.filter(a => a.severity === s).length;
  const pend = medsOf(p.id).filter(m => m.status === "pending_review").length;
  const views = { profile: kProfile, alerts: kAlerts, check: kCheck, approve: kApprove };
  return `<div class="row" style="margin-bottom:16px"><div><h1>${t("rPharm")}</h1><p class="muted">${esc(userName("U4"))} · ${t("systemNote")}</p></div></div>
  <div class="clin"><aside class="list" aria-label="${t("patients")}">${list.map(x => `<button class="pt ${x.p.id === p.id ? "on" : ""}" data-act="kpt" data-p="${x.p.id}"><b>${esc(L(x.p, "name"))}</b><span class="small muted">${x.p.age} ${t("years")} · ${esc((L(x.p, "conditions") || []).slice(0, 2).join("، "))}</span>
  <span class="row" style="gap:6px">${["high", "medium", "low"].map(s => { const n = x.al.filter(a => a.severity === s).length; return n ? `<span class="chip ${s}">${n} ${t("sev_" + s)}</span>` : ""; }).join("")}${x.pend ? `<span class="chip">${x.pend} ${t("pendingCount")}</span>` : ""}${x.rq ? `<span class="chip ok">${t("reviewReq")}</span>` : ""}</span></button>`).join("")}</aside>
  <section><div class="card"><h2>${esc(L(p, "name"))}</h2><div class="facts" style="margin-top:8px"><span><b>${p.age}</b> ${t("years")} · ${t(p.gender)}</span><span>${t("egfr")}: <b>eGFR ${p.egfr}</b></span><span>${t("allergies")}: <b>${esc((L(p, "allergies") || []).join("، "))}</b></span><span>${t("caregiver")}: <b>${esc(userName(p.caregiver_id))}</b></span></div><p class="small" style="margin-top:6px">${esc((L(p, "conditions") || []).join(" · "))}</p></div>
  ${tabBar("kTab", [["profile", t("profile")], ["alerts", `${t("alertsT")} (${cnt("high") + cnt("medium") + cnt("low")})`], ["check", t("checklist")], ["approve", `${t("approve")} (${pend})`]])}
  ${(views[S.kTab] || kProfile)(p)}</section></div>`;
}
function kProfile(p) {
  const ms = medsOf(p.id).filter(m => m.status !== "rejected");
  const ingCount = {}; ms.forEach(m => { const i = drugOf(m).active_ingredient; ingCount[i] = (ingCount[i] || 0) + 1; });
  return `<div class="card scroll"><table class="stack"><thead><tr><th>${t("colSticker")}</th><th>${t("colBrand")}</th><th>${t("colIng")}</th><th>${t("colStrength")}</th><th>${t("colDose")}</th><th>${t("colSource")}</th><th>${t("colBy")}</th><th>${t("colStatus")}</th></tr></thead><tbody>
  ${ms.map(m => { const d = drugOf(m), dup = ingCount[d.active_ingredient] > 1; return `<tr><td>${sticker(m, "sm")}</td><td><b>${esc(L(d, "brand"))}</b></td><td>${esc(ingName(d.active_ingredient))} ${dup ? `<span class="chip high">${t("dup")}</span>` : ""}</td><td><bdi dir="ltr">${esc(d.strength)}</bdi></td><td>${m.status === "approved" ? `${tabsTxt(m.dose_tabs)}${SEP()}${schedTxt(m)}` : "—"}</td><td>${t(m.source)}</td><td>${esc(userName(m.added_by))}</td><td>${statusChip(m.status)}</td></tr>`; }).join("")}</tbody></table></div>`;
}
function kAlerts(p) { const al = alertsOf(p.id); return `<div class="list">${al.length ? al.map(a => alertCard(a, true)).join("") : `<p class="muted">${t("noAlerts")}</p>`}</div>`; }
function kCheck(p) {
  const last = db.reviews.filter(r => r.patient_id === p.id && r.status === "done").sort((a, b) => b.requested_at > a.requested_at ? 1 : -1)[0];
  const ck = (last && last.checklist) || {};
  const eld = medsOf(p.id).filter(m => m.status !== "rejected" && drugOf(m).elderly_note_ar).map(m => L(drugOf(m), "brand"));
  const items = [["dose", t("ck_dose"), ""], ["duration", t("ck_duration"), ""], ["kidney_liver", t("ck_kidney"), `eGFR ${p.egfr}`], ["elderly_fit", t("ck_elderly"), `${p.age} ${t("years")}${eld.length ? " · " + eld.join("، ") : ""}`]];
  return `<section class="card">${items.map(([k, l, c]) => `<label class="check"><input type="checkbox" id="ck-${k}" ${ck[k] ? "checked" : ""}><span>${l}${c ? `<br><span class="small muted">${esc(c)}</span>` : ""}</span></label>`).join("")}
  <label class="field" style="margin-top:8px">${t("notes")}<textarea id="ck-notes" rows="3">${esc(last && last.notes_ar || "")}</textarea></label><button class="btn" style="margin-top:12px" data-act="save-check">${t("saveCheck")}</button></section>`;
}
function kApprove(p) {
  const pend = medsOf(p.id).filter(m => m.status === "pending_review");
  if (!pend.length) return `<p class="muted card">${t("noPending")}</p>`;
  const used = medsOf(p.id).filter(m => m.status === "approved");
  const freeC = PALETTE.find(c => !used.some(m => (m.color || "").toLowerCase() === c[0].toLowerCase())) || PALETTE[0];
  const freeS = Object.keys(SYMS).find(s => !used.some(m => m.symbol === s)) || "circle";
  const nextN = Math.max(0, ...used.map(m => m.number || 0)) + 1;
  const TIMES = ["07:00", "08:00", "13:00", "20:00", "21:00"];
  return `<div class="list">${pend.map(m => {
    const d = drugOf(m), rel = alertsOf(p.id).filter(a => (a.med_ids || []).includes(m.id));
    return `<article class="card"><div class="row" style="align-items:flex-start"><div style="width:170px">${boxSVG(d)}</div><div style="flex:1 1 240px"><h3>${esc(L(d, "brand"))} <bdi dir="ltr">${esc(d.strength)}</bdi></h3><p class="muted">${esc(ingName(d.active_ingredient))} · ${t(m.source)} · ${esc(userName(m.added_by))}</p>
    ${rel.length ? `<p style="margin-top:8px"><b>${t("related")}:</b></p><div class="list" style="margin-top:6px">${rel.map(a => `<div class="row">${sevChip(a.severity)}<span class="small">${esc(L(a, "message"))}</span></div>`).join("")}</div>` : ""}</div></div>
    <div class="grid2" style="margin-top:14px"><fieldset class="field" style="border:0;padding:0;margin:0"><legend>${t("times")}</legend><div class="row">${TIMES.map(x => `<label class="check" style="padding:4px 0"><input type="checkbox" id="tm-${m.id}-${x.replace(":", "")}"> ${timeLabel(x)}</label>`).join("")}<label class="check" style="padding:4px 0"><input type="checkbox" id="tm-${m.id}-prn"> ${t("asNeeded")}</label></div></fieldset>
    <fieldset class="field" id="prn-lim-${m.id}" hidden style="border:0;padding:0;margin:0;grid-column:1/-1"><legend>${t("prnLimitTitle")}</legend><div class="row" style="margin-top:6px"><label class="field">${t("maxDaily")}<input id="mx-${m.id}" type="number" min="1" step="1" value="${m.max_daily_doses || 6}" style="width:110px"></label>
    <label class="field">${t("minInterval")}<input id="mi-${m.id}" type="number" min="0" step="0.5" value="${m.min_interval_minutes != null ? m.min_interval_minutes / 60 : 4}" style="width:110px"></label>
    <label class="field">${t("enforcement")}<select id="me-${m.id}"><option value="block" ${(m.enforcement || "block") === "block" ? "selected" : ""}>${t("enfBlock")}</option><option value="warn" ${m.enforcement === "warn" ? "selected" : ""}>${t("enfWarn")}</option></select></label></div></fieldset>
    <div class="row"><label class="field">${t("color")}<select id="co-${m.id}">${PALETTE.map(c => `<option value="${c[0]}" ${c === freeC ? "selected" : ""}>${lang === "ar" ? c[1] : c[2]}</option>`).join("")}</select></label>
    <label class="field">${t("number")}<input id="nu-${m.id}" type="number" min="1" value="${nextN}" style="width:90px"></label>
    <label class="field">${t("symbol")}<select id="sy-${m.id}">${Object.keys(SYMS).map(s => `<option value="${s}" ${s === freeS ? "selected" : ""}>${esc(SYMS[s][lang === "ar" ? 0 : 1])}</option>`).join("")}</select></label></div>
    <label class="field">${t("insAr")}<textarea id="ia-${m.id}" rows="2"></textarea></label><label class="field">${t("insEn")}<textarea id="ie-${m.id}" rows="2" dir="ltr"></textarea></label>
    <label class="field">${t("durAr")}<input id="du-${m.id}"></label><label class="field">${t("precAr")}<input id="pr-${m.id}"></label>
    <label class="field">${t("rejectNote")}<textarea id="no-${m.id}" rows="2"></textarea></label></div>
    <p class="err" id="er-${m.id}" style="margin-top:8px"></p>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="approve" data-m="${m.id}">${t("approveBtn")}</button><button class="btn ghost" data-act="reject" data-m="${m.id}">${t("rejectBtn")}</button></div></article>`;
  }).join("")}</div>`;
}
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
const chk = id => { const el = document.getElementById(id); return !!(el && el.checked); };
function showErr(k, msg) { const el = document.getElementById("er-" + k); if (el) { el.textContent = msg; el.scrollIntoView({ block: "center" }); } }
// Alerts are safety records and must never be closed silently on the
// pharmacist's behalf. Resolving them is only legitimate when the med is
// APPROVED: the pharmacist sees all related alerts inline in the review card,
// so approval is an informed decision — recorded explicitly for audit.
// On rejection the alerts stay "new": an early_depletion alert outlives a
// rejected renewal, and remaining alerts are still explicitly acknowledged
// through the alert "ack" action. The decision guard keeps this safe even if
// a future call site passes the wrong decision.
function resolveRelated(m, decision) {
  if (decision !== "approved") return;
  db.alerts.forEach(a => {
    if (a.status === "new" && (a.med_ids || []).includes(m.id)) {
      a.status = "reviewed";
      a.reviewed_by = "U4";
      a.reviewed_at = nowISO();
      a.review_reason = "med_approved";
      a.review_med_id = m.id;
    }
  });
}
function approve(mid) {
  const m = byId("patient_meds", mid), d = drugOf(m);
  const times = ["07:00", "08:00", "13:00", "20:00", "21:00"].filter(x => chk(`tm-${mid}-${x.replace(":", "")}`)), prn = chk(`tm-${mid}-prn`);
  const ia = val("ia-" + mid);
  if (!times.length && !prn) return showErr(mid, t("chooseTime"));
  if (!ia) return showErr(mid, t("insAr"));
  const dt = m.dose_tabs || 1;
  let prnCfg = { max_daily_doses: null, max_daily_tabs: null, min_interval_minutes: null, enforcement: null };
  if (!times.length) {
    const maxd = Math.floor(Number(val(`mx-${mid}`)) || 0), ivh = Number(val(`mi-${mid}`)) || 0, enf = val(`me-${mid}`) || "block";
    if (maxd < 1) return showErr(mid, t("needLimit"));
    prnCfg = { max_daily_doses: maxd, max_daily_tabs: maxd * dt, min_interval_minutes: Math.max(0, Math.round(ivh * 60)), enforcement: enf === "warn" ? "warn" : "block" };
  }
  Object.assign(m, { status: "approved", times, as_needed: !times.length, dose_tabs: dt, color: val("co-" + mid), number: Number(val("nu-" + mid)) || 1, symbol: val("sy-" + mid), ...prnCfg,
    instructions_ar: ia, instructions_en: val("ie-" + mid) || ia, duration_ar: val("du-" + mid) || "", duration_en: val("du-" + mid) || "", precautions_ar: val("pr-" + mid), precautions_en: val("pr-" + mid), approved_by: "U4" });
  resolveRelated(m, "approved"); delete S.err[mid];
  db.plan_changes.push({ id: uid("PC"), patient_id: m.patient_id, patient_med_id: m.id, date: today(), by: "U4", change_ar: `اعتماد ${d.brand_ar}`, change_en: `${d.brand_en} approved` });
  save(); toast(t("approvedMsg")); render();
}
function reject(mid) {
  const m = byId("patient_meds", mid), d = drugOf(m), note = val("no-" + mid);
  if (!note) return showErr(mid, t("needNote"));
  Object.assign(m, { status: "rejected", pharmacist_note: note }); resolveRelated(m, "rejected"); delete S.err[mid];
  db.plan_changes.push({ id: uid("PC"), patient_id: m.patient_id, patient_med_id: m.id, date: today(), by: "U4", change_ar: `لم يُعتمد ${d.brand_ar}: ${note}`, change_en: `${d.brand_en} not approved: ${note}` });
  save(); toast(t("rejectedMsg")); render();
}

/* ---------- render + events ---------- */

/* ---------- voice assistant: persistent host (feature 9) ----------
   The <elevenlabs-convai> element lives inside #assist-view, outside #app.
   render() rebuilds #app on every interaction, which would destroy the element
   and drop an ongoing conversation; the persistent host guarantees the widget
   (and its session state) is never recreated by a re-render, a language
   toggle, or a BroadcastChannel update. The element is never moved between
   parents either: moving fires disconnectedCallback, which we cannot
   guarantee is side-effect free inside the vendor bundle.
   The ONE intentional removal happens on leaving the assistant screen
   (endAssistSession below): the current public bundle (v0.30.0, verified in
   source) exposes no endSession() on the element — the Preact wrapper only
   ends the conversation in its own unmount cleanup — so removing the element
   IS the vendor-supported way to hang up. */
let elLoaded = false, agentFailed = false;

// Mic icon shared by the launcher card and the assistant screen.
const micSVG = s => `<svg width="${s}" height="${s}" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="var(--soft)"/><circle cx="60" cy="60" r="40" fill="#0E6B63"/><rect x="51" y="34" width="18" height="32" rx="9" fill="#fff"/><path d="M44 58a16 16 0 0 0 32 0M60 74v10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

// Load the widget bundle once, only when the assistant screen is first opened.
function ensureAssistScript() {
  if (elLoaded || !AGENT_ID) return;
  // Guard against a retry appending a second bundle: a re-executed bundle would
  // re-run customElements.define and throw on redefinition.
  if (document.querySelector('script[src*="convai-widget-embed"]')) { elLoaded = true; return; }
  const s = document.createElement("script");
  s.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
  s.async = true;
  s.onerror = () => { agentFailed = true; if (route() === "patient" && S.pTab === "assistant") render(); };
  document.body.appendChild(s);
  elLoaded = true;
}

// Update the translatable texts around the widget without ever touching the widget itself.
// The back button lives here too (feature 9 phase 3): leaving ends the call
// automatically through render()'s wasAssist logic.
function refreshAssistChrome() {
  const top = document.getElementById("assist-chrome-top"), bottom = document.getElementById("assist-chrome-bottom");
  if (top) top.innerHTML = `<button class="btn ghost assist-back" data-act="assist-back">${t("backToday")}</button>${micSVG(120)}<h2>${t("askMe")}</h2><p class="muted">${t("assistHint")}</p>`;
  if (bottom) bottom.innerHTML = `
  <div class="assist-actions">
    <button class="btn" data-act="book-appt">📅 ${t("bookApptBtn")}</button>
    <button class="btn ghost" data-act="call-pharm">💊 ${t("callPharmBtn")}</button>
  </div>
  <ul class="ex">${t("ex").map(q => `<li>${esc(q)}</li>`).join("")}</ul><p class="small muted">${t("micNote")}</p>`;
}

// Mount the singleton widget into the slot (create it on first use) or show a fallback note.
function mountAssist() {
  const slot = document.getElementById("assist-slot"); if (!slot) return;
  if (!AGENT_ID) { slot.innerHTML = `<p class="note">${t("noAgent")}</p>`; return; }
  if (agentFailed) { slot.innerHTML = `<p class="warn">${t("assistNetErr")}</p><div class="row" style="justify-content:center"><button class="btn" data-act="assist-retry">${t("retry")}</button></div>`; return; }
  if (!slot.querySelector("elevenlabs-convai")) {
    const w = document.createElement("elevenlabs-convai");
    w.setAttribute("agent-id", AGENT_ID);
    syncAssistContext(w); // patient context + language are set before first connect
    slot.appendChild(w);
  }
}

// Patient context for the agent (feature 9 phase 2): the widget's
// dynamic-variables attribute feeds {{variables}} in the agent's system
// prompt, and the language attribute aligns the conversation language with
// the UI language. Values follow the current UI language; names are also
// provided explicitly in both languages so any prompt variant can use them.
function assistVars() {
  const p = byId("patients", S.patientId);
  if (!p) return {}; // unknown patient: emit empty context instead of crashing render
  const meds = medsOf(p.id).filter(m => m.status === "approved").map(m => {
    const d = drugOf(m);
    if (!d) return null; // dangling drug ref: skip the med instead of crashing render
    const tm = (m.times || []).map(x => timeLabel(x)).join(", ");
    const prn = m.as_needed ? (lang === "ar" ? t("asNeeded") + " فقط" : t("asNeeded") + " only") : "";
    const base = lang === "ar" ? `${d.brand_ar} ${d.strength}` : `${d.brand_en} ${d.strength}`;
    return [base, tm, prn].filter(Boolean).join(" · ");
  }).filter(Boolean);
  return {
    lang,
    patient_name: L(p, "name"),
    patient_name_ar: p.name_ar, patient_name_en: p.name_en,
    patient_age: p.age,
    meds_summary: meds.join(SEP()),
  };
}
// Push the current context onto the widget. Only attributes change — the
// element itself is never replaced or moved (feature 9 invariant).
function syncAssistContext(w) {
  const el = w || document.querySelector("#assist-view elevenlabs-convai");
  if (!el) return;
  el.setAttribute("dynamic-variables", JSON.stringify(assistVars()));
  // No fixed language: the agent detects Arabic or English from what the patient says.
  el.removeAttribute("language");
}

// Hang up when the user leaves the assistant screen: mic indicator off, minutes
// saved. The public bundle exposes no endSession() on the element (verified in
// the v0.30.0 source: endSession belongs to the internal conversation class,
// and the Preact wrapper ends the session in its unmount cleanup) — so the
// vendor-supported way to hang up is to remove the element, which fires the
// wrapper's disconnectedCallback cleanup. mountAssist() creates a fresh
// element on the next entry. This removal only ever runs when the assistant
// screen is being left — re-renders while it is open never touch the element.
function endAssistSession() {
  const slot = document.getElementById("assist-slot");
  const w = slot && slot.querySelector("elevenlabs-convai");
  if (w) { try { w.remove(); } catch (e) {} }
}

function render() {
  // Login gate + role isolation (route guard): with no session every hash
  // shows the login screen; with a session only the signed-in role's home
  // route is allowed and any other hash bounces straight back to it. The
  // redirect fires hashchange, which re-enters render() with the right route.
  const sess = appSession();
  // An unknown/corrupt role falls back to the login screen instead of a stuck tab.
  const dest = (sess && ROLE_HOME[sess.role]) || "home";
  const r0 = route();
  if (r0 !== dest) { location.hash = dest; return; }
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  // Feature 8: reconcile missed-dose alerts before building the DOM, so the
  // caregiver banner always reflects the latest dose events. save() only fires
  // when sync actually changed something (idempotent, no cross-tab loop).
  const missedChanged = syncMissedAlerts();
  const consentChanged = syncConsents();
  const noticeChanged = syncDoseNotices();
  const r = r0; renderTop(r);
  const app = document.getElementById("app"); app.className = "view-" + r;
  const p = r === "patient" ? byId("patients", S.patientId) : null;
  // Assistant screen is active only inside the patient view, after caregiver consent.
  const onAssist = !!p && !!p.caregiver_consent && S.pTab === "assistant";
  const wasAssist = !document.getElementById("assist-view").hidden;
  app.innerHTML = r === "patient" ? vPatient() : r === "caregiver" ? vCare() : r === "clinic" ? vClinic() : r === "doctor" ? vDoctor() : vLogin();
  if (missedChanged || consentChanged || noticeChanged) save();
  app.classList.toggle("view-assist", onAssist);
  const av = document.getElementById("assist-view");
  if (onAssist) {
    if (!wasAssist) stopAudio(); // entering: silence any playing med audio / TTS so it cannot clash with the agent
    ensureAssistScript(); refreshAssistChrome(); mountAssist(); syncAssistContext();
    av.hidden = false;
  } else {
    if (wasAssist) endAssistSession();
    av.hidden = true;
  }
  const up = document.getElementById("up");
  if (up) up.addEventListener("change", () => { const f = up.files && up.files[0]; if (!f) return; startScan("D06", URL.createObjectURL(f)); });
}
function startScan(drugId, img) { S.scan = { drugId, img: img || null, phase: "scanning" }; S.err = {}; render(); setTimeout(() => { if (S.scan) { S.scan.phase = "done"; render(); } }, 1500); }
function onRemote() {
  const before = { logs: db.dose_logs.length, alerts: db.alerts.length }; db = load();
  const r = route();
  if (db.dose_logs.length > before.logs && r === "caregiver") { const l = db.dose_logs[db.dose_logs.length - 1], m = byId("patient_meds", l.patient_med_id); if (m) toast(`${L(byId("patients", m.patient_id), "name")} ${t("justTook")} ${L(drugOf(m), "brand")}`); }
  if (db.alerts.length > before.alerts && r === "clinic") toast(t("newAlerts"));
  render();
}
try { bc = new BroadcastChannel("medguard"); bc.onmessage = onRemote; } catch (e) {}

/* ---------- device-clock ticker (dose-time engine) ----------
   A single 1s interval drives everything time-driven WITHOUT re-rendering:
   - every [data-cd] countdown label ticks down to its scheduled dose;
   - when a countdown reaches zero or an open dose button passes the grace
     window, exactly ONE render() rebuilds the view with the new state;
   - reminder notices are synced every tick, so they fire on time even if
     the user never touches the page.
   All checks read Date.now() directly, so hidden-tab timer throttling can
   only delay a tick — never skew a result. */
let rendering = false;
function tickTimers() {
  if (rendering) return;
  let flip = false;
  document.querySelectorAll("[data-cd]").forEach(el => {
    const remain = dateOf(el.dataset.cd).getTime() - Date.now();
    if (remain <= 0) flip = true; else el.textContent = "⏳ " + fmtHMS(remain);
  });
  // Open dose buttons carry their scheduled time in data-s (PRN buttons have
  // data-s="" and are skipped): past the grace window they must close.
  document.querySelectorAll('[data-act="take"]').forEach(el => {
    if (el.dataset.s && mins(nowHM()) - mins(el.dataset.s.slice(11, 16)) > MISSED_GRACE_MIN) flip = true;
  });
  const noticeChanged = syncDoseNotices();
  if (noticeChanged) save();
  if (flip || noticeChanged) { rendering = true; try { render(); } finally { rendering = false; } }
}
setInterval(tickTimers, 1000);
window.addEventListener("storage", e => { if (e.key === KEY && !bc) onRemote(); });
window.addEventListener("hashchange", () => { window.scrollTo(0, 0); render(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeModal(); if (e.key === "Enter" && (e.target.id === "lg-name" || e.target.id === "lg-id")) { const b = document.querySelector('[data-act="login-go"]'); b && b.click(); } });
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("change", e => {
  if (e.target.id === "psel") { S.patientId = e.target.value; render(); }
  if (e.target.id === "match" && S.scan) { S.scan.drugId = e.target.value; render(); }
  // Show the PRN daily-limit fieldset only while "as needed" is checked (feature 7);
  // approve() enforces the same rule server-side of the form, this is just UI clarity.
  if (e.target.type === "checkbox" && e.target.id && e.target.id.startsWith("tm-")) {
    const mid = e.target.id.slice(3, e.target.id.lastIndexOf("-"));
    const fs = document.getElementById("prn-lim-" + mid);
    if (fs) fs.hidden = !document.getElementById("tm-" + mid + "-prn").checked;
  }
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, mid = b.dataset.m;
  if (a === "tab") { S[b.dataset.k] = b.dataset.v; if (b.dataset.k === "cTab") S.scan = null; render(); }
  else if (a === "lang") { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("mg_lang", lang); } catch (x) {} render(); }
  else if (a === "reset") openModal(`<h2>${t("reset")}</h2><p>${t("resetQ")}</p><div class="row"><button class="btn danger" data-act="reset-yes">${t("resetYes")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
  else if (a === "reset-yes") { db = freshSeed(); S.scan = null; S.err = {}; save(); closeModal(); toast(t("resetDone")); render(); }
  else if (a === "close") closeModal();
  else if (a === "go-assist") { S.pTab = "assistant"; render(); }
  // Feature 9 phase 3: leave the assistant screen; render() ends the session
  // automatically because the persistent host becomes hidden.
  else if (a === "assist-back") { S.pTab = "today"; render(); }
  else if (a === "assist-retry") { agentFailed = false; elLoaded = false; render(); }
  // Voice-agent quick actions (Rawan's feature), living in the persistent chrome.
  else if (a === "book-appt") window.bookApptByVoice();
  else if (a === "call-pharm") window.callPharmacistToPrepare();
  else if (a === "take") {
    const m = byId("patient_meds", mid);
    if (m && m.as_needed && m.status === "approved" && (m.max_daily_doses || m.min_interval_minutes)) {
      const ps = prnState(m), over = ps.atLimit, wait = ps.intervalLeft > 0;
      if (over || wait) {
        if ((m.enforcement || "block") === "warn") {
          S.prnForce = { mid, sch: b.dataset.s || null };
          openModal(`<h2>${t("blockWarnT")}</h2><p>${t("blockWarnQ")}</p><div class="row"><button class="btn danger" data-act="take-force">${t("forceTake")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
          return;
        }
        (db.dose_blocks = db.dose_blocks || []).push({ id: uid("B"), patient_med_id: mid, at: nowISO(), reason: over ? "daily_limit" : "min_interval", count: ps.doses, max: ps.maxDoses });
        save(); toast(over ? t("limitReached") : `${t("nextIn")} ${fmtDur(ps.intervalLeft)}`); render();
        return;
      }
    }
    logDose(mid, b.dataset.s || null);
  }
  else if (a === "take-force") { const f = S.prnForce; S.prnForce = null; closeModal(); if (f) { (db.dose_blocks = db.dose_blocks || []).push({ id: uid("B"), patient_med_id: f.mid, at: nowISO(), reason: "override_warned" }); logDose(f.mid, f.sch, true); } }
  // Feature 8: caregiver actions on a missed-dose alert. Recording the dose
  // goes through logDose (status "late" past 60 min) and the alert resolves
  // itself on the next render's sync (reason "dose_taken"). The guard blocks
  // duplicate recordings from a stale second tab or a fast double-click:
  // only an open alert with no existing dose event for that occurrence acts.
  else if (a === "missed-take") { const al = byId("missed_alerts", b.dataset.a); if (al && (al.status === "new" || al.status === "reminded") && !db.dose_logs.some(l => l.patient_med_id === al.patient_med_id && l.scheduled_at === al.scheduled_at && (l.status === "taken" || l.status === "late"))) logDose(al.patient_med_id, al.scheduled_at, false, "caregiver"); }
  else if (a === "missed-remind") { const al = byId("missed_alerts", b.dataset.a); if (al && al.status === "new") { al.status = "reminded"; al.notified_at = nowISO(); save(); toast(t("apptReminded")); render(); } }
  else if (a === "openMed") openMed(mid, true);
  else if (a === "speak") playMed(byId("patient_meds", mid));
  else if (a === "share") openShare(mid, false);
  else if (a === "send-share") { db.whatsapp_shares.push({ id: uid("W"), patient_med_id: mid, to: byId("patients", byId("patient_meds", mid).patient_id).caregiver_id, at: nowISO() }); save(); openShare(mid, true); }
  else if (a === "consent") { const p = byId("patients", S.patientId); p.caregiver_consent = true; p.consent_date = today(); save(); render(); }
  else if (a === "scan") startScan(b.dataset.d);
  else if (a === "add-med") {
    if (!chk("okmatch")) return showErr("add", t("confirmMatch"));
    const pid = byId("users", "U2").patient_ids[0], q = Number(val("qty")) || 20;
    const m = { id: uid("M"), patient_id: pid, drug_id: S.scan.drugId, dose_tabs: 1, times: [], as_needed: true, color: null, number: null, symbol: null, status: "pending_review", source: val("src") || "otc", qty_start: q, start_date: today(), qty_remaining_est: q, last_actual_count: null, instructions_ar: null, instructions_en: null, added_by: "U2", approved_by: null };
    db.patient_meds.push(m); const n = detect(m); S.scan = null; S.err = {}; S.cTab = "profile"; save(); toast(n ? t("addedAlerts") : t("added")); render();
  }
  else if (a === "count-open") { S.countFor = mid; render(); const c = document.getElementById("cnt"); c && c.focus(); }
  else if (a === "count-save") { const v = Number(val("cnt")); if (val("cnt") !== "" && v >= 0) recordCount(mid, v); }
  else if (a === "send-review") { const pid = byId("users", "U2").patient_ids[0]; db.reviews.push({ id: uid("R"), patient_id: pid, requested_by: "U2", requested_at: nowISO(), reviewer: "U4", status: "pending" }); save(); toast(t("reviewSent")); render(); }
  else if (a === "kpt") { S.kPatient = b.dataset.p; render(); }
  else if (a === "ack") { const al = byId("alerts", b.dataset.a); if (al && al.status === "new") { al.status = "reviewed"; al.reviewed_by = "U4"; al.reviewed_at = nowISO(); al.review_reason = "manual_ack"; save(); render(); } }
  else if (a === "save-check") {
    const p = byId("patients", S.kPatient), ck = { dose: chk("ck-dose"), duration: chk("ck-duration"), kidney_liver: chk("ck-kidney_liver"), elderly_fit: chk("ck-elderly_fit") };
    const pend = db.reviews.find(r => r.patient_id === p.id && r.status === "pending");
    if (pend) Object.assign(pend, { status: "done", checklist: ck, notes_ar: val("ck-notes") });
    else db.reviews.push({ id: uid("R"), patient_id: p.id, requested_by: "U4", requested_at: nowISO(), reviewer: "U4", status: "done", checklist: ck, notes_ar: val("ck-notes") });
    save(); toast(t("checkSaved")); render();
  }
  else if (a === "prev-rem") openRem(Number(b.dataset.ap));
else if (a === "appt-went") { db.appointments[Number(b.dataset.ap)].attended = true; save(); render(); }
else if (a === "appt-missed") { db.appointments[Number(b.dataset.ap)].attended = false; save(); render(); }
else if (a === "appt-remind") { save(); toast(t("apptReminded")); }

  else if (a === "approve") approve(mid);
  else if (a === "reject") reject(mid);
  /* ---------- login gate (roles) + doctor portal + patient consent ---------- */
  else if (a === "login-pick") { S.loginRole = b.dataset.role; render(); const el = document.getElementById("lg-name"); el && el.focus(); }
  else if (a === "login-cancel") { S.loginRole = null; render(); }
  else if (a === "login-go") doLogin(b.dataset.role, val("lg-name"), val("lg-id"));
  else if (a === "logout") logout();
  // Doctor opens a consented record: the view itself is an audited event.
  else if (a === "doc-view") { const c = consentFor(b.dataset.p); if (c) { (c.audit = c.audit || []).push({ action: "viewed", at: nowISO(), by: "doctor", method: "nafath_simulated" }); save(); S.docView = b.dataset.p; } render(); }
  else if (a === "doc-back") { S.docView = null; render(); }
  else if (a === "doc-request") requestAccess(b.dataset.p);
  else if (a === "pt-grant") grantConsent(S.patientId, Number(val("cd-dur")) || 30);
  else if (a === "pt-revoke") openModal(`<h2>${t("revokeBtn")}</h2><p>${t("revokeQ")}</p><div class="row"><button class="btn danger" data-act="pt-revoke-yes">${t("revokeBtn")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
  else if (a === "pt-revoke-yes") { closeModal(); revokeConsent(S.patientId); }
  else if (a === "pt-decline") { if ((db.access_requests || []).some(r => r.patient_id === S.patientId && r.status === "pending")) { closeAccessRequests(S.patientId, "declined", "patient"); save(); toast(t("declinedMsg")); render(); } }
});
try { speechSynthesis.getVoices(); } catch (e) {}
render();
}


