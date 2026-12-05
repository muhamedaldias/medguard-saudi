// ===== إعدادات وبيانات MedGuard Saudi =====

// معرّف الوكيل الصوتي من ElevenLabs (تبويب Widget)
const AGENT_ID = "agent_0201m8y7sp5yfxr92szpxghtcc8r";

// مهم: إذا عدّلتم أي شي في البيانات تحت، كبّروا هذا الرقم (2 ثم 3 ...)
// عشان المتصفح يترك البيانات القديمة المحفوظة عنده ويحمّل الجديدة
window.MEDGUARD_DATA_VERSION = "3";

// مقاطع صوت فهد لشرح الأدوية (الملفات في مجلد audio)
window.MEDGUARD_VOICE = { M1: "audio/m1.mp3", M2: "audio/m2.mp3", M3: "audio/m3.mp3", M4: "audio/m4.mp3", M5: "audio/m5.mp3" };

// البيانات الافتراضية: المستخدمون، المرضى، قاعدة الأدوية، قواعد التعارض، أدوية المرضى، الجرعات، التنبيهات، المواعيد
// التواريخ تتحرك تلقائيًا بحيث يصير 2026-12-03 هو "اليوم"
window.MEDGUARD_SEED = {
  "users": [
    {
      "id": "U1",
      "name_ar": "عبدالله الغامدي",
      "name_en": "Abdullah Alghamdi",
      "role": "patient",
      "patient_id": "PT1"
    },
    {
      "id": "U2",
      "name_ar": "نورة الغامدي",
      "name_en": "Noura Alghamdi",
      "role": "caregiver",
      "relation_ar": "ابنته",
      "patient_ids": [
        "PT1"
      ]
    },
    {
      "id": "U3",
      "name_ar": "محمد العتيبي",
      "name_en": "Mohammed Alotaibi",
      "role": "caregiver",
      "relation_ar": "ابنها",
      "patient_ids": [
        "PT2"
      ]
    },
    {
      "id": "U4",
      "name_ar": "د. ريم الشهري",
      "name_en": "Dr. Reem Alshehri",
      "role": "pharmacist"
    },
    {
      "id": "U5",
      "name_ar": "د. خالد العمري",
      "name_en": "Dr. Khalid Alomari",
      "role": "doctor",
      "national_id": "1023456789",
      "license_no": "SCFHS-1973-4412"
    },
    {
      "id": "U6",
      "name_ar": "هند القحطاني",
      "name_en": "Hind Alqahtani",
      "role": "caregiver",
      "relation_ar": "ابنته",
      "patient_ids": [
        "PT3"
      ]
    }
  ],
  "patients": [
    {
      "id": "PT1",
      "name_ar": "عبدالله الغامدي",
      "name_en": "Abdullah Alghamdi",
      "age": 72,
      "gender": "male",
      "weight_kg": 78,
      "conditions_ar": [
        "سكري النوع الثاني",
        "ارتفاع ضغط الدم",
        "ارتفاع الكوليسترول"
      ],
      "conditions_en": [
        "Type 2 diabetes",
        "Hypertension",
        "High cholesterol"
      ],
      "egfr": 52,
      "liver_ok": true,
      "allergies_ar": [
        "لا يوجد"
      ],
      "caregiver_id": "U2",
      "pharmacist_id": "U4",
      "doctor_id": "U5",
      "preferred_lang": "ar",
      "caregiver_consent": true,
      "consent_date": "2026-11-20",
      "national_id": "1098765432",
      "national_id_verified": true
    },
    {
      "id": "PT2",
      "name_ar": "فاطمة العتيبي",
      "name_en": "Fatimah Alotaibi",
      "age": 68,
      "gender": "female",
      "weight_kg": 64,
      "conditions_ar": [
        "قصور الغدة الدرقية",
        "هشاشة العظام"
      ],
      "conditions_en": [
        "Hypothyroidism",
        "Osteoporosis"
      ],
      "egfr": 85,
      "liver_ok": true,
      "allergies_ar": [
        "البنسلين"
      ],
      "caregiver_id": "U3",
      "pharmacist_id": "U4",
      "doctor_id": "U5",
      "preferred_lang": "ar",
      "caregiver_consent": true,
      "consent_date": "2026-11-20",
      "national_id": "2055551234",
      "national_id_verified": false
    },
    {
      "id": "PT3",
      "name_ar": "سعد القحطاني",
      "name_en": "Saad Alqahtani",
      "age": 80,
      "gender": "male",
      "weight_kg": 70,
      "conditions_ar": [
        "ارتفاع ضغط الدم"
      ],
      "conditions_en": [
        "Hypertension"
      ],
      "egfr": 60,
      "liver_ok": true,
      "allergies_ar": [
        "لا يوجد"
      ],
      "caregiver_id": "U6",
      "pharmacist_id": "U4",
      "doctor_id": "U5",
      "preferred_lang": "en",
      "caregiver_consent": true,
      "consent_date": "2026-11-20",
      "national_id": "2123456789",
      "national_id_verified": true
    }
  ],
  "drug_catalog": [
    {
      "id": "D01",
      "brand_ar": "جلوكوفاج",
      "brand_en": "Glucophage",
      "active_ingredient": "metformin",
      "strength": "500 mg",
      "form_ar": "قرص",
      "image": "img/glucophage.png",
      "elderly_note_ar": "تُراجع الجرعة حسب وظائف الكلى"
    },
    {
      "id": "D02",
      "brand_ar": "كونكور",
      "brand_en": "Concor",
      "active_ingredient": "bisoprolol",
      "strength": "5 mg",
      "form_ar": "قرص",
      "image": "img/concor.png",
      "elderly_note_ar": null
    },
    {
      "id": "D03",
      "brand_ar": "ليبيتور",
      "brand_en": "Lipitor",
      "active_ingredient": "atorvastatin",
      "strength": "20 mg",
      "form_ar": "قرص",
      "image": "img/lipitor.png",
      "elderly_note_ar": null
    },
    {
      "id": "D04",
      "brand_ar": "أسبوسيد",
      "brand_en": "Aspocid",
      "active_ingredient": "aspirin",
      "strength": "81 mg",
      "form_ar": "قرص",
      "image": "img/aspocid.png",
      "elderly_note_ar": null
    },
    {
      "id": "D05",
      "brand_ar": "بنادول",
      "brand_en": "Panadol",
      "active_ingredient": "paracetamol",
      "strength": "500 mg",
      "form_ar": "قرص",
      "image": "img/panadol.png",
      "elderly_note_ar": null
    },
    {
      "id": "D06",
      "brand_ar": "أدول",
      "brand_en": "Adol",
      "active_ingredient": "paracetamol",
      "strength": "500 mg",
      "form_ar": "قرص",
      "image": "img/adol.png",
      "elderly_note_ar": null
    },
    {
      "id": "D07",
      "brand_ar": "بروفين",
      "brand_en": "Brufen",
      "active_ingredient": "ibuprofen",
      "strength": "400 mg",
      "form_ar": "قرص",
      "image": "img/brufen.png",
      "elderly_note_ar": "يُستخدم بحذر لكبار السن ومرضى الكلى"
    },
    {
      "id": "D08",
      "brand_ar": "يوثيروكس",
      "brand_en": "Euthyrox",
      "active_ingredient": "levothyroxine",
      "strength": "50 mcg",
      "form_ar": "قرص",
      "image": "img/euthyrox.png",
      "elderly_note_ar": null
    },
    {
      "id": "D09",
      "brand_ar": "كالترات",
      "brand_en": "Caltrate",
      "active_ingredient": "calcium carbonate",
      "strength": "600 mg",
      "form_ar": "قرص (مكمل)",
      "image": "img/caltrate.png",
      "elderly_note_ar": null
    },
    {
      "id": "D10",
      "brand_ar": "نورفاسك",
      "brand_en": "Norvasc",
      "active_ingredient": "amlodipine",
      "strength": "5 mg",
      "form_ar": "قرص",
      "image": "img/norvasc.png",
      "elderly_note_ar": null
    }
  ],
  "interaction_rules": [
    {
      "id": "IR1",
      "ingredient_a": "ibuprofen",
      "ingredient_b": "aspirin",
      "severity": "high",
      "note_ar": "زيادة خطر النزيف، وقد يقلل الإيبوبروفين أثر الأسبرين الوقائي",
      "note_en": "Higher bleeding risk; ibuprofen may reduce aspirin's protective effect"
    },
    {
      "id": "IR2",
      "ingredient_a": "ibuprofen",
      "ingredient_b": "bisoprolol",
      "severity": "medium",
      "note_ar": "مضادات الالتهاب قد تضعف التحكم بضغط الدم",
      "note_en": "NSAIDs may reduce blood-pressure control"
    },
    {
      "id": "IR3",
      "ingredient_a": "levothyroxine",
      "ingredient_b": "calcium carbonate",
      "severity": "medium",
      "note_ar": "الكالسيوم يقلل امتصاص دواء الغدة، ويُفصل بينهما 4 ساعات على الأقل",
      "note_en": "Calcium reduces absorption; separate by at least 4 hours"
    }
  ],
  "patient_meds": [
    {
      "id": "M1",
      "patient_id": "PT1",
      "drug_id": "D01",
      "dose_tabs": 1,
      "times": [
        "08:00",
        "20:00"
      ],
      "as_needed": false,
      "color": "#2563EB",
      "number": 1,
      "symbol": "circle",
      "status": "approved",
      "source": "prescription",
      "qty_start": 60,
      "start_date": "2026-11-20",
      "qty_remaining_est": 34,
      "last_actual_count": null,
      "instructions_ar": "حبة مع الفطور، وحبة مع العشاء",
      "instructions_en": "1 tablet with breakfast and 1 with dinner",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "يؤخذ مع الطعام لتخفيف اضطراب المعدة",
      "precautions_en": "Take with food to reduce stomach upset"
    },
    {
      "id": "M2",
      "patient_id": "PT1",
      "drug_id": "D02",
      "dose_tabs": 1,
      "times": [
        "08:00"
      ],
      "as_needed": false,
      "color": "#DC2626",
      "number": 2,
      "symbol": "heart",
      "status": "approved",
      "source": "prescription",
      "qty_start": 30,
      "start_date": "2026-11-20",
      "qty_remaining_est": 17,
      "last_actual_count": null,
      "instructions_ar": "حبة واحدة صباحًا",
      "instructions_en": "1 tablet in the morning; do not stop without your doctor",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "لا يُوقف إلا باستشارة الطبيب، ويُراجَع الطبيب عند الشعور بدوخة شديدة أو تعب غير معتاد",
      "precautions_en": "Tell your doctor if you feel very dizzy or unusually tired"
    },
    {
      "id": "M3",
      "patient_id": "PT1",
      "drug_id": "D03",
      "dose_tabs": 1,
      "times": [
        "21:00"
      ],
      "as_needed": false,
      "color": "#7C3AED",
      "number": 3,
      "symbol": "moon",
      "status": "approved",
      "source": "prescription",
      "qty_start": 30,
      "start_date": "2026-11-20",
      "qty_remaining_est": 18,
      "last_actual_count": null,
      "instructions_ar": "حبة واحدة قبل النوم",
      "instructions_en": "1 tablet at bedtime",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "يُراجَع الطبيب عند الشعور بألم عضلي غير معتاد",
      "precautions_en": "Tell your doctor about unusual muscle pain"
    },
    {
      "id": "M4",
      "patient_id": "PT1",
      "drug_id": "D04",
      "dose_tabs": 1,
      "times": [
        "13:00"
      ],
      "as_needed": false,
      "color": "#EA580C",
      "number": 4,
      "symbol": "star",
      "status": "approved",
      "source": "prescription",
      "qty_start": 30,
      "start_date": "2026-11-20",
      "qty_remaining_est": 17,
      "last_actual_count": null,
      "instructions_ar": "حبة واحدة بعد الغداء",
      "instructions_en": "1 tablet after lunch",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "يُراجَع الطبيب عند ملاحظة أي نزيف",
      "precautions_en": "Take after food. Tell your doctor about any bleeding"
    },
    {
      "id": "M5",
      "patient_id": "PT1",
      "drug_id": "D05",
      "dose_tabs": 1,
      "times": [],
      "as_needed": true,
      "color": "#CA8A04",
      "number": 5,
      "symbol": "triangle",
      "status": "approved",
      "source": "otc",
      "qty_start": 24,
      "start_date": "2026-11-25",
      "qty_remaining_est": 14,
      "last_actual_count": 6,
      "max_daily_doses": 6,
      "max_daily_tabs": 6,
      "min_interval_minutes": 240,
      "enforcement": "block",
      "instructions_ar": "عند الحاجة للألم فقط، بحد أقصى 6 حبات في اليوم",
      "instructions_en": "Only when needed for pain. Max 6 tablets a day",
      "added_by": "U2",
      "approved_by": "U4",
      "duration_ar": "عند الحاجة",
      "duration_en": "As needed",
      "precautions_ar": "لا يؤخذ معه أدول أو فيفادول أو أي دواء آخر للألم أو الحرارة إلا بعد استشارة الصيدلي",
      "precautions_en": "Do not take Adol, Fevadol or any other pain or fever medicine with it unless you ask the pharmacist first"
    },
    {
      "id": "M8",
      "patient_id": "PT2",
      "drug_id": "D08",
      "dose_tabs": 1,
      "times": [
        "07:00"
      ],
      "as_needed": false,
      "color": "#16A34A",
      "number": 1,
      "symbol": "sun",
      "status": "approved",
      "source": "prescription",
      "qty_start": 30,
      "start_date": "2026-11-25",
      "qty_remaining_est": 22,
      "last_actual_count": null,
      "instructions_ar": "حبة واحدة على الريق، قبل الفطور بنصف ساعة",
      "instructions_en": "1 tablet on an empty stomach, 30 min before breakfast",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "يُفصل بينه وبين الكالسيوم 4 ساعات على الأقل",
      "precautions_en": "Empty stomach, 4 hours apart from calcium"
    },
    {
      "id": "M9",
      "patient_id": "PT2",
      "drug_id": "D09",
      "dose_tabs": 1,
      "times": [
        "13:00"
      ],
      "as_needed": false,
      "color": null,
      "number": null,
      "symbol": null,
      "status": "pending_review",
      "source": "supplement",
      "qty_start": 60,
      "start_date": "2026-12-02",
      "qty_remaining_est": 59,
      "last_actual_count": null,
      "instructions_ar": null,
      "instructions_en": null,
      "added_by": "U3",
      "approved_by": null,
      "duration_ar": null,
      "duration_en": null,
      "precautions_ar": null,
      "precautions_en": null
    },
    {
      "id": "M10",
      "patient_id": "PT3",
      "drug_id": "D10",
      "dose_tabs": 1,
      "times": [
        "08:00"
      ],
      "as_needed": false,
      "color": "#2563EB",
      "number": 1,
      "symbol": "circle",
      "status": "approved",
      "source": "prescription",
      "qty_start": 30,
      "start_date": "2026-11-15",
      "qty_remaining_est": 14,
      "last_actual_count": null,
      "instructions_ar": "حبة واحدة كل صباح",
      "instructions_en": "1 tablet every morning",
      "added_by": "U5",
      "approved_by": "U4",
      "duration_ar": "مستمر",
      "duration_en": "Ongoing",
      "precautions_ar": "عند الشعور بدوخة، يُنصح بالقيام من الجلوس ببطء",
      "precautions_en": "Stand up slowly if you feel dizzy"
    }
  ],
  "dose_logs": [
    {
      "id": "L1",
      "patient_med_id": "M1",
      "scheduled_at": "2026-12-01T08:00:00",
      "taken_at": "2026-12-01T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L2",
      "patient_med_id": "M2",
      "scheduled_at": "2026-12-01T08:00:00",
      "taken_at": "2026-12-01T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L3",
      "patient_med_id": "M4",
      "scheduled_at": "2026-12-01T13:00:00",
      "taken_at": "2026-12-01T13:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L4",
      "patient_med_id": "M1",
      "scheduled_at": "2026-12-01T20:00:00",
      "taken_at": "2026-12-01T20:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L5",
      "patient_med_id": "M3",
      "scheduled_at": "2026-12-01T21:00:00",
      "taken_at": "2026-12-01T21:00:05",
      "status": "taken",
      "recorded_by": "system"
    },
    {
      "id": "L6",
      "patient_med_id": "M8",
      "scheduled_at": "2026-12-01T07:00:00",
      "taken_at": "2026-12-01T07:00:05",
      "status": "taken",
      "recorded_by": "caregiver"
    },
    {
      "id": "L7",
      "patient_med_id": "M10",
      "scheduled_at": "2026-12-01T08:00:00",
      "taken_at": null,
      "status": "missed",
      "recorded_by": "system"
    },
    {
      "id": "L8",
      "patient_med_id": "M1",
      "scheduled_at": "2026-12-02T08:00:00",
      "taken_at": "2026-12-02T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L9",
      "patient_med_id": "M2",
      "scheduled_at": "2026-12-02T08:00:00",
      "taken_at": "2026-12-02T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L10",
      "patient_med_id": "M4",
      "scheduled_at": "2026-12-02T13:00:00",
      "taken_at": "2026-12-02T15:00",
      "status": "late",
      "recorded_by": "patient"
    },
    {
      "id": "L11",
      "patient_med_id": "M1",
      "scheduled_at": "2026-12-02T20:00:00",
      "taken_at": "2026-12-02T20:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L12",
      "patient_med_id": "M3",
      "scheduled_at": "2026-12-02T21:00:00",
      "taken_at": null,
      "status": "missed",
      "recorded_by": "system"
    },
    {
      "id": "L13",
      "patient_med_id": "M8",
      "scheduled_at": "2026-12-02T07:00:00",
      "taken_at": "2026-12-02T07:00:05",
      "status": "taken",
      "recorded_by": "caregiver"
    },
    {
      "id": "L14",
      "patient_med_id": "M10",
      "scheduled_at": "2026-12-02T08:00:00",
      "taken_at": null,
      "status": "missed",
      "recorded_by": "system"
    },
    {
      "id": "L15",
      "patient_med_id": "M1",
      "scheduled_at": "2026-12-03T08:00:00",
      "taken_at": "2026-12-03T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L16",
      "patient_med_id": "M2",
      "scheduled_at": "2026-12-03T08:00:00",
      "taken_at": "2026-12-03T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L17",
      "patient_med_id": "M8",
      "scheduled_at": "2026-12-03T07:00:00",
      "taken_at": "2026-12-03T07:00:05",
      "status": "taken",
      "recorded_by": "caregiver"
    },
    {
      "id": "L18",
      "patient_med_id": "M10",
      "scheduled_at": "2026-12-03T08:00:00",
      "taken_at": "2026-12-03T08:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L19",
      "patient_med_id": "M5",
      "scheduled_at": "2026-12-01T10:00:00",
      "taken_at": "2026-12-01T10:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L20",
      "patient_med_id": "M5",
      "scheduled_at": "2026-12-01T16:00:00",
      "taken_at": "2026-12-01T16:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L21",
      "patient_med_id": "M5",
      "scheduled_at": "2026-12-02T09:00:00",
      "taken_at": "2026-12-02T09:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L22",
      "patient_med_id": "M5",
      "scheduled_at": "2026-12-02T18:00:00",
      "taken_at": "2026-12-02T18:00:05",
      "status": "taken",
      "recorded_by": "patient"
    },
    {
      "id": "L23",
      "patient_med_id": "M5",
      "scheduled_at": "2026-12-03T11:00:00",
      "taken_at": "2026-12-03T11:00:05",
      "status": "taken",
      "recorded_by": "patient"
    }
  ],
  "alerts": [
    {
      "id": "A3",
      "patient_id": "PT1",
      "type": "early_depletion",
      "severity": "medium",
      "med_ids": [
        "M5"
      ],
      "status": "new",
      "created_at": "2026-12-03T14:15:00",
      "message_ar": "نفاد مبكر: المتوقع 14 حبة من بنادول، والعدد الفعلي 6. احتمال استخدام زائد",
      "message_en": "Early depletion: 14 Panadol tablets expected, 6 counted. Possible overuse"
    },
    {
      "id": "A6",
      "patient_id": "PT1",
      "type": "renal_elderly",
      "severity": "low",
      "med_ids": [
        "M1"
      ],
      "status": "reviewed",
      "reviewed_by": "U4",
      "created_at": "2026-11-20T10:00:00",
      "message_ar": "جلوكوفاج: مراجعة الجرعة دوريًا حسب وظائف الكلى",
      "message_en": "Glucophage: review dose periodically against kidney function"
    },
    {
      "id": "A7",
      "patient_id": "PT2",
      "type": "interaction",
      "severity": "medium",
      "med_ids": [
        "M8",
        "M9"
      ],
      "rule_id": "IR3",
      "status": "new",
      "created_at": "2026-12-02T19:00:00",
      "message_ar": "يوثيروكس مع كالترات: يُفصل بينهما 4 ساعات على الأقل",
      "message_en": "Euthyrox with Caltrate: separate by at least 4 hours"
    },
    {
      "id": "A8",
      "patient_id": "PT3",
      "type": "missed_dose",
      "severity": "low",
      "med_ids": [
        "M10"
      ],
      "status": "new",
      "created_at": "2026-12-03T09:00:00",
      "message_ar": "جرعتان فائتتان من نورفاسك هذا الأسبوع",
      "message_en": "2 missed Norvasc doses this week"
    }
  ],
  "appointments": [
    {
      "id": "AP1",
      "patient_id": "PT1",
      "date": "2026-12-10T10:00:00",
      "type_ar": "عيادة السكري",
      "type_en": "Diabetes clinic",
      "with": "U5",
      "place_ar": "مستشفى المدينة التخصصي (افتراضي)",
      "reminders": [
        "3_days_before",
        "night_before"
      ]
    },
    {
      "id": "AP2",
      "patient_id": "PT1",
      "date": "2026-12-20T08:00:00",
      "type_ar": "تحليل السكر التراكمي (صائم)",
      "type_en": "HbA1c lab test (fasting)",
      "with": null,
      "place_ar": "المختبر",
      "reminders": [
        "3_days_before",
        "night_before"
      ]
    },
    {
      "id": "AP3",
      "patient_id": "PT2",
      "date": "2026-12-15T11:30:00",
      "type_ar": "عيادة الغدد",
      "type_en": "Endocrinology clinic",
      "with": "U5",
      "place_ar": "مستشفى المدينة التخصصي (افتراضي)",
      "reminders": [
        "3_days_before",
        "night_before"
      ]
    }
  ],
  "plan_changes": [
    {
      "id": "PC1",
      "patient_id": "PT1",
      "patient_med_id": "M1",
      "date": "2026-11-20",
      "by": "U5",
      "change_ar": "رفع جلوكوفاج من حبة إلى حبتين يوميًا",
      "change_en": "Glucophage increased from 1 to 2 tablets daily"
    },
    {
      "id": "PC2",
      "patient_id": "PT1",
      "patient_med_id": "M4",
      "date": "2026-11-20",
      "by": "U5",
      "change_ar": "إضافة أسبوسيد 81 ملغ يوميًا",
      "change_en": "Aspocid 81 mg daily added"
    }
  ],
  "reviews": [
    {
      "id": "R1",
      "patient_id": "PT2",
      "requested_by": "U3",
      "requested_at": "2026-11-25T18:00:00",
      "reviewer": "U4",
      "status": "done",
      "checklist": {
        "dose": true,
        "duration": true,
        "kidney_liver": true,
        "elderly_fit": true
      },
      "notes_ar": "الخطة مناسبة"
    }
  ],
  "dose_blocks": [],
  "whatsapp_shares": [],

  "nafath_requests": [],
  "access_requests": [],
  "consents": [
    {
      "id": "C1",
      "patient_id": "PT1",
      "patient_national_id_last4": "5432",
      "doctor_id": "U5",
      "doctor_national_id_last4": "6789",
      "status": "active",
      "scope": ["medications", "dose_logs"],
      "granted_at": "2026-11-28T10:00:00",
      "expires_at": "2026-12-25T10:00:00",
      "revoked_at": null,
      "method": "nafath_simulated",
      "fhir_consent": {
        "resourceType": "Consent",
        "status": "active",
        "scope": { "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/consentscope", "code": "treatment" }] },
        "category": [{ "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/v3-ActCode", "code": "INFAO" }] }],
        "patient": { "reference": "Patient/PT1" },
        "provision": { "type": "permit", "data": [{ "meaning": "AUTH", "reference": "MedicationRequest/PT1" }] }
      },
      "audit": [
        { "action": "granted", "at": "2026-11-28T10:00:00", "by": "patient", "method": "nafath_simulated" }
      ]
    }
  ]
};
