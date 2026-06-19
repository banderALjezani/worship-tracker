import { useState, useEffect, useRef } from "react";

// ─── STATIC DATA ────────────────────────────────────────────────────────────
const PRAYERS = [
  { id:"fajr",   name:"الفجر",   time:"05:00", color:"#4A90A4" },
  { id:"dhuhr",  name:"الظهر",   time:"12:30", color:"#E8A020" },
  { id:"asr",    name:"العصر",   time:"15:45", color:"#D47A2A" },
  { id:"maghrib",name:"المغرب",  time:"18:20", color:"#C0522A" },
  { id:"isha",   name:"العشاء",  time:"20:00", color:"#6A80B0" },
];
const RAWATIB = { fajr:{b:2,a:0}, dhuhr:{b:4,a:2}, asr:{b:0,a:0}, maghrib:{b:0,a:2}, isha:{b:0,a:2} };
const QURAN   = { fajr:"الكافرون + البقرة", dhuhr:"يس أو الكهف", asr:"الواقعة + الرحمن", maghrib:"الكهف + الملك", isha:"السجدة + الملك" };
const DUAS    = { fajr:"اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً", dhuhr:"اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام", asr:"اللهم اغفر لي ذنبي كله دقّه وجلّه وأوله وآخره", maghrib:"اللهم هذا إقبال ليلك وإدبار نهارك فاغفر لي", isha:"اللهم باسمك أموت وأحيا اللهم قني عذابك يوم تبعث عبادك" };

// الأذكار الكبيرة — 1000 مرة يومياً
const BIG_DHIKR = [
  {
    id:"subhan_wa_bihamdihi",
    ar:"سبحان الله وبحمده\nسبحان الله العظيم",
    short:"سبحان الله وبحمده",
    color:"#4A90A4",
    glow:"#4A90A422",
    target:1000,
    meaning:"تنزيه الله عن كل نقص مع إثبات الكمال والشكر. كل ما يأتيك منه فهو حكمة بالغة وإن لم يفهمها عقلك المحدود.",
    apply:"إذا ساءت الأمور فالخلل فيك لا في أقدار الله. هذه الكلمة تقتل التذمر وتدفعك لتحمل مسؤولية أخطائك.",
    virtue:"أحب الكلام إلى الله — ثقيلتان في الميزان، خفيفتان على اللسان"
  },
  {
    id:"salawat",
    ar:"اللهم صلّ وسلّم\nعلى نبينا محمد",
    short:"الصلاة على النبي ﷺ",
    color:"#d4af37",
    glow:"#d4af3722",
    target:1000,
    meaning:"الصلاة على النبي ﷺ تعني الدعاء له بالرحمة والتعظيم، وهي طاعة أمر الله بها في كتابه الكريم.",
    apply:"كل صلاة تُرد عليك عشراً. 1000 صلاة = 10,000 حسنة وشفاعة يوم القيامة.",
    virtue:"من صلّى عليّ مرة صلى الله عليه بها عشراً"
  },
  {
    id:"astaghfir",
    ar:"أستغفر الله\nوأتوب إليه",
    short:"أستغفر الله",
    color:"#b080e0",
    glow:"#b080e022",
    target:1000,
    meaning:"الاستغفار طلب المغفرة من الله والإقرار بالتقصير. النبي ﷺ كان يستغفر مئة مرة يومياً وهو مغفور له.",
    apply:"الاستغفار يفتح الأرزاق ويرفع البلاء ويشرح الصدر. كلما أكثرت منه كلما خففت ثقل الذنوب.",
    virtue:"من لزم الاستغفار جعل الله له من كل ضيق مخرجاً ومن كل هم فرجاً"
  },
  {
    id:"subhanallah",
    ar:"سبحان الله",
    short:"سبحان الله",
    color:"#5fc97a",
    glow:"#5fc97a22",
    target:1000,
    meaning:"تنزيه الله عن كل نقص وعيب وشريك. أنت تعترف بأن إدارته للكون لا تشوبها شائبة.",
    apply:"عندما تقولها تعترف بأن الخلل فيك وفي قراراتك لا في أقدار الله. تقتل التذمر وتحمّلك المسؤولية.",
    virtue:"ملء الميزان — وملء ما بين السماء والأرض"
  },
  {
    id:"alhamdulillah",
    ar:"الحمد لله",
    short:"الحمد لله",
    color:"#e8b030",
    glow:"#e8b03022",
    target:1000,
    meaning:"إثبات كل كمال لله والثناء عليه شكراً في كل حال — في النعمة والمحنة.",
    apply:"تقولها في النجاح لتسحق الغرور، وفي الفشل لتسحق اليأس. كل نجاح ومهارة هي هبة منه لا بشطارتك.",
    virtue:"تملأ الميزان — والشكر يزيد النعمة: «لئن شكرتم لأزيدنكم»"
  },
  {
    id:"allahuakbar",
    ar:"الله أكبر",
    short:"الله أكبر",
    color:"#e07a5a",
    glow:"#e07a5a22",
    target:1000,
    meaning:"الله أعظم وأكبر من أي شيء وكل شيء — طموحاتك، أعداؤك، مخاوفك، ديونك.",
    apply:"مصممة لتحطيم مخاوفك وتصغير العقبات. مهما كان التحدي ضخماً فهو مجهري أمام قدرته. لا عذر للجبن.",
    virtue:"أحب الكلام إلى الله — تملأ ما بين السماء والأرض"
  },
];

const MORNING_ATHKAR = [
  {text:"آية الكرسي",count:1},{text:"سورة الإخلاص والمعوذتان",count:3},
  {text:"أصبحنا وأصبح الملك لله...",count:1},{text:"سيد الاستغفار",count:1},
  {text:"لا إله إلا الله وحده لا شريك له...",count:100},{text:"سبحان الله وبحمده",count:100},
  {text:"الصلاة على النبي ﷺ",count:10},{text:"حسبي الله لا إله إلا هو عليه توكلت",count:7},
  {text:"اللهم عافني في بدني وسمعي وبصري...",count:3},
];
const EVENING_ATHKAR = [
  {text:"آية الكرسي",count:1},{text:"سورة الإخلاص والمعوذتان",count:3},
  {text:"أمسينا وأمسى الملك لله...",count:1},{text:"سيد الاستغفار (صيغة المساء)",count:1},
  {text:"اللهم بك أمسينا وبك نحيا ونموت وإليك النشور",count:1},
  {text:"حسبي الله لا إله إلا هو عليه توكلت",count:7},{text:"سبحان الله وبحمده",count:100},
  {text:"الصلاة على النبي ﷺ",count:10},
];
const SLEEP_ATHKAR = [
  {text:"آية الكرسي",count:1},{text:"الإخلاص والمعوذتان — تنفث على اليدين",count:3},
  {text:"الآيتان الأخيرتان من البقرة",count:1},
  {text:"سبحان الله 33 — الحمد لله 33 — الله أكبر 34",count:1},
  {text:"اللهم باسمك أموت وأحيا",count:1},{text:"الوضوء قبل النوم — النوم على الشق الأيمن",count:1},
];
const DEATH_PREP = [
  {id:"niyyah",  icon:"🌅",label:"نية صالحة للبداية",   desc:"«لو مِتُّ اليوم، هل أنا راضٍ عن أمس؟»"},
  {id:"muhas",   icon:"🔍",label:"المحاسبة اليومية",    desc:"ماذا فعلت؟ وماذا فرّطت؟"},
  {id:"tawbah",  icon:"💜",label:"التوبة قبل النوم",     desc:"تجديد التوبة كأنك لا تدري هل تستيقظ"},
  {id:"wasiyyah",icon:"📜",label:"الوصية محدّثة",        desc:"السلف لا ينامون دون وصية تحت رؤوسهم"},
  {id:"haqooq",  icon:"🤝",label:"لا مظلمة بين يديك",   desc:"ردّ الحقوق — لا تنم وبينك وبين أحد حق"},
  {id:"sir",     icon:"🌙",label:"عمل سرّي لله وحده",   desc:"صدقة سرية أو ذكر لا يعلمه إلا الله"},
];
// ─── حقوق الناس والمعاملات ────────────────────────────────────────────────
const MUAMALAT_DAILY = [
  {id:"walidayn",  icon:"❤️", label:"بر الوالدين",              desc:"ولو بكلمة طيبة أو دعاء لهما",     color:"#e07080"},
  {id:"silah",     icon:"🤝", label:"صلة الأرحام",              desc:"حتى من يقصّر في حقك",             color:"#e07080"},
  {id:"ibtisam",   icon:"😊", label:"إدخال السرور على مسلم",   desc:"ولو بابتسامة أو كلمة طيبة",       color:"#80c880"},
  {id:"itaam",     icon:"🍽️", label:"إطعام الطعام",             desc:"إطعام محتاج أو إهداء طعام",       color:"#c89820"},
  {id:"sadaqah_d", icon:"💰", label:"صدقة يومية ولو يسيرة",     desc:"«اتقوا النار ولو بشق تمرة»",      color:"#c89820"},
  {id:"afu",       icon:"🤍", label:"العفو عمّن أساء إليك",     desc:"العفو يرفع الدرجات ويشرح الصدر", color:"#b090e0"},
  {id:"zulm",      icon:"⚖️", label:"ردّ المظالم",               desc:"لا تنم وعليك حق لأحد",           color:"#e8b030"},
];
const MUAMALAT_WEEKLY = [
  {id:"zakat_m",   icon:"💎", label:"مراجعة الزكاة",             desc:"تحقق من بلوغ النصاب"},
  {id:"maskin",    icon:"🏠", label:"تفقد محتاج أو مسكين",      desc:"ولو بسؤال عن حاله"},
  {id:"islah",     icon:"🕊️", label:"إصلاح بين متخاصمين",       desc:"«أفضل الصدقة إصلاح ذات البين»"},
];

// ─── مراقبة القلب ─────────────────────────────────────────────────────────
const QALB_AMRAD = [
  {id:"riya",    icon:"👁️", label:"الرياء",      bad:"العمل للناس",       cure:"جدد النية لله وحده — تذكر أن الله يرى"},
  {id:"kibr",    icon:"👑", label:"الكبر",        bad:"الاستعلاء على الناس",cure:"تذكر أنك خُلقت من تراب وستعود إليه"},
  {id:"hasad",   icon:"😤", label:"الحسد",        bad:"تمني زوال نعمة الغير",cure:"ادعُ لمن حسدته بالبركة — وقل: ما شاء الله"},
  {id:"hubb_dunya",icon:"🌍",label:"حب الدنيا",  bad:"الانشغال بالدنيا عن الآخرة",cure:"تذكر الموت — «كن في الدنيا كأنك غريب»"},
  {id:"ghadab",  icon:"🔥", label:"الغضب",        bad:"فقدان السيطرة على النفس",cure:"قل أعوذ بالله — توضأ — غيّر وضعك"},
  {id:"ujub",    icon:"🪞", label:"العُجب",        bad:"الإعجاب بالنفس والعمل",cure:"«لولا فضل الله لم أُصلح» — انسب الفضل لله"},
  {id:"bukhl",   icon:"🔒", label:"البخل",        bad:"الشح بالمال والخير",  cure:"تذكر أن المال وديعة — «أنفق ينفق الله عليك»"},
];
const QALB_DAILY = [
  {id:"niyyah_c",icon:"🎯", label:"مراجعة النية",            desc:"هل عملي لله أم لغيره؟"},
  {id:"tawbah_q",icon:"💜", label:"التوبة المستمرة",         desc:"لا تؤجل التوبة — «والله يحب التوابين»"},
  {id:"husn_zann",icon:"🤍",label:"حسن الظن بالله",          desc:"مهما اشتدّ البلاء فالله أرحم بك من نفسك"},
  {id:"muraqabah",icon:"👁️",label:"مراقبة الله في السر",     desc:"اعمل كأنك تراه — فإن لم تكن تراه فإنه يراك"},
  {id:"tawakkul",icon:"🌿", label:"التوكل على الله",         desc:"افعل الأسباب ثم فوّض الأمر لله كلياً"},
];

// ─── الصيام ───────────────────────────────────────────────────────────────
const SAWM_TYPES = [
  {id:"ithn",   icon:"🌙", label:"صيام الاثنين",           desc:"«عُرضت أعمال الناس فأحببت أن يُعرض عملي وأنا صائم»",  freq:"أسبوعي"},
  {id:"kham",   icon:"🌙", label:"صيام الخميس",            desc:"الاثنين والخميس — يوم تُعرض فيه الأعمال",               freq:"أسبوعي"},
  {id:"beed13", icon:"🌕", label:"صيام يوم 13",            desc:"أيام البيض — 13، 14، 15 من كل شهر هجري",               freq:"شهري"},
  {id:"beed14", icon:"🌕", label:"صيام يوم 14",            desc:"«هي صيام الدهر» — كأنك صمت كل يوم",                    freq:"شهري"},
  {id:"beed15", icon:"🌕", label:"صيام يوم 15",            desc:"ثلاثة أيام من كل شهر تعدل صيام الدهر",                 freq:"شهري"},
  {id:"shawwal",icon:"⭐", label:"ست من شوال",             desc:"«من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر»", freq:"سنوي"},
  {id:"arafa",  icon:"🕋", label:"صيام يوم عرفة",          desc:"«يكفّر السنة الماضية والسنة القابلة»",                  freq:"سنوي"},
  {id:"ashura", icon:"✨", label:"صيام يوم عاشوراء",       desc:"«يكفّر السنة الماضية» — ويُستحب صيام التاسع معه",      freq:"سنوي"},
  {id:"muharram",icon:"🌙",label:"الإكثار في المحرم",      desc:"«أفضل الصيام بعد رمضان شهر الله المحرم»",              freq:"سنوي"},
];

const KNOWLEDGE = [
  {topic:"سبحان الله وبحمده — المعنى العملي",text:'تنزيه الله عن كل نقص مع إثبات الكمال. كل ما يأتيك منه فهو حكمة بالغة وإن لم يفهمها عقلك المحدود.\n\nالتطبيق: إذا ساءت الأمور فالخلل فيك لا في أقدار الله. هذه الكلمة تقتل التذمر وتدفعك لتحمل مسؤولية أخطائك.'},
  {topic:"سبحان الله العظيم — التعظيم وإسقاط الوهم",text:'العظيم هو الذي يتضاءل أمامه كل شيء — مخاوفك، أعداؤك، ديونك، طموحاتك — كلها تتلاشى أمام عظمته.\n\nالتطبيق: مصممة لتحطيم مخاوفك وتصغير العقبات. لا عذر للجبن أو التراجع عندما تستوعب هذا المعنى.'},
  {topic:"صلاة الضحى وفضلها",text:'تبدأ بعد ارتفاع الشمس (20 دقيقة بعد الشروق) وتنتهي قبيل الظهر. أقلها ركعتان وأكثرها 8.\n\nقال ﷺ: «يُصبح على كل سلامى من أحدكم صدقة... ويُجزئ عن ذلك ركعتا الضحى». هي صدقة عن 360 مفصلاً في جسمك كل يوم.'},
  {topic:"قيام الليل والوتر",text:'قيام الليل سنة مؤكدة، أفضله الثلث الأخير. قال ﷺ: «ينزل ربنا كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر فيقول: من يدعوني فأستجيب له».\n\nالوتر: أقله ركعة وأكثره 11. قال ﷺ: «إن الله وتر يُحب الوتر».'},
  {topic:"السنن الرواتب — 12 ركعة للجنة",text:'فجر 2 قبل · ظهر 4 قبل و2 بعد · مغرب 2 بعد · عشاء 2 بعد.\n\nقال ﷺ: «من صلى اثنتي عشرة ركعة في اليوم والليلة بُني له بيت في الجنة».'},
  {topic:"صلاة التوبة",text:'ركعتان عند التوبة من أي ذنب.\n\nقال ﷺ: «ما من عبد يُذنب ذنباً فيتوضأ فيُحسن الوضوء ثم يقوم فيُصلي ركعتين ثم يستغفر الله إلا غفر الله له».'},
];
// Weekly tasks — tracked per week key
const WEEKLY_TASKS = [
  {id:"sawm_ithn",  day:"الاثنين",    icon:"🌙", label:"صيام الاثنين",                      desc:"صيام يوم الاثنين تطوعاً"},
  {id:"sawm_kham",  day:"الخميس",     icon:"🌙", label:"صيام الخميس",                       desc:"صيام يوم الخميس تطوعاً"},
  {id:"kahf",       day:"الجمعة",     icon:"📖", label:"قراءة سورة الكهف",                 desc:"كاملة يوم الجمعة"},
  {id:"salah_nabi", day:"الجمعة",     icon:"💛", label:"الإكثار من الصلاة على النبي ﷺ",    desc:"يوم الجمعة بكثرة"},
  {id:"ziyarah",    day:"أي يوم",     icon:"🏥", label:"زيارة مريض أو المقبرة",            desc:"تذكير بالموت وتجديد النية"},
  {id:"sadaqah",    day:"يوم محدد",   icon:"💰", label:"صدقة جارية ولو صغيرة",            desc:"تستمر بعد الموت"},
  {id:"sulh",       day:"آخر الأسبوع",icon:"🤝", label:"مراجعة العلاقات وإصلاح ذات البين",desc:"لا تنم وبينك وبين أحد قطيعة"},
];

// Monthly tasks — tracked per month key
const MONTHLY_TASKS = [
  {id:"khatm",    icon:"📖", label:"ختم القرآن أو ما تستطيع",      desc:"بنية متجددة كل شهر"},
  {id:"majlis",   icon:"🎓", label:"مجلس علم واحد على الأقل",      desc:"درس أو محاضرة أو كتاب"},
  {id:"khalwa",   icon:"🤍", label:"خلوة ساعة بلا هاتف",           desc:"أين أنا من الله؟"},
  {id:"rahm",     icon:"❤️", label:"تفقّد رحمك ممن تباعدت عنهم",  desc:"اتصال أو زيارة"},
  {id:"wasiyyah", icon:"📜", label:"مراجعة الوصية وتحديثها",        desc:"السلف لا ينامون بلا وصية"},
  {id:"su_al",    icon:"🪞", label:"سؤال نفسك: ما الذي سيُقال عني حين أموت؟", desc:"حاسب نفسك قبل أن تُحاسَب"},
];
const ATHAN_STEPS = [
  "ترديد الأذان مع المؤذن كلمة بكلمة",
  "قول «لا حول ولا قوة إلا بالله» عند حيّ على الصلاة وحيّ على الفلاح",
  "الصلاة على النبي ﷺ بعد الأذان",
  "دعاء الأذان: اللهم ربّ هذه الدعوة التامة والصلاة القائمة آتِ محمداً الوسيلة والفضيلة...",
];

// ─── HELPERS ────────────────────────────────────────────────────────────────
const todayKey = () => new Date().toISOString().slice(0,10);
const weekKey  = () => {
  const d=new Date(); const day=d.getDay();
  const mon=new Date(d); mon.setDate(d.getDate()-((day+6)%7));
  return mon.toISOString().slice(0,7)+"-W"+mon.getDate();
};
const monthKey = () => new Date().toISOString().slice(0,7);

function load(k,def){ try{const v=sessionStorage.getItem(k);return v?JSON.parse(v):def;}catch{return def;} }
function save(k,v){ try{sessionStorage.setItem(k,JSON.stringify(v));}catch{} }

// Accumulate dhikr history: each day save totals
function saveDhikrHistory(dhikrId, count) {
  const dk = todayKey();
  const wk = weekKey();
  const mk = monthKey();
  // daily
  const dKey = `dhikr_d_${dk}`;
  const dData = load(dKey, {});
  dData[dhikrId] = count;
  save(dKey, dData);
  // weekly accumulate: store per-day within the week
  const wKey = `dhikr_w_${wk}`;
  const wData = load(wKey, {});
  if(!wData[dk]) wData[dk]={};
  wData[dk][dhikrId] = count;
  save(wKey, wData);
  // monthly
  const mKey = `dhikr_m_${mk}`;
  const mData = load(mKey, {});
  if(!mData[dk]) mData[dk]={};
  mData[dk][dhikrId] = count;
  save(mKey, mData);
}

function getWeeklyDhikr(dhikrId) {
  const wk = weekKey();
  const wData = load(`dhikr_w_${wk}`, {});
  return Object.values(wData).reduce((sum,day)=>sum+(day[dhikrId]||0),0);
}

function getMonthlyDhikr(dhikrId) {
  const mk = monthKey();
  const mData = load(`dhikr_m_${mk}`, {});
  return Object.values(mData).reduce((sum,day)=>sum+(day[dhikrId]||0),0);
}

const initP = () => { const s={}; PRAYERS.forEach(p=>{s[p.id]={fardh:false,athan:false,tahiyyah:false,rb:false,ra:false,quran:false,dua:false,qadha:false,wudu:false,athkar:false};}); return s; };
const initWT = () => { const s={}; WEEKLY_TASKS.forEach(t=>{s[t.id]=false;}); return s; };
const initMT = () => { const s={}; MONTHLY_TASKS.forEach(t=>{s[t.id]=false;}); return s; };
const initA = list => list.map(a=>({...a,done:false}));
const initN = () => ({
  // night
  tahajjud:false, qc:8, witr:false, sahar:false,
  // morning
  ishraq:false,
  // day
  duha:false, dc:2, qaylula:false,
  // nawafil qabli asr
  asr4:false,
  // evening
  tawbah:false, wudu:false,
  // night audit
  audit:false,
});
const initD = () => DEATH_PREP.map(d=>({...d,done:false}));
const initDhikr = () => { const s={}; BIG_DHIKR.forEach(d=>{s[d.id]=0;}); return s; };

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────
const CB = ({done,onToggle,icon,label,desc,color="#5fc97a"})=>(
  <div onClick={onToggle} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 11px",marginBottom:6,background:done?`${color}12`:"#040b16",borderRadius:10,border:`1px solid ${done?color+"30":"#0d1826"}`,cursor:"pointer",transition:"all 0.18s"}}>
    <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${done?color:"#1e3448"}`,background:done?color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      {done&&<span style={{color:"#020810",fontSize:12,fontWeight:"bold"}}>✓</span>}
    </div>
    {icon&&<span style={{fontSize:15}}>{icon}</span>}
    <div style={{flex:1,minWidth:0}}>
      <div style={{fontSize:13,color:done?color:"#aabcd0",lineHeight:1.4}}>{label}</div>
      {desc&&<div style={{fontSize:10,color:"#2a4060",marginTop:1}}>{desc}</div>}
    </div>
  </div>
);

const Bar = ({label,val,max,color,sub})=>(
  <div style={{marginBottom:8}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
      <div><span style={{fontSize:11,color:"#6a8aaa"}}>{label}</span>{sub&&<span style={{fontSize:9,color:"#3a5060",marginRight:5}}>{sub}</span>}</div>
      <span style={{fontSize:11,color,fontWeight:"bold"}}>{val.toLocaleString()}/{max.toLocaleString()}</span>
    </div>
    <div style={{background:"#040b16",borderRadius:99,height:4}}>
      <div style={{width:`${Math.min(100,val/max*100)}%`,height:"100%",background:color,borderRadius:99,transition:"width 0.4s"}}/>
    </div>
  </div>
);

// ─── DHIKR CARD (big counter) ────────────────────────────────────────────────
function DhikrCard({dhikr, count, onAdd, onReset, weekTotal, monthTotal, showStats}) {
  const pct = Math.min(100, count/dhikr.target*100);
  const done = count >= dhikr.target;
  const [showMeaning, setShowMeaning] = useState(false);

  return (
    <div style={{background:`linear-gradient(135deg,#070e1c,#0b1428)`,borderRadius:16,marginBottom:12,border:`1px solid ${done?dhikr.color+"50":"#0c1826"}`,overflow:"hidden",boxShadow:done?`0 0 20px ${dhikr.glow}`:undefined,transition:"box-shadow 0.4s"}}>
      {/* Header */}
      <div style={{padding:"14px 15px 10px",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div style={{flex:1}}>
          <div style={{fontSize:16,fontWeight:"bold",color:dhikr.color,lineHeight:1.6,whiteSpace:"pre-line"}}>{dhikr.ar}</div>
          <div style={{fontSize:10,color:"#2a4060",marginTop:2}}>الهدف اليومي: {dhikr.target.toLocaleString()} مرة</div>
        </div>
        <div style={{textAlign:"center",marginRight:8}}>
          <div style={{fontSize:28,fontWeight:"bold",color:done?"#5fc97a":dhikr.color,lineHeight:1}}>{count.toLocaleString()}</div>
          <div style={{fontSize:9,color:"#2a4060"}}>{Math.round(pct)}%</div>
        </div>
      </div>

      {/* Progress ring + bar */}
      <div style={{padding:"0 15px 10px"}}>
        <div style={{background:"#020810",borderRadius:99,height:6,marginBottom:6}}>
          <div style={{width:`${pct}%`,height:"100%",background:done?`linear-gradient(90deg,${dhikr.color},#5fc97a)`:`linear-gradient(90deg,${dhikr.color}88,${dhikr.color})`,borderRadius:99,transition:"width 0.3s"}}/>
        </div>
        {done&&<div style={{fontSize:11,color:"#5fc97a",textAlign:"center",marginBottom:4}}>✓ اكتمل هدف اليوم 🎉</div>}
      </div>

      {/* Tap to count */}
      <div style={{padding:"0 15px 12px",display:"flex",gap:8}}>
        <button onClick={onAdd}
          style={{flex:1,padding:"13px",background:done?`${dhikr.color}22`:`linear-gradient(135deg,${dhikr.color}18,${dhikr.color}08)`,border:`2px solid ${dhikr.color}50`,borderRadius:12,color:dhikr.color,fontSize:14,fontWeight:"bold",cursor:"pointer",transition:"all 0.15s",letterSpacing:1}}>
          + اضغط للذكر
        </button>
        <button onClick={()=>setShowMeaning(s=>!s)}
          style={{padding:"13px 14px",background:"#040b16",border:"1px solid #0c1826",borderRadius:12,color:"#3a5870",cursor:"pointer",fontSize:12}}>
          {showMeaning?"▲":"📖"}
        </button>
        <button onClick={onReset}
          style={{padding:"13px 12px",background:"#040b16",border:"1px solid #0c1826",borderRadius:12,color:"#2a4060",cursor:"pointer",fontSize:11}}>
          ↺
        </button>
      </div>

      {/* Meaning */}
      {showMeaning&&(
        <div style={{padding:"0 15px 14px"}}>
          <div style={{background:"#030a14",borderRadius:10,padding:"11px 13px",border:`1px solid ${dhikr.color}20`}}>
            <div style={{fontSize:11,color:dhikr.color,fontWeight:"bold",marginBottom:5}}>المعنى:</div>
            <div style={{fontSize:12,color:"#8090a8",lineHeight:1.8,marginBottom:8}}>{dhikr.meaning}</div>
            <div style={{fontSize:11,color:"#3a6050",fontWeight:"bold",marginBottom:4}}>التطبيق العملي:</div>
            <div style={{fontSize:12,color:"#607060",lineHeight:1.8,marginBottom:8}}>{dhikr.apply}</div>
            <div style={{fontSize:11,color:"#7a6020",padding:"6px 10px",background:"#14100a",borderRadius:7,border:"1px solid #2a2010",lineHeight:1.7}}>✨ {dhikr.virtue}</div>
          </div>
        </div>
      )}

      {/* Weekly / Monthly stats */}
      {showStats&&(
        <div style={{padding:"0 15px 14px"}}>
          <div style={{background:"#030a14",borderRadius:10,padding:"10px 12px",border:"1px solid #0c1826"}}>
            <div style={{fontSize:11,color:"#3a5870",marginBottom:8}}>📊 الإحصاء التراكمي</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              <div style={{background:"#040b16",borderRadius:8,padding:"8px 10px",border:"1px solid #0c1826",textAlign:"center"}}>
                <div style={{fontSize:10,color:"#2a4060",marginBottom:3}}>هذا الأسبوع</div>
                <div style={{fontSize:20,fontWeight:"bold",color:dhikr.color}}>{weekTotal.toLocaleString()}</div>
                <div style={{fontSize:9,color:"#1e3050"}}>هدف: {(dhikr.target*7).toLocaleString()}</div>
                <div style={{background:"#020810",borderRadius:99,height:3,marginTop:4}}>
                  <div style={{width:`${Math.min(100,weekTotal/(dhikr.target*7)*100)}%`,height:"100%",background:dhikr.color,borderRadius:99}}/>
                </div>
              </div>
              <div style={{background:"#040b16",borderRadius:8,padding:"8px 10px",border:"1px solid #0c1826",textAlign:"center"}}>
                <div style={{fontSize:10,color:"#2a4060",marginBottom:3}}>هذا الشهر</div>
                <div style={{fontSize:20,fontWeight:"bold",color:dhikr.color}}>{monthTotal.toLocaleString()}</div>
                <div style={{fontSize:9,color:"#1e3050"}}>هدف: {(dhikr.target*30).toLocaleString()}</div>
                <div style={{background:"#020810",borderRadius:99,height:3,marginTop:4}}>
                  <div style={{width:`${Math.min(100,monthTotal/(dhikr.target*30)*100)}%`,height:"100%",background:dhikr.color,borderRadius:99}}/>
                </div>
              </div>
            </div>
            <div style={{marginTop:8,fontSize:11,color:"#3a5060",textAlign:"center"}}>
              إجمالي الأسبوع: <span style={{color:dhikr.color,fontWeight:"bold"}}>{weekTotal.toLocaleString()}</span> ذكر
              &nbsp;·&nbsp;
              الشهر: <span style={{color:dhikr.color,fontWeight:"bold"}}>{monthTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const dk=todayKey();
  const [tab,setTab]=useState("firdaws");
  const [ps, setPs] =useState(()=>load(`ps_${dk}`,initP()));
  const [ma, setMa] =useState(()=>load(`ma_${dk}`,initA(MORNING_ATHKAR)));
  const [ea, setEa] =useState(()=>load(`ea_${dk}`,initA(EVENING_ATHKAR)));
  const [sa, setSa] =useState(()=>load(`sa_${dk}`,initA(SLEEP_ATHKAR)));
  const [np, setNp] =useState(()=>load(`np_${dk}`,initN()));
  const [dp, setDp] =useState(()=>load(`dp_${dk}`,initD()));
  const [wt, setWt] =useState(()=>load(`wt_${weekKey()}`,initWT()));
  const [mt, setMt] =useState(()=>load(`mt_${monthKey()}`,initMT()));
  const [mu, setMu] =useState(()=>load(`mu_${dk}`,()=>{ const s={}; MUAMALAT_DAILY.forEach(t=>{s[t.id]=false;}); MUAMALAT_WEEKLY.forEach(t=>{s[t.id]=false;}); return s; }));
  const [ql, setQl] =useState(()=>load(`ql_${dk}`,()=>{ const s={}; QALB_DAILY.forEach(t=>{s[t.id]=false;}); QALB_AMRAD.forEach(t=>{s[t.id]=false;}); return s; }));
  const [sw, setSw] =useState(()=>load(`sw_${dk}`,()=>{ const s={}; SAWM_TYPES.forEach(t=>{s[t.id]=false;}); return s; }));
  const [dhikr,setDhikr]=useState(()=>load(`dhikr_${dk}`,initDhikr()));
  const [xp,setXp]=useState(null);
  const [xk,setXk]=useState(null);
  const [athan,setAthan]=useState(null);
  const [atTab,setAtTab]=useState("morning");
  const [sv,setSv]=useState("day");
  const [statsView,setStatsView]=useState("dhikr");
  const [showStats,setShowStats]=useState({});

  // Save on every change
  useEffect(()=>{save(`ps_${dk}`,ps);},[ps]);
  useEffect(()=>{save(`ma_${dk}`,ma);},[ma]);
  useEffect(()=>{save(`ea_${dk}`,ea);},[ea]);
  useEffect(()=>{save(`sa_${dk}`,sa);},[sa]);
  useEffect(()=>{save(`np_${dk}`,np);},[np]);
  useEffect(()=>{save(`dp_${dk}`,dp);},[dp]);
  useEffect(()=>{save(`wt_${weekKey()}`,wt);},[wt]);
  useEffect(()=>{save(`mt_${monthKey()}`,mt);},[mt]);
  useEffect(()=>{save(`mu_${dk}`,mu);},[mu]);
  useEffect(()=>{save(`ql_${dk}`,ql);},[ql]);
  useEffect(()=>{save(`sw_${dk}`,sw);},[sw]);
  useEffect(()=>{
    save(`dhikr_${dk}`,dhikr);
    // Update history for each dhikr
    Object.entries(dhikr).forEach(([id,count])=>saveDhikrHistory(id,count));
  },[dhikr]);

  const today=new Date().toLocaleDateString("ar-SA",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  const totalRaw=Object.values(RAWATIB).reduce((a,r)=>a+(r.b>0?1:0)+(r.a>0?1:0),0);
  const doneRaw=PRAYERS.reduce((acc,p)=>{const s=ps[p.id];if(s.rb&&RAWATIB[p.id].b>0)acc++;if(s.ra&&RAWATIB[p.id].a>0)acc++;return acc;},0);

  const totalDhikr = BIG_DHIKR.reduce((sum,d)=>sum+dhikr[d.id],0);
  const targetDhikr = BIG_DHIKR.reduce((sum,d)=>sum+d.target,0);

  const prog=()=>{
    let t=0,d=0;
    PRAYERS.forEach(p=>{const s=ps[p.id];t+=10;d+=Object.values(s).filter(Boolean).length;});
    t+=ma.length+ea.length+sa.length; d+=ma.filter(a=>a.done).length+ea.filter(a=>a.done).length+sa.filter(a=>a.done).length;
    t+=9; d+=[np.sahar,np.tahajjud,np.witr,np.ishraq,np.duha,np.qaylula,np.asr4,np.tawbah,np.audit].filter(Boolean).length;
    t+=dp.length; d+=dp.filter(x=>x.done).length;
    // dhikr contribution: each completed = 1 point
    BIG_DHIKR.forEach(d2=>{t+=1;if(dhikr[d2.id]>=d2.target)d+=1;});
    return {t,d,pct:Math.round(d/t*100)};
  };
  const pr=prog();

  const addDhikr=(id,amount=1)=>{
    setDhikr(prev=>{
      const d=BIG_DHIKR.find(x=>x.id===id);
      return {...prev,[id]:Math.min(prev[id]+amount,d.target*2)};
    });
  };

  const TABS=[
    {id:"firdaws",  label:"الفردوس",   icon:"🌟"},
    {id:"prayers",  label:"الصلوات",   icon:"🕌"},
    {id:"dhikr",    label:"الأذكار",   icon:"📿"},
    {id:"athkar",   label:"أذكار",     icon:"🌸"},
    {id:"nawafil",  label:"النوافل",   icon:"🌙"},
    {id:"sawm",     label:"الصيام",    icon:"🌙"},
    {id:"muamalat", label:"المعاملات", icon:"🤝"},
    {id:"qalb",     label:"القلب",     icon:"💜"},
    {id:"death",    label:"الاستعداد",icon:"🌿"},
    {id:"schedule", label:"الجدول",    icon:"⚔️"},
    {id:"stats",    label:"إحصاء",     icon:"📊"},
    {id:"knowledge",label:"العلم",     icon:"📖"},
  ];

  return (
    <div style={{fontFamily:"'Amiri','Noto Naskh Arabic',Georgia,serif",direction:"rtl",background:"linear-gradient(160deg,#020810 0%,#050d1a 60%,#030a14 100%)",minHeight:"100vh",color:"#e8d5a3"}}>

      {/* HEADER */}
      <div style={{background:"#040c18",padding:"14px 14px 9px",borderBottom:"1px solid #0c1a28",position:"sticky",top:0,zIndex:100}}>
        <div style={{maxWidth:480,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <div>
              <div style={{fontSize:20,fontWeight:"bold",color:"#d4af37"}}>وِرْد اليوم</div>
              <div style={{fontSize:10,color:"#2a4060",marginTop:1}}>{today}</div>
            </div>
            <div style={{textAlign:"left"}}>
              <div style={{fontSize:26,fontWeight:"bold",lineHeight:1,color:pr.pct>=80?"#5fc97a":pr.pct>=50?"#d4af37":"#e07a5a"}}>{pr.pct}%</div>
              <div style={{fontSize:10,color:"#2a4060"}}>{pr.d}/{pr.t}</div>
            </div>
          </div>
          <div style={{background:"#010609",borderRadius:99,height:5,overflow:"hidden"}}>
            <div style={{width:`${pr.pct}%`,height:"100%",background:`linear-gradient(90deg,#d4af37,${pr.pct>=80?"#5fc97a":"#f09030"})`,borderRadius:99,transition:"width 0.5s"}}/>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div style={{background:"#030a14",borderBottom:"1px solid #091524",position:"sticky",top:60,zIndex:99}}>
        <div style={{maxWidth:480,margin:"0 auto",display:"flex",overflowX:"auto",scrollbarWidth:"none",msOverflowStyle:"none"}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{flex:"0 0 auto",padding:"7px 10px",border:"none",background:"transparent",color:tab===t.id?"#d4af37":"#2a4060",fontSize:9,cursor:"pointer",borderBottom:tab===t.id?"2px solid #d4af37":"2px solid transparent",transition:"all 0.2s",whiteSpace:"nowrap"}}>
              <div style={{fontSize:14,marginBottom:1}}>{t.icon}</div>{t.label}
            </button>
          ))}
        </div>
        <div style={{textAlign:"center",fontSize:9,color:"#1a2a3a",paddingBottom:2}}>← مرر للمزيد</div>
      </div>

      <div style={{maxWidth:480,margin:"0 auto",padding:"12px 10px 100px"}}>

        {/* ═══ BIG DHIKR TAB ═══ */}
        {tab==="dhikr"&&(
          <div>
            {/* Summary bar */}
            <div style={{background:"linear-gradient(135deg,#0a1020,#0d1530)",borderRadius:14,padding:"12px 15px",marginBottom:14,border:"1px solid #101828"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold"}}>📿 الأذكار الكبيرة اليومية</div>
                <div style={{fontSize:12,color:"#4a7090"}}>الهدف: {targetDhikr.toLocaleString()} مرة</div>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:22,fontWeight:"bold",color:totalDhikr>=targetDhikr?"#5fc97a":"#d4af37"}}>{totalDhikr.toLocaleString()}</span>
                <span style={{fontSize:11,color:"#3a5870",alignSelf:"flex-end"}}>{Math.round(totalDhikr/targetDhikr*100)}% من الهدف</span>
              </div>
              <div style={{background:"#020810",borderRadius:99,height:7}}>
                <div style={{width:`${Math.min(100,totalDhikr/targetDhikr*100)}%`,height:"100%",background:`linear-gradient(90deg,#d4af37,${totalDhikr>=targetDhikr?"#5fc97a":"#e8b030"})`,borderRadius:99,transition:"width 0.4s"}}/>
              </div>
              {/* quick +10 buttons */}
              <div style={{marginTop:10,display:"flex",gap:6,flexWrap:"wrap"}}>
                {BIG_DHIKR.map(d=>(
                  <button key={d.id} onClick={()=>addDhikr(d.id,10)}
                    style={{fontSize:10,padding:"4px 9px",borderRadius:8,background:dhikr[d.id]>=d.target?`${d.color}20`:"#040b16",border:`1px solid ${d.color}30`,color:d.color,cursor:"pointer"}}>
                    {d.short.substring(0,8)} +10
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle stats for all */}
            <div style={{display:"flex",justifyContent:"flex-end",marginBottom:10}}>
              <button onClick={()=>setShowStats(prev=>{const s={};BIG_DHIKR.forEach(d=>{s[d.id]=!Object.values(prev).some(Boolean)});return s;})}
                style={{fontSize:11,padding:"5px 12px",borderRadius:8,background:"#040b16",border:"1px solid #0c1826",color:"#4a6080",cursor:"pointer"}}>
                {Object.values(showStats).some(Boolean)?"إخفاء الإحصاء":"إظهار الإحصاء الأسبوعي/الشهري"}
              </button>
            </div>

            {BIG_DHIKR.map(d=>(
              <DhikrCard
                key={d.id}
                dhikr={d}
                count={dhikr[d.id]}
                onAdd={()=>addDhikr(d.id)}
                onReset={()=>setDhikr(prev=>({...prev,[d.id]:0}))}
                weekTotal={getWeeklyDhikr(d.id)+dhikr[d.id]}
                monthTotal={getMonthlyDhikr(d.id)+dhikr[d.id]}
                showStats={showStats[d.id]}
              />
            ))}
          </div>
        )}

        {/* ═══ PRAYERS ═══ */}
        {tab==="prayers"&&PRAYERS.map(prayer=>{
          const s=ps[prayer.id]; const pd=Object.values(s).filter(Boolean).length; const open=xp===prayer.id; const rb=RAWATIB[prayer.id];
          return (
            <div key={prayer.id} style={{background:"linear-gradient(135deg,#080f1e,#0b1525)",borderRadius:13,marginBottom:8,border:`1px solid ${s.fardh?"#183022":"#0c1826"}`,overflow:"hidden"}}>
              <div style={{padding:"11px 13px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}} onClick={()=>setXp(open?null:prayer.id)}>
                <div style={{display:"flex",alignItems:"center",gap:9}}>
                  <div style={{width:36,height:36,borderRadius:9,background:`${prayer.color}18`,border:`2px solid ${prayer.color}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>🕌</div>
                  <div>
                    <div style={{fontSize:15,fontWeight:"bold",color:"#d8ccaa"}}>{prayer.name}</div>
                    <div style={{fontSize:10,color:"#2a4060"}}>{prayer.time} · {pd}/10</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <svg width="32" height="32" viewBox="0 0 32 32">
                    <circle cx="16" cy="16" r="12" fill="none" stroke="#0c1826" strokeWidth="2.5"/>
                    <circle cx="16" cy="16" r="12" fill="none" stroke={s.fardh?prayer.color:"#1e3040"} strokeWidth="2.5" strokeDasharray={`${pd/10*75.4} 75.4`} strokeLinecap="round" transform="rotate(-90 16 16)"/>
                    <text x="16" y="20" textAnchor="middle" fill="#c8b890" fontSize="7.5">{Math.round(pd/10*100)}%</text>
                  </svg>
                  <span style={{color:"#1e3040",fontSize:10}}>{open?"▲":"▼"}</span>
                </div>
              </div>
              {open&&(
                <div style={{borderTop:"1px solid #0c1826",padding:"9px 13px 12px"}}>
                  <button onClick={()=>setAthan(prayer.id)} style={{width:"100%",padding:"8px",background:s.athan?"#0c1e14":"#030a12",border:`1px solid ${s.athan?"#1a4228":"#0c1826"}`,borderRadius:8,color:s.athan?"#5fc97a":"#4a6a8a",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
                    <span>📢</span> ترديد الأذان {s.athan?"✓":""}
                  </button>
                  {[
                    {f:"tahiyyah",icon:"🕌",label:"تحية المسجد",            desc:"ركعتان قبل الجلوس"},
                    rb.b>0&&{f:"rb",   icon:"⭐",label:"السنة القبلية",     desc:`${rb.b} ركعات قبل ${prayer.name}`},
                    {f:"fardh",   icon:"🤲",label:`فريضة ${prayer.name}`,  desc:"الصلاة المفروضة"},
                    rb.a>0&&{f:"ra",   icon:"⭐",label:"السنة البعدية",     desc:`${rb.a} ركعات بعد ${prayer.name}`},
                    {f:"athkar",  icon:"📿",label:"أذكار بعد الصلاة",      desc:"استغفر×3 · تسبيحات · آية الكرسي"},
                    {f:"quran",   icon:"📖",label:"قراءة القرآن",           desc:QURAN[prayer.id]},
                    {f:"dua",     icon:"🙏",label:"الدعاء",                 desc:DUAS[prayer.id].substring(0,45)+"..."},
                    {f:"qadha",   icon:"⏰",label:"صلاة قضاء (إن وجدت)",   desc:"تعويض فائتة"},
                    {f:"wudu",    icon:"💧",label:"ركعتان بعد الوضوء",     desc:"سنة الوضوء"},
                  ].filter(Boolean).map(item=>(
                    <CB key={item.f} done={s[item.f]} onToggle={()=>setPs(prev=>({...prev,[prayer.id]:{...prev[prayer.id],[item.f]:!prev[prayer.id][item.f]}}))} icon={item.icon} label={item.label} desc={item.desc}/>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* ═══ ATHKAR ═══ */}
        {tab==="athkar"&&(
          <div>
            <div style={{display:"flex",gap:5,marginBottom:11}}>
              {[{id:"morning",label:"🌅 الصباح"},{id:"evening",label:"🌆 المساء"},{id:"sleep",label:"🌙 النوم"}].map(t=>(
                <button key={t.id} onClick={()=>setAtTab(t.id)} style={{flex:1,padding:"8px 3px",borderRadius:9,border:`1px solid ${atTab===t.id?"#d4af37":"#0c1826"}`,background:atTab===t.id?"#14100a":"#050d1a",color:atTab===t.id?"#d4af37":"#3a5870",cursor:"pointer",fontSize:11}}>{t.label}</button>
              ))}
            </div>
            {atTab==="morning"&&ma.map((item,i)=>(<CB key={i} done={item.done} onToggle={()=>setMa(p=>p.map((a,j)=>j===i?{...a,done:!a.done}:a))} label={item.text} desc={item.count>1?`${item.count} مرة`:"مرة واحدة"}/>))}
            {atTab==="evening"&&ea.map((item,i)=>(<CB key={i} done={item.done} onToggle={()=>setEa(p=>p.map((a,j)=>j===i?{...a,done:!a.done}:a))} label={item.text} desc={item.count>1?`${item.count} مرة`:"مرة واحدة"} color="#80b0e0"/>))}
            {atTab==="sleep"&&sa.map((item,i)=>(<CB key={i} done={item.done} onToggle={()=>setSa(p=>p.map((a,j)=>j===i?{...a,done:!a.done}:a))} label={item.text} desc={item.count>1?`${item.count} مرة`:"مرة واحدة"} color="#b090e0"/>))}
          </div>
        )}

        {/* ═══ NAWAFIL ═══ */}
        {tab==="nawafil"&&(
          <div>
            {/* ── header ── */}
            <div style={{background:"linear-gradient(135deg,#0a0a1a,#101428)",borderRadius:13,padding:"10px 13px",marginBottom:12,border:"1px solid #181830"}}>
              <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold",marginBottom:2}}>⚔️ النظام اليومي المحصّن</div>
              <div style={{fontSize:10,color:"#2a3a50",lineHeight:1.7}}>«لا يقبل التهاون — الخطأ هنا يعني كسر السلسلة»</div>
              {/* mini progress */}
              {(()=>{
                const fields=[np.sahar,np.tahajjud,np.witr,np.ishraq,np.duha,np.qaylula,np.asr4,np.tawbah,np.wudu,np.audit];
                const done=fields.filter(Boolean).length;
                return (
                  <div style={{marginTop:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                      <span style={{fontSize:10,color:"#3a5060"}}>إنجاز النوافل</span>
                      <span style={{fontSize:10,color:"#d4af37",fontWeight:"bold"}}>{done}/{fields.length}</span>
                    </div>
                    <div style={{background:"#040b16",borderRadius:99,height:4}}>
                      <div style={{width:`${done/fields.length*100}%`,height:"100%",background:"linear-gradient(90deg,#d4af37,#5fc97a)",borderRadius:99,transition:"width 0.4s"}}/>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* ── 1. المعركة الصامتة ── */}
            <div style={{background:"linear-gradient(135deg,#04081a,#080f28)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #0e1838"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#0e1838",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🌙</div>
                <div>
                  <div style={{fontSize:13,color:"#8098d8",fontWeight:"bold"}}>المعركة الصامتة — قبل الفجر</div>
                  <div style={{fontSize:10,color:"#2a3a60"}}>2:30 ص — الرجال يبدأون قبل الفجر</div>
                </div>
              </div>
              <CB done={np.sahar} onToggle={()=>setNp(p=>({...p,sahar:!p.sahar}))} icon="🤲" label="الاستغفار بالأسحار" desc="قبل الأذان بـ15 دقيقة — استغفر فقط حتى الأذان" color="#8098d8"/>
              <CB done={np.tahajjud} onToggle={()=>setNp(p=>({...p,tahajjud:!p.tahajjud}))} icon="🌟" label="التهجد" desc={`${np.qc} ركعات في الثلث الأخير من الليل`} color="#8098d8"/>
              <div style={{display:"flex",alignItems:"center",gap:9,background:"#020510",borderRadius:8,padding:"7px 10px",marginBottom:6,border:"1px solid #0e1838"}}>
                <span style={{fontSize:10,color:"#304060",flex:1}}>عدد ركعات التهجد (2–12)</span>
                <button onClick={()=>setNp(p=>({...p,qc:Math.max(2,p.qc-2)}))} style={{width:28,height:28,borderRadius:6,background:"#0e1838",border:"none",color:"#e8d5a3",fontSize:15,cursor:"pointer"}}>−</button>
                <span style={{fontSize:15,color:"#8098d8",fontWeight:"bold",minWidth:55,textAlign:"center"}}>{np.qc} ركعات</span>
                <button onClick={()=>setNp(p=>({...p,qc:Math.min(12,p.qc+2)}))} style={{width:28,height:28,borderRadius:6,background:"#0e1838",border:"none",color:"#e8d5a3",fontSize:15,cursor:"pointer"}}>+</button>
              </div>
              <CB done={np.witr} onToggle={()=>setNp(p=>({...p,witr:!p.witr}))} icon="✨" label="صلاة الوتر" desc="الأعلى + الكافرون + الإخلاص + القنوت" color="#8098d8"/>
              <div style={{background:"#020510",borderRadius:8,padding:"7px 10px",border:"1px solid #0a1428",marginTop:4}}>
                <div style={{fontSize:10,color:"#4060a0",lineHeight:1.8}}>﴿كَانُوا قَلِيلاً مِّنَ اللَّيْلِ مَا يَهْجَعُونَ · وَبِالْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ﴾</div>
              </div>
            </div>

            {/* ── 2. صلاة الإشراق ── */}
            <div style={{background:"linear-gradient(135deg,#100800,#1e1000)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #2a1800"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#2a1800",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🌅</div>
                <div>
                  <div style={{fontSize:13,color:"#f0a830",fontWeight:"bold"}}>صلاة الإشراق</div>
                  <div style={{fontSize:10,color:"#4a3010"}}>بعد الشروق بـ15 دقيقة — الجلوس في المصلى من الفجر</div>
                </div>
              </div>
              <CB done={np.ishraq} onToggle={()=>setNp(p=>({...p,ishraq:!p.ishraq}))} icon="🌅" label="صلاة الإشراق — ركعتان" desc="تُكتب لك حجة وعمرة تامة" color="#f0a830"/>
              <div style={{background:"#0a0600",borderRadius:8,padding:"7px 10px",border:"1px solid #2a1400",marginTop:4}}>
                <div style={{fontSize:10,color:"#7a5010",lineHeight:1.8}}>«من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامة تامة تامة»</div>
              </div>
            </div>

            {/* ── 3. صلاة الضحى ── */}
            <div style={{background:"linear-gradient(135deg,#0d0900,#1a1200)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #261c00"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#1a1200",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>☀️</div>
                <div>
                  <div style={{fontSize:13,color:"#e8b030",fontWeight:"bold"}}>صلاة الضحى (صلاة الأوابين)</div>
                  <div style={{fontSize:10,color:"#3a2a00"}}>من 10:00 ص — صدقة عن 360 مفصل</div>
                </div>
              </div>
              <CB done={np.duha} onToggle={()=>setNp(p=>({...p,duha:!p.duha}))} icon="☀️" label={`صلاة الضحى — ${np.dc} ركعات`} desc="بعد ارتفاع الشمس حتى قبيل الظهر" color="#e8b030"/>
              <div style={{display:"flex",alignItems:"center",gap:9,background:"#060400",borderRadius:8,padding:"7px 10px",marginTop:5,border:"1px solid #1a1200"}}>
                <span style={{fontSize:10,color:"#4a3a10",flex:1}}>عدد الركعات (2–8)</span>
                <button onClick={()=>setNp(p=>({...p,dc:Math.max(2,p.dc-2)}))} style={{width:28,height:28,borderRadius:6,background:"#1a1200",border:"none",color:"#e8d5a3",fontSize:15,cursor:"pointer"}}>−</button>
                <span style={{fontSize:15,color:"#e8b030",fontWeight:"bold",minWidth:55,textAlign:"center"}}>{np.dc} ركعات</span>
                <button onClick={()=>setNp(p=>({...p,dc:Math.min(8,p.dc+2)}))} style={{width:28,height:28,borderRadius:6,background:"#1a1200",border:"none",color:"#e8d5a3",fontSize:15,cursor:"pointer"}}>+</button>
              </div>
            </div>

            {/* ── 4. القيلولة ── */}
            <div style={{background:"linear-gradient(135deg,#080808,#101010)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #181818"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#181818",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>😴</div>
                <div>
                  <div style={{fontSize:13,color:"#9090a8",fontWeight:"bold"}}>القيلولة — سنة</div>
                  <div style={{fontSize:10,color:"#303040"}}>11:30 ص — 20 دقيقة فقط لشحن الطاقة</div>
                </div>
              </div>
              <CB done={np.qaylula} onToggle={()=>setNp(p=>({...p,qaylula:!p.qaylula}))} icon="😴" label="القيلولة — 20 دقيقة" desc="«قيلوا فإن الشياطين لا تقيل»" color="#9090a8"/>
            </div>

            {/* ── 5. أربع قبل العصر ── */}
            <div style={{background:"linear-gradient(135deg,#120800,#1e0e00)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #2a1200"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#1e0e00",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⭐</div>
                <div>
                  <div style={{fontSize:13,color:"#d06030",fontWeight:"bold"}}>أربع ركعات قبل العصر</div>
                  <div style={{fontSize:10,color:"#4a2010"}}>نافلة — المحسن لا يتركها</div>
                </div>
              </div>
              <CB done={np.asr4} onToggle={()=>setNp(p=>({...p,asr4:!p.asr4}))} icon="⭐" label="4 ركعات قبل العصر" desc="«رحم الله امرأً صلى قبل العصر أربعاً»" color="#d06030"/>
            </div>

            {/* ── 6. صلاة التوبة + جرد الحساب ── */}
            <div style={{background:"linear-gradient(135deg,#0a0414,#120820)",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #1c1030"}}>
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <div style={{width:28,height:28,borderRadius:7,background:"#1c1030",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🪞</div>
                <div>
                  <div style={{fontSize:13,color:"#b080e0",fontWeight:"bold"}}>جرد الحساب — نهاية اليوم</div>
                  <div style={{fontSize:10,color:"#3a2060"}}>8:45 م — 10 دقائق مع النفس بصرامة</div>
                </div>
              </div>
              <CB done={np.audit} onToggle={()=>setNp(p=>({...p,audit:!p.audit}))} icon="🪞" label="جرد الحساب اليومي (Audit)" desc="هل قصّرت؟ اغتبت؟ أضعت وقتك؟ استغفر وجدد" color="#b080e0"/>
              <CB done={np.tawbah} onToggle={()=>setNp(p=>({...p,tawbah:!p.tawbah}))} icon="💜" label="صلاة التوبة" desc="ركعتان + استغفار 100 + دعاء صادق" color="#b080e0"/>
              <div style={{background:"#060210",borderRadius:8,padding:"8px 10px",border:"1px solid #160c28",marginTop:4}}>
                {["توضأ وضوءاً حسناً","صلّ ركعتين بخشوع تام","استغفر الله 100 مرة","اندم على الذنوب صادقاً من القلب","ادعُ الله بدعاء خاص بصدق"].map((s,i)=>(
                  <div key={i} style={{display:"flex",gap:7,marginBottom:4}}>
                    <div style={{width:16,height:16,borderRadius:4,background:"#1c1030",color:"#b080e0",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>{i+1}</div>
                    <div style={{fontSize:11,color:"#7070a0",lineHeight:1.6}}>{s}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── 7. ركعتان بعد الوضوء ── */}
            <div style={{background:"linear-gradient(135deg,#030d18,#06162a)",borderRadius:13,padding:12,border:"1px solid #0c1e30"}}>
              <div style={{fontSize:13,color:"#50a0c0",fontWeight:"bold",marginBottom:8}}>💧 ركعتان بعد الوضوء</div>
              <CB done={np.wudu} onToggle={()=>setNp(p=>({...p,wudu:!p.wudu}))} icon="💧" label="ركعتان بعد كل وضوء" desc="خمس مرات مع الصلوات + أي وضوء إضافي" color="#50a0c0"/>
            </div>
          </div>
        )}

        {/* ═══ FIRDAWS ═══ */}
        {tab==="firdaws"&&(
          <div>
            {/* Header */}
            <div style={{background:"linear-gradient(160deg,#0c0800,#1a1000,#0c0800)",borderRadius:16,padding:"16px 15px",marginBottom:14,border:"1px solid #3a2800",textAlign:"center",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at center top,#d4af3712 0%,transparent 70%)",pointerEvents:"none"}}/>
              <div style={{fontSize:26,marginBottom:6}}>🌟</div>
              <div style={{fontSize:18,color:"#d4af37",fontWeight:"bold",letterSpacing:1,marginBottom:5}}>الفِرْدَوْسُ الأَعْلى</div>
              <div style={{fontSize:12,color:"#8a6820",lineHeight:1.9,marginBottom:8}}>﴿إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ كَانَتْ لَهُمْ جَنَّاتُ الْفِرْدَوْسِ نُزُلًا﴾<br/><span style={{fontSize:10,color:"#5a4810"}}>سورة الكهف: 107</span></div>
              <div style={{background:"#0a0600",borderRadius:10,padding:"8px 12px",border:"1px solid #2a1a00"}}>
                <div style={{fontSize:11,color:"#7a5a10",lineHeight:1.8}}>قال ﷺ: «الجنة مائة درجة، والفردوس أعلاها درجة، ومنها تُفجَّر أنهار الجنة الأربعة، ومن فوقها يكون العرش، فإذا سألتم الله فاسألوه الفردوس»<br/><span style={{fontSize:9,color:"#4a3a08"}}>رواه البخاري</span></div>
              </div>
            </div>

            {/* صفات سورة المؤمنون */}
            <div style={{background:"linear-gradient(135deg,#060e06,#0a1608)",borderRadius:14,padding:13,marginBottom:11,border:"1px solid #182814"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                <span style={{fontSize:18}}>📗</span>
                <div>
                  <div style={{fontSize:13,color:"#60c840",fontWeight:"bold"}}>صفات وَرَثَة الفردوس — سورة المؤمنون</div>
                  <div style={{fontSize:10,color:"#2a4a20"}}>الآيات 1–11 — وصف الله بها أهل الفردوس مباشرةً</div>
                </div>
              </div>
              <div style={{background:"#030a04",borderRadius:9,padding:"9px 11px",marginBottom:10,border:"1px solid #102010"}}>
                <div style={{fontSize:13,color:"#80c860",lineHeight:2,textAlign:"center"}}>﴿قَدْ أَفْلَحَ الْمُؤْمِنُونَ﴾</div>
                <div style={{fontSize:10,color:"#2a5020",textAlign:"center"}}>ثم وصفهم الله بـ 7 صفات تُورِث الفردوس</div>
              </div>
              {[
                {num:"١",sifa:"الخشوع في الصلاة",ayah:"الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ",ref:"المؤمنون: 2",amal:"أقم الصلاة كأنك تراه — حضور القلب قبل الجسد",color:"#60c840"},
                {num:"٢",sifa:"الإعراض عن اللغو",ayah:"وَالَّذِينَ هُمْ عَنِ اللَّغْوِ مُعْرِضُونَ",ref:"المؤمنون: 3",amal:"ابتعد عن كل ما لا ينفع: كلام فارغ، سوشيال ميديا، جدال بلا فائدة",color:"#a0c860"},
                {num:"٣",sifa:"إيتاء الزكاة والصدقة",ayah:"وَالَّذِينَ هُمْ لِلزَّكَاةِ فَاعِلُونَ",ref:"المؤمنون: 4",amal:"أدِّ الزكاة المفروضة وأكثر من الصدقة الجارية",color:"#c8a840"},
                {num:"٤",sifa:"حفظ الفرج",ayah:"وَالَّذِينَ هُمْ لِفُرُوجِهِمْ حَافِظُونَ",ref:"المؤمنون: 5",amal:"غضّ البصر — ابتعد عن كل محرم — اقرأ دعاء الاستعاذة",color:"#60c880"},
                {num:"٥",sifa:"رعاية الأمانة والعهد",ayah:"وَالَّذِينَ هُمْ لِأَمَانَاتِهِمْ وَعَهْدِهِمْ رَاعُونَ",ref:"المؤمنون: 8",amal:"لا تخن أمانة — أوفِ بكل وعد — كن صادقاً في كل عقد",color:"#60a8c8"},
                {num:"٦",sifa:"المحافظة على الصلوات",ayah:"وَالَّذِينَ هُمْ عَلَى صَلَوَاتِهِمْ يُحَافِظُونَ",ref:"المؤمنون: 9",amal:"كل صلاة في وقتها بركانها وشروطها — لا تفرط أبداً",color:"#d4af37"},
              ].map((s,i)=>(
                <div key={i} style={{background:"#030a04",borderRadius:11,padding:"11px 12px",marginBottom:7,border:`1px solid ${s.color}20`}}>
                  <div style={{display:"flex",gap:9,alignItems:"flex-start",marginBottom:6}}>
                    <div style={{width:24,height:24,borderRadius:6,background:`${s.color}18`,border:`1px solid ${s.color}40`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:s.color,fontWeight:"bold",flexShrink:0}}>{s.num}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:s.color,fontWeight:"bold",marginBottom:3}}>{s.sifa}</div>
                      <div style={{fontSize:12,color:"#708860",lineHeight:1.7,marginBottom:2}}>﴿{s.ayah}﴾</div>
                      <div style={{fontSize:9,color:"#3a5028"}}>{s.ref}</div>
                    </div>
                  </div>
                  <div style={{background:"#050e06",borderRadius:8,padding:"6px 10px",border:`1px solid ${s.color}15`}}>
                    <div style={{fontSize:10,color:"#2a6020",marginBottom:1}}>التطبيق:</div>
                    <div style={{fontSize:11,color:"#507840",lineHeight:1.6}}>{s.amal}</div>
                  </div>
                </div>
              ))}
              <div style={{background:"#030a04",borderRadius:11,padding:"10px 12px",border:"1px solid #d4af3720"}}>
                <div style={{fontSize:12,color:"#d4af37",lineHeight:1.8,textAlign:"center"}}>﴿أُولَٰئِكَ هُمُ الْوَارِثُونَ · الَّذِينَ يَرِثُونَ الْفِرْدَوْسَ هُمْ فِيهَا خَالِدُونَ﴾</div>
                <div style={{fontSize:9,color:"#5a4810",textAlign:"center",marginTop:3}}>المؤمنون: 10–11</div>
              </div>
            </div>

            {/* أعمال من السنة */}
            <div style={{background:"linear-gradient(135deg,#060810,#0a1020)",borderRadius:14,padding:13,marginBottom:11,border:"1px solid #101828"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{fontSize:18}}>📜</span>
                <div>
                  <div style={{fontSize:13,color:"#8098d8",fontWeight:"bold"}}>أعمال من السنة النبوية تُورِث الفردوس</div>
                  <div style={{fontSize:10,color:"#2a3a60"}}>أحاديث صحيحة صريحة</div>
                </div>
              </div>
              {[
                {icon:"🕌",amal:"الجهاد في سبيل الله",hadith:"من آمن بالله وبرسوله وأقام الصلاة وصام رمضان كان حقاً على الله أن يُدخله الجنة جاهد في سبيل الله أو جلس في أرضه",rawi:"رواه البخاري",note:"والجهاد اليوم يشمل جهاد النفس والدعوة"},
                {icon:"🌅",amal:"الجلوس في المصلى بعد الفجر حتى الشروق",hadith:"من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامة تامة تامة",rawi:"رواه الترمذي — صحيح",note:"صلاة الإشراق — حجة وعمرة كل يوم"},
                {icon:"📿",amal:"المداومة على الأذكار بعد الصلوات",hadith:"من سبّح الله في دبر كل صلاة 33 وحمد الله 33 وكبّر الله 34 غُفرت خطاياه وإن كانت مثل زبد البحر",rawi:"رواه مسلم",note:"لا تترك التسبيحات بعد أي صلاة"},
                {icon:"🌙",amal:"قيام الليل",hadith:"عليكم بقيام الليل فإنه دأب الصالحين قبلكم، وقربة إلى ربكم، ومكفرة للسيئات، ومنهاة عن الإثم",rawi:"رواه الترمذي — حسن صحيح",note:"ولو ركعتان في الثلث الأخير"},
                {icon:"❤️",amal:"صلة الرحم",hadith:"من أحب أن يُبسط له في رزقه ويُنسأ له في أثره فليصل رحمه",rawi:"رواه البخاري ومسلم",note:"وصلة الرحم من أسباب الفوز بالجنة"},
                {icon:"🤲",amal:"الإكثار من الدعاء بالفردوس",hadith:"إذا سألتم الله فاسألوه الفردوس فإنه أعلى الجنة وأوسطها ومنه تُفجَّر أنهار الجنة",rawi:"رواه البخاري",note:"«اللهم إني أسألك الفردوس الأعلى» — قلها يومياً"},
                {icon:"😄",amal:"التبسم في وجه أخيك",hadith:"تبسمك في وجه أخيك صدقة",rawi:"رواه الترمذي — صحيح",note:"حسنة سهلة في كل لقاء"},
                {icon:"🚶",amal:"المشي إلى المساجد",hadith:"من غدا إلى المسجد أو راح أعد الله له في الجنة نزلاً كلما غدا أو راح",rawi:"رواه البخاري ومسلم",note:"كل خطوة للمسجد درجة في الجنة"},
                {icon:"📖",amal:"تعلم القرآن وتعليمه",hadith:"خيركم من تعلّم القرآن وعلّمه",rawi:"رواه البخاري",note:"اقرأ واحفظ وعلّم ولو آية"},
                {icon:"💰",amal:"الإنفاق في سبيل الله",hadith:"يُنادى من أبواب الجنة: يا عبدالله هذا خير — فمن كان من أهل الصلاة دُعي من باب الصلاة، ومن كان من أهل الصدقة دُعي من باب الصدقة",rawi:"رواه البخاري ومسلم",note:"ابحث عن بابك وأكثر منه"},
                {icon:"🤝",amal:"حسن الخلق",hadith:"إن من أحبكم إليّ وأقربكم مني مجلساً يوم القيامة أحاسنكم أخلاقاً",rawi:"رواه الترمذي — صحيح",note:"الخلق الحسن يُقرّبك من النبي ﷺ يوم القيامة"},
                {icon:"🤐",amal:"حفظ اللسان",hadith:"من يضمن لي ما بين لحييه وما بين رجليه أضمن له الجنة",rawi:"رواه البخاري",note:"كفّ لسانك عن الغيبة والنميمة والكذب"},
              ].map((a,i)=>(
                <div key={i} style={{background:"#040810",borderRadius:11,padding:"11px 12px",marginBottom:7,border:"1px solid #0c1828"}}>
                  <div style={{display:"flex",gap:9,alignItems:"flex-start",marginBottom:6}}>
                    <span style={{fontSize:20,flexShrink:0}}>{a.icon}</span>
                    <div>
                      <div style={{fontSize:13,color:"#8098d8",fontWeight:"bold"}}>{a.amal}</div>
                    </div>
                  </div>
                  <div style={{background:"#020510",borderRadius:8,padding:"7px 10px",border:"1px solid #0a1428",marginBottom:5}}>
                    <div style={{fontSize:12,color:"#607890",lineHeight:1.8}}>«{a.hadith}»</div>
                    <div style={{fontSize:9,color:"#2a3a60",marginTop:3}}>{a.rawi}</div>
                  </div>
                  <div style={{fontSize:11,color:"#3a5878",padding:"4px 8px",background:"#030810",borderRadius:6,border:"1px solid #091520"}}>{a.note}</div>
                </div>
              ))}
            </div>

            {/* صفات إضافية من القرآن */}
            <div style={{background:"linear-gradient(135deg,#0a0600,#140c00)",borderRadius:14,padding:13,marginBottom:11,border:"1px solid #201400"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{fontSize:18}}>📗</span>
                <div>
                  <div style={{fontSize:13,color:"#c89820",fontWeight:"bold"}}>صفات أخرى من القرآن</div>
                  <div style={{fontSize:10,color:"#4a3010"}}>آيات متفرقة تصف أهل الجنة الأعلى</div>
                </div>
              </div>
              {[
                {sifa:"الصبر",ayah:"﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾",ref:"الزمر: 10",amal:"اصبر على البلاء والطاعة وترك المعصية — الصبر بلا حساب"},
                {sifa:"الإنفاق في السراء والضراء",ayah:"﴿الَّذِينَ يُنفِقُونَ فِي السَّرَّاءِ وَالضَّرَّاءِ﴾",ref:"آل عمران: 134",amal:"أنفق في الرخاء والشدة — ولو درهم"},
                {sifa:"كظم الغيظ",ayah:"﴿وَالْكَاظِمِينَ الْغَيْظَ﴾",ref:"آل عمران: 134",amal:"احبس غضبك — قل أعوذ بالله — غيّر وضعك"},
                {sifa:"العفو عن الناس",ayah:"﴿وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ﴾",ref:"آل عمران: 134",amal:"اعفُ حتى عمّن ظلمك — العفو يرفع الدرجات"},
                {sifa:"الاستغفار بالأسحار",ayah:"﴿وَبِالْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ﴾",ref:"الذاريات: 18",amal:"في الثلث الأخير من الليل — استغفر قبل الفجر"},
                {sifa:"إقامة الصلاة وإيتاء الزكاة",ayah:"﴿وَأَقَامُوا الصَّلَاةَ وَآتَوُا الزَّكَاةَ﴾",ref:"البقرة: 277",amal:"الصلاة بأركانها وخشوعها — الزكاة بحسابها الصحيح"},
                {sifa:"الوفاء بالعهد",ayah:"﴿وَالَّذِينَ هُمْ بِعَهْدِهِمْ وَعَهْدِهِمْ رَاعُونَ﴾",ref:"المعارج: 32",amal:"كل وعد أمانة — لا تكسر العهد أبداً"},
              ].map((s,i)=>(
                <div key={i} style={{background:"#060400",borderRadius:10,padding:"9px 11px",marginBottom:6,border:"1px solid #1a1000"}}>
                  <div style={{fontSize:12,color:"#c89820",fontWeight:"bold",marginBottom:4}}>{s.sifa}</div>
                  <div style={{fontSize:12,color:"#807040",lineHeight:1.7,marginBottom:2}}>{s.ayah}</div>
                  <div style={{fontSize:9,color:"#4a3a10",marginBottom:5}}>{s.ref}</div>
                  <div style={{fontSize:11,color:"#806030",padding:"4px 8px",background:"#040200",borderRadius:6,border:"1px solid #141000"}}>{s.amal}</div>
                </div>
              ))}
            </div>

            {/* دعاء الفردوس */}
            <div style={{background:"linear-gradient(135deg,#0c0800,#1a1000)",borderRadius:14,padding:14,border:"1px solid #2a1800",textAlign:"center"}}>
              <div style={{fontSize:14,color:"#d4af37",fontWeight:"bold",marginBottom:8}}>🤲 دعاء الفردوس — رددها يومياً</div>
              <div style={{fontSize:15,color:"#c8a030",lineHeight:2,marginBottom:8,padding:"10px",background:"#080500",borderRadius:10,border:"1px solid #201400"}}>
                «اللهم إني أسألك الفردوس الأعلى من الجنة»
              </div>
              <div style={{fontSize:11,color:"#6a4a10",lineHeight:1.8}}>قال ﷺ: «فإذا سألتم الله فاسألوه الفردوس» — البخاري<br/>قال ﷺ: «سلوا الله الفردوس فإنها سُرّة الجنة» — صحيح</div>
            </div>
          </div>
        )}

        {/* ═══ SAWM ═══ */}
        {tab==="sawm"&&(
          <div>
            <div style={{background:"linear-gradient(135deg,#04081a,#080f24)",borderRadius:14,padding:"12px 14px",marginBottom:12,border:"1px solid #0e1838"}}>
              <div style={{fontSize:15,color:"#8098d8",fontWeight:"bold",marginBottom:4}}>🌙 الصيام — درجات ومراتب</div>
              <div style={{fontSize:11,color:"#2a3a60",lineHeight:1.7}}>قال ﷺ: «كل عمل ابن آدم له إلا الصوم فإنه لي وأنا أجزي به» — رواه البخاري</div>
              <div style={{background:"#020510",borderRadius:8,padding:"6px 10px",marginTop:6,border:"1px solid #0a1428"}}>
                <div style={{fontSize:10,color:"#4a6080"}}>المنجز اليوم: <span style={{color:"#8098d8",fontWeight:"bold"}}>{Object.values(sw).filter(Boolean).length}</span> / {SAWM_TYPES.length}</div>
                <div style={{background:"#010308",borderRadius:99,height:3,marginTop:4}}>
                  <div style={{width:`${Object.values(sw).filter(Boolean).length/SAWM_TYPES.length*100}%`,height:"100%",background:"#8098d8",borderRadius:99,transition:"width 0.4s"}}/>
                </div>
              </div>
            </div>

            {/* أسبوعي */}
            <div style={{background:"#060810",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #0c1020"}}>
              <div style={{fontSize:12,color:"#6080b0",fontWeight:"bold",marginBottom:8,padding:"3px 8px",background:"#0a1020",borderRadius:6,display:"inline-block"}}>أسبوعي</div>
              {SAWM_TYPES.filter(s=>s.freq==="أسبوعي").map(s=>(
                <div key={s.id} onClick={()=>setSw(p=>({...p,[s.id]:!p[s.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"10px 11px",marginBottom:6,background:sw[s.id]?"#0a1828":"#030810",borderRadius:11,border:`1px solid ${sw[s.id]?"#2a4a8a":"#0c1428"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${sw[s.id]?"#6080c8":"#1e3060"}`,background:sw[s.id]?"#6080c8":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {sw[s.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:16}}>{s.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:sw[s.id]?"#8098d8":"#9090b8"}}>{s.label}</div>
                    <div style={{fontSize:10,color:"#2a3a60",marginTop:1,lineHeight:1.5}}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* شهري */}
            <div style={{background:"#060810",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #0c1020"}}>
              <div style={{fontSize:12,color:"#c89820",fontWeight:"bold",marginBottom:8,padding:"3px 8px",background:"#100e04",borderRadius:6,display:"inline-block"}}>شهري — أيام البيض</div>
              <div style={{background:"#040608",borderRadius:8,padding:"7px 10px",marginBottom:8,border:"1px solid #181408"}}>
                <div style={{fontSize:11,color:"#7a6010",lineHeight:1.7}}>قال ﷺ: «صيام ثلاثة أيام من كل شهر صيام الدهر كله» — متفق عليه<br/>وهي: 13، 14، 15 من كل شهر هجري</div>
              </div>
              {SAWM_TYPES.filter(s=>s.freq==="شهري").map(s=>(
                <div key={s.id} onClick={()=>setSw(p=>({...p,[s.id]:!p[s.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"10px 11px",marginBottom:6,background:sw[s.id]?"#141002":"#030810",borderRadius:11,border:`1px solid ${sw[s.id]?"#3a2a04":"#0c1020"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${sw[s.id]?"#c89820":"#2a2008"}`,background:sw[s.id]?"#c89820":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {sw[s.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:16}}>{s.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:sw[s.id]?"#c89820":"#a09050"}}>{s.label}</div>
                    <div style={{fontSize:10,color:"#4a3a10",marginTop:1,lineHeight:1.5}}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* سنوي */}
            <div style={{background:"#060810",borderRadius:13,padding:12,border:"1px solid #0c1020"}}>
              <div style={{fontSize:12,color:"#d4af37",fontWeight:"bold",marginBottom:8,padding:"3px 8px",background:"#100c00",borderRadius:6,display:"inline-block"}}>سنوي — المواسم العظيمة</div>
              {SAWM_TYPES.filter(s=>s.freq==="سنوي").map(s=>(
                <div key={s.id} onClick={()=>setSw(p=>({...p,[s.id]:!p[s.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"10px 11px",marginBottom:6,background:sw[s.id]?"#120e00":"#030810",borderRadius:11,border:`1px solid ${sw[s.id]?"#3a2e00":"#0c1020"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${sw[s.id]?"#d4af37":"#2a2000"}`,background:sw[s.id]?"#d4af37":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {sw[s.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:16}}>{s.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:sw[s.id]?"#d4af37":"#907840"}}>{s.label}</div>
                    <div style={{fontSize:10,color:"#4a3a10",marginTop:1,lineHeight:1.5}}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ MUAMALAT ═══ */}
        {tab==="muamalat"&&(
          <div>
            <div style={{background:"linear-gradient(135deg,#0e0408,#180810)",borderRadius:14,padding:"12px 14px",marginBottom:12,border:"1px solid #280a18"}}>
              <div style={{fontSize:15,color:"#e07080",fontWeight:"bold",marginBottom:4}}>🤝 حقوق الناس والمعاملات</div>
              <div style={{fontSize:11,color:"#5a2030",lineHeight:1.7}}>قال ﷺ: «أثقل شيء في الميزان الخلق الحسن» — رواه أبو داود<br/>وقال: «إن من أحبكم إليّ أحاسنكم أخلاقاً» — رواه البخاري</div>
            </div>

            {/* بر الوالدين — مميز */}
            <div style={{background:"linear-gradient(135deg,#140408,#1e0810)",borderRadius:14,padding:13,marginBottom:10,border:"1px solid #380a18",boxShadow:"0 0 16px #e0708010"}}>
              <div style={{fontSize:13,color:"#e07080",fontWeight:"bold",marginBottom:8}}>❤️ بر الوالدين — أعظم القربات</div>
              <div style={{background:"#080204",borderRadius:9,padding:"9px 11px",marginBottom:8,border:"1px solid #280608"}}>
                <div style={{fontSize:12,color:"#c06070",lineHeight:1.8}}>﴿وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا﴾<br/><span style={{fontSize:10,color:"#5a2030"}}>الإسراء: 23</span></div>
              </div>
              {[
                {id:"du_walidayn",label:"الدعاء للوالدين",       desc:"«رب ارحمهما كما ربياني صغيراً» — يومياً"},
                {id:"khidmah",    label:"خدمتهما أو تفقد حالهما",desc:"زيارة أو اتصال أو قضاء حاجة"},
                {id:"kalimah",    label:"الكلمة الطيبة معهما",   desc:"«ولا تقل لهما أف» — أقل ما يُقال"},
              ].map(item=>(
                <div key={item.id} onClick={()=>setMu(p=>({...p,[item.id]:!p[item.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",marginBottom:5,background:mu[item.id]?"#1a0608":"#060102",borderRadius:10,border:`1px solid ${mu[item.id]?"#4a1020":"#1a0408"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${mu[item.id]?"#e07080":"#380a18"}`,background:mu[item.id]?"#e07080":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {mu[item.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <div>
                    <div style={{fontSize:12,color:mu[item.id]?"#e07080":"#c06070"}}>{item.label}</div>
                    <div style={{fontSize:10,color:"#4a1828",marginTop:1}}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* باقي المعاملات اليومية */}
            <div style={{background:"#080410",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #140820"}}>
              <div style={{fontSize:12,color:"#a060c0",fontWeight:"bold",marginBottom:8}}>عبادات يومية مع الناس</div>
              {MUAMALAT_DAILY.map(item=>(
                <div key={item.id} onClick={()=>setMu(p=>({...p,[item.id]:!p[item.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",marginBottom:5,background:mu[item.id]?`${item.color}10`:"#030208",borderRadius:10,border:`1px solid ${mu[item.id]?item.color+"30":"#100818"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${mu[item.id]?item.color:"#2a1040"}`,background:mu[item.id]?item.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {mu[item.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:15}}>{item.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,color:mu[item.id]?item.color:"#9080a8"}}>{item.label}</div>
                    <div style={{fontSize:10,color:"#3a2850",marginTop:1}}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* أسبوعي */}
            <div style={{background:"#080410",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #140820"}}>
              <div style={{fontSize:12,color:"#c89820",fontWeight:"bold",marginBottom:8,padding:"3px 8px",background:"#100c04",borderRadius:6,display:"inline-block"}}>أسبوعي</div>
              {MUAMALAT_WEEKLY.map(item=>(
                <div key={item.id} onClick={()=>setMu(p=>({...p,[item.id]:!p[item.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",marginBottom:5,background:mu[item.id]?"#141002":"#030208",borderRadius:10,border:`1px solid ${mu[item.id]?"#3a2a04":"#100818"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${mu[item.id]?"#c89820":"#2a2008"}`,background:mu[item.id]?"#c89820":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {mu[item.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:15}}>{item.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,color:mu[item.id]?"#c89820":"#908040"}}>{item.label}</div>
                    <div style={{fontSize:10,color:"#3a2808",marginTop:1}}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* الزكاة */}
            <div style={{background:"linear-gradient(135deg,#0a0800,#140e00)",borderRadius:13,padding:13,border:"1px solid #201800"}}>
              <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold",marginBottom:8}}>💎 الزكاة — ركن الإسلام</div>
              <div style={{background:"#060400",borderRadius:9,padding:"9px 11px",border:"1px solid #1e1400"}}>
                <div style={{fontSize:12,color:"#907820",lineHeight:1.8}}>﴿وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ﴾ — البقرة: 43<br/>النصاب: 85 جراماً من الذهب أو ما يعادلها<br/>المقدار: 2.5% من المال الذي مرّ عليه حول<br/>وقتها: عند حلول الحول الهجري</div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ QALB ═══ */}
        {tab==="qalb"&&(
          <div>
            <div style={{background:"linear-gradient(135deg,#080410,#0e0820)",borderRadius:14,padding:"12px 14px",marginBottom:12,border:"1px solid #180a30"}}>
              <div style={{fontSize:15,color:"#b080e0",fontWeight:"bold",marginBottom:4}}>💜 مراقبة القلب</div>
              <div style={{fontSize:11,color:"#3a2060",lineHeight:1.7}}>قال ﷺ: «ألا وإن في الجسد مضغة إذا صلحت صلح الجسد كله وإذا فسدت فسد الجسد كله ألا وهي القلب» — متفق عليه</div>
            </div>

            {/* الأعمال اليومية للقلب */}
            <div style={{background:"#060410",borderRadius:13,padding:12,marginBottom:10,border:"1px solid #100820"}}>
              <div style={{fontSize:12,color:"#b080e0",fontWeight:"bold",marginBottom:8}}>عمل القلب اليومي</div>
              {QALB_DAILY.map(item=>(
                <div key={item.id} onClick={()=>setQl(p=>({...p,[item.id]:!p[item.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"10px 11px",marginBottom:6,background:ql[item.id]?"#120a20":"#030208",borderRadius:11,border:`1px solid ${ql[item.id]?"#3a1a60":"#10081c"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${ql[item.id]?"#b080e0":"#2a1050"}`,background:ql[item.id]?"#b080e0":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {ql[item.id]&&<span style={{color:"#020810",fontSize:11,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:15}}>{item.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:ql[item.id]?"#b080e0":"#9070c0"}}>{item.label}</div>
                    <div style={{fontSize:10,color:"#3a2060",marginTop:1}}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* أمراض القلب */}
            <div style={{background:"#060410",borderRadius:13,padding:12,border:"1px solid #100820"}}>
              <div style={{fontSize:12,color:"#e07060",fontWeight:"bold",marginBottom:4}}>⚠️ أمراض القلب — فاحص نفسك</div>
              <div style={{fontSize:10,color:"#4a2030",marginBottom:10,lineHeight:1.6}}>راجع نفسك يومياً — هل وقعت في شيء منها؟ اضغط لتسجيل المراجعة والعلاج</div>
              {QALB_AMRAD.map(item=>(
                <div key={item.id} style={{background:"#040208",borderRadius:12,padding:"11px 12px",marginBottom:7,border:`1px solid ${ql[item.id]?"#1a4018":"#180810"}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <span style={{fontSize:16}}>{item.icon}</span>
                      <span style={{fontSize:13,color:"#e07060",fontWeight:"bold"}}>{item.label}</span>
                    </div>
                    <button onClick={()=>setQl(p=>({...p,[item.id]:!p[item.id]}))}
                      style={{padding:"4px 10px",borderRadius:7,border:`1px solid ${ql[item.id]?"#2a6020":"#3a1010"}`,background:ql[item.id]?"#0c2010":"#100408",color:ql[item.id]?"#60c840":"#e07060",cursor:"pointer",fontSize:10}}>
                      {ql[item.id]?"راجعت ✓":"راجع"}
                    </button>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                    <div style={{background:"#0e0408",borderRadius:7,padding:"6px 8px",border:"1px solid #200810"}}>
                      <div style={{fontSize:9,color:"#8a3030",marginBottom:2}}>الداء:</div>
                      <div style={{fontSize:11,color:"#a04040",lineHeight:1.5}}>{item.bad}</div>
                    </div>
                    <div style={{background:"#040e08",borderRadius:7,padding:"6px 8px",border:"1px solid #0a2010"}}>
                      <div style={{fontSize:9,color:"#308a30",marginBottom:2}}>الدواء:</div>
                      <div style={{fontSize:11,color:"#50a050",lineHeight:1.5}}>{item.cure}</div>
                    </div>
                  </div>
                </div>
              ))}
              {/* قاعدة ذهبية */}
              <div style={{background:"linear-gradient(135deg,#100c00,#1a1400)",borderRadius:11,padding:"11px 13px",marginTop:4,border:"1px solid #2a2000"}}>
                <div style={{fontSize:12,color:"#d4af37",fontWeight:"bold",marginBottom:5}}>💡 القاعدة الذهبية</div>
                <div style={{fontSize:12,color:"#907820",lineHeight:1.9}}>الاستمرار على القليل أحب إلى الله من الكثير المنقطع.<br/>ركّز على <span style={{color:"#d4af37"}}>الإتقان والإخلاص</span> فيما تعمله أكثر من الزيادة.<br/>العمل بلا إخلاص كالبناء على رمل.</div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ DEATH PREP ═══ */}
        {tab==="death"&&(
          <div>
            <div style={{background:"linear-gradient(135deg,#04100a,#081808)",borderRadius:13,padding:12,marginBottom:11,border:"1px solid #10200e"}}>
              <div style={{fontSize:14,color:"#60a840",fontWeight:"bold",marginBottom:4}}>🌿 الاستعداد للموت كل يوم</div>
              <div style={{fontSize:12,color:"#305028",lineHeight:1.8}}>«عِش كأنك ستموت غدًا في عبادتك، وكأنك ستعيش مئة سنة في إتقان عملك وبنائك»</div>
            </div>
            {dp.map(item=>(<CB key={item.id} done={item.done} onToggle={()=>setDp(p=>p.map(d=>d.id===item.id?{...d,done:!d.done}:d))} icon={item.icon} label={item.label} desc={item.desc} color="#60a840"/>))}

            {/* WEEKLY TASKS */}
            <div style={{background:"#04100a",borderRadius:12,padding:12,marginTop:11,border:"1px solid #10200e"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:13,color:"#60a840",fontWeight:"bold"}}>📅 الخطة الأسبوعية</div>
                <div style={{fontSize:11,color:"#3a6a28"}}>{Object.values(wt).filter(Boolean).length}/{WEEKLY_TASKS.length} ✓</div>
              </div>
              {/* progress bar */}
              <div style={{background:"#020810",borderRadius:99,height:4,marginBottom:10}}>
                <div style={{width:`${Object.values(wt).filter(Boolean).length/WEEKLY_TASKS.length*100}%`,height:"100%",background:"linear-gradient(90deg,#3a8a20,#60c840)",borderRadius:99,transition:"width 0.4s"}}/>
              </div>
              {/* group by day */}
              {[
                {dayLabel:"الاثنين",     color:"#4a9860", tasks:WEEKLY_TASKS.filter(t=>t.day==="الاثنين")},
                {dayLabel:"الخميس",      color:"#4a9860", tasks:WEEKLY_TASKS.filter(t=>t.day==="الخميس")},
                {dayLabel:"الجمعة",      color:"#c89820", tasks:WEEKLY_TASKS.filter(t=>t.day==="الجمعة")},
                {dayLabel:"أي يوم",      color:"#4a7090", tasks:WEEKLY_TASKS.filter(t=>t.day==="أي يوم")},
                {dayLabel:"يوم محدد",    color:"#7a5090", tasks:WEEKLY_TASKS.filter(t=>t.day==="يوم محدد")},
                {dayLabel:"آخر الأسبوع",color:"#905030", tasks:WEEKLY_TASKS.filter(t=>t.day==="آخر الأسبوع")},
              ].map(group=>group.tasks.length===0?null:(
                <div key={group.dayLabel} style={{marginBottom:8}}>
                  <div style={{fontSize:11,color:group.color,fontWeight:"bold",marginBottom:5,padding:"3px 8px",background:`${group.color}15`,borderRadius:6,display:"inline-block"}}>{group.dayLabel}</div>
                  {group.tasks.map(task=>(
                    <div key={task.id} onClick={()=>setWt(p=>({...p,[task.id]:!p[task.id]}))}
                      style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",marginBottom:5,background:wt[task.id]?`${group.color}15`:"#030a0a",borderRadius:10,border:`1px solid ${wt[task.id]?group.color+"40":"#10200e"}`,cursor:"pointer",transition:"all 0.18s"}}>
                      <div style={{width:20,height:20,borderRadius:5,border:`2px solid ${wt[task.id]?group.color:"#1e3a18"}`,background:wt[task.id]?group.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {wt[task.id]&&<span style={{color:"#030a0a",fontSize:11,fontWeight:"bold"}}>✓</span>}
                      </div>
                      <span style={{fontSize:14}}>{task.icon}</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,color:wt[task.id]?group.color:"#90a880",lineHeight:1.4}}>{task.label}</div>
                        <div style={{fontSize:10,color:"#2a4a20",marginTop:1}}>{task.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* MONTHLY TASKS */}
            <div style={{background:"#04100a",borderRadius:12,padding:12,marginTop:8,border:"1px solid #10200e"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:13,color:"#60a840",fontWeight:"bold"}}>🗓️ الخطة الشهرية</div>
                <div style={{fontSize:11,color:"#3a6a28"}}>{Object.values(mt).filter(Boolean).length}/{MONTHLY_TASKS.length} ✓</div>
              </div>
              <div style={{background:"#020810",borderRadius:99,height:4,marginBottom:10}}>
                <div style={{width:`${Object.values(mt).filter(Boolean).length/MONTHLY_TASKS.length*100}%`,height:"100%",background:"linear-gradient(90deg,#3a8a20,#60c840)",borderRadius:99,transition:"width 0.4s"}}/>
              </div>
              {MONTHLY_TASKS.map(task=>(
                <div key={task.id} onClick={()=>setMt(p=>({...p,[task.id]:!p[task.id]}))}
                  style={{display:"flex",alignItems:"center",gap:9,padding:"10px 11px",marginBottom:6,background:mt[task.id]?"#0c2010":"#030a0a",borderRadius:11,border:`1px solid ${mt[task.id]?"#2a6a20":"#10200e"}`,cursor:"pointer",transition:"all 0.18s"}}>
                  <div style={{width:21,height:21,borderRadius:6,border:`2px solid ${mt[task.id]?"#50a030":"#1e3a18"}`,background:mt[task.id]?"#50a030":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {mt[task.id]&&<span style={{color:"#030a0a",fontSize:12,fontWeight:"bold"}}>✓</span>}
                  </div>
                  <span style={{fontSize:15}}>{task.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:12,color:mt[task.id]?"#60c840":"#80a070",lineHeight:1.4}}>{task.label}</div>
                    <div style={{fontSize:10,color:"#2a4a20",marginTop:1}}>{task.desc}</div>
                  </div>
                </div>
              ))}
              {Object.values(mt).every(Boolean)&&(
                <div style={{textAlign:"center",padding:"10px",fontSize:13,color:"#60c840",background:"#0c2010",borderRadius:10,border:"1px solid #2a6a20",marginTop:4}}>
                  🎉 أكملت الخطة الشهرية كاملة!
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ SCHEDULE ═══ */}
        {tab==="schedule"&&(
          <div>
            <div style={{background:"linear-gradient(135deg,#0a0a14,#101020)",borderRadius:14,padding:"12px 14px",marginBottom:14,border:"1px solid #181830"}}>
              <div style={{fontSize:15,color:"#d4af37",fontWeight:"bold",marginBottom:4}}>⚔️ النظام اليومي المحصّن</div>
              <div style={{fontSize:11,color:"#2a3a50",lineHeight:1.7}}>مصمم ليكون قاسياً على النفس الأمارة، مريحاً للروح المطمئنة.<br/>لا يقبل التهاون — الخطأ يعني كسر السلسلة.</div>
            </div>
            {[
              {
                num:"١", time:"2:30 ص", phase:"المعركة الصامتة", color:"#8098d8", bg:"#04081a",
                items:[
                  {t:"2:30 ص",txt:"الاستيقاظ الصارم — لا Snooze",sub:"قف فوراً"},
                  {t:"2:45 ص",txt:"التهجد والوتر",sub:"هذا هو وقت بناء الإحسان"},
                  {t:"3:15 ص",txt:"الاستغفار بالأسحار",sub:"«وبالأسحار هم يستغفرون»"},
                ]
              },
              {
                num:"٢", time:"3:29 ص", phase:"التأسيس والحصانة", color:"#4A90A4", bg:"#030d18",
                items:[
                  {t:"3:29 ص",txt:"أذان الفجر — ترديد + دعاء",sub:""},
                  {t:"3:35 ص",txt:"ركعتا الفجر (السنة الراتبة)",sub:"«خير من الدنيا وما فيها»"},
                  {t:"",txt:"صلاة الفجر في المسجد",sub:"لا نقاش في هذا"},
                  {t:"بعد الفجر",txt:"الجلوس حتى الشروق",sub:"أذكار الصباح كاملة + ورد قرآني"},
                  {t:"5:17 ص",txt:"صلاة الإشراق — ركعتان",sub:"حجة وعمرة تامة"},
                ]
              },
              {
                num:"٣", time:"5:20 ص", phase:"ميدان العمل والإنتاج", color:"#5fc97a", bg:"#030e08",
                items:[
                  {t:"5:20 ص",txt:"العمل والإنتاج بأعلى معيار",sub:"الإتقان عبادة — النية كفاية النفس وخدمة الأمة"},
                  {t:"10:00 ص",txt:"صلاة الضحى 2–8 ركعات",sub:"صدقة عن 360 مفصل في جسمك"},
                ]
              },
              {
                num:"٤", time:"11:53 ص", phase:"نقطة التفتيش — الظهر", color:"#E8A020", bg:"#100800",
                items:[
                  {t:"11:30 ص",txt:"القيلولة — 20 دقيقة",sub:"سنة نبوية لشحن الطاقة"},
                  {t:"11:53 ص",txt:"أذان الظهر + الوضوء الفوري",sub:""},
                  {t:"",txt:"4 ركعات قبل الظهر",sub:"السنة الراتبة القبلية"},
                  {t:"",txt:"صلاة الظهر في المسجد",sub:""},
                  {t:"",txt:"ركعتان بعد الظهر",sub:"السنة الراتبة البعدية"},
                ]
              },
              {
                num:"٥", time:"3:26 م", phase:"نقطة التفتيش — العصر", color:"#D47A2A", bg:"#120800",
                items:[
                  {t:"3:26 م",txt:"أذان العصر",sub:""},
                  {t:"",txt:"4 ركعات قبل العصر",sub:"«رحم الله امرأً صلى قبل العصر أربعاً»"},
                  {t:"",txt:"صلاة العصر في المسجد",sub:""},
                  {t:"بعد العصر",txt:"أذكار المساء كاملة",sub:"أنهها قبل غروب الشمس"},
                ]
              },
              {
                num:"٦", time:"6:44 م", phase:"إغلاق النهار — المغرب", color:"#C0522A", bg:"#140600",
                items:[
                  {t:"6:44 م",txt:"أذان المغرب + ترديد + دعاء",sub:""},
                  {t:"",txt:"صلاة المغرب في المسجد",sub:""},
                  {t:"",txt:"ركعتان بعد المغرب",sub:"السنة الراتبة البعدية"},
                ]
              },
              {
                num:"٧", time:"8:14 م", phase:"جرد الحسابات — العشاء", color:"#6A80B0", bg:"#060812",
                items:[
                  {t:"8:14 م",txt:"أذان العشاء",sub:""},
                  {t:"",txt:"صلاة العشاء في المسجد",sub:""},
                  {t:"",txt:"ركعتان بعد العشاء",sub:"السنة الراتبة البعدية"},
                  {t:"8:45 م",txt:"جرد الحساب اليومي — 10 دقائق",sub:"هل قصّرت؟ اغتبت؟ أضعت وقتك؟"},
                  {t:"9:00 م",txt:"أذكار النوم + النوم المبكر",sub:"النوم استعداد لمعركة الغد — على طهارة"},
                ]
              },
            ].map((phase,pi)=>(
              <div key={pi} style={{background:`linear-gradient(135deg,${phase.bg},#020810)`,borderRadius:13,marginBottom:10,border:`1px solid ${phase.color}25`,overflow:"hidden"}}>
                {/* phase header */}
                <div style={{padding:"10px 14px",display:"flex",alignItems:"center",gap:10,borderBottom:`1px solid ${phase.color}20`}}>
                  <div style={{width:26,height:26,borderRadius:7,background:`${phase.color}20`,border:`1px solid ${phase.color}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:phase.color,fontWeight:"bold"}}>{phase.num}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:phase.color,fontWeight:"bold"}}>{phase.phase}</div>
                    <div style={{fontSize:10,color:`${phase.color}80`}}>{phase.time}</div>
                  </div>
                </div>
                {/* items */}
                <div style={{padding:"8px 14px 10px"}}>
                  {phase.items.map((item,ii)=>(
                    <div key={ii} style={{display:"flex",gap:9,marginBottom:7,alignItems:"flex-start"}}>
                      <div style={{minWidth:52,fontSize:9,color:`${phase.color}70`,marginTop:2,textAlign:"right",lineHeight:1.4}}>{item.t}</div>
                      <div style={{width:1,background:`${phase.color}20`,alignSelf:"stretch",marginTop:4,flexShrink:0}}/>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,color:"#a0b0c8",lineHeight:1.5}}>{item.txt}</div>
                        {item.sub&&<div style={{fontSize:10,color:"#2a4050",marginTop:1}}>{item.sub}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {/* 12 rawatib summary */}
            <div style={{background:"linear-gradient(135deg,#100800,#1e1200)",borderRadius:13,padding:13,border:"1px solid #2a1800"}}>
              <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold",marginBottom:10}}>⭐ السنن الرواتب — 12 ركعة بيت في الجنة</div>
              {[
                {t:"ركعتان",when:"قبل الفجر"},
                {t:"4 ركعات",when:"قبل الظهر"},
                {t:"ركعتان",when:"بعد الظهر"},
                {t:"ركعتان",when:"بعد المغرب"},
                {t:"ركعتان",when:"بعد العشاء"},
              ].map((r,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:i<4?"1px solid #1e1000":"none"}}>
                  <span style={{fontSize:12,color:"#c89820",fontWeight:"bold"}}>{r.t}</span>
                  <span style={{fontSize:12,color:"#7a5020"}}>{r.when}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ STATS ═══ */}
        {tab==="stats"&&(
          <div>
            <div style={{display:"flex",gap:6,marginBottom:12}}>
              {[{id:"dhikr",label:"📿 الأذكار"},{id:"prayers",label:"🕌 الصلوات"},{id:"weekly",label:"📅 الأسبوع"},{id:"monthly",label:"🗓️ الشهر"}].map(v=>(
                <button key={v.id} onClick={()=>setStatsView(v.id)} style={{flex:1,padding:"7px 3px",borderRadius:9,border:`1px solid ${statsView===v.id?"#d4af37":"#0c1826"}`,background:statsView===v.id?"#14100a":"#040b16",color:statsView===v.id?"#d4af37":"#3a5870",cursor:"pointer",fontSize:10}}>{v.label}</button>
              ))}
            </div>

            {statsView==="dhikr"&&(
              <div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,marginBottom:10,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:14,color:"#d4af37",fontWeight:"bold",marginBottom:4}}>📿 الأذكار الكبيرة — اليوم</div>
                  <div style={{fontSize:11,color:"#2a4060",marginBottom:12}}>الهدف الكلي: {targetDhikr.toLocaleString()} · المنجز: {totalDhikr.toLocaleString()}</div>
                  {BIG_DHIKR.map(d=>(
                    <div key={d.id} style={{background:"#040b16",borderRadius:10,padding:"10px 12px",marginBottom:8,border:`1px solid ${dhikr[d.id]>=d.target?d.color+"30":"#0c1826"}`}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                        <span style={{fontSize:12,color:d.color,fontWeight:"bold"}}>{d.short}</span>
                        <span style={{fontSize:12,color:dhikr[d.id]>=d.target?"#5fc97a":d.color,fontWeight:"bold"}}>{dhikr[d.id].toLocaleString()}<span style={{fontSize:10,color:"#2a4060"}}>/{d.target.toLocaleString()}</span></span>
                      </div>
                      <div style={{background:"#020810",borderRadius:99,height:5}}>
                        <div style={{width:`${Math.min(100,dhikr[d.id]/d.target*100)}%`,height:"100%",background:dhikr[d.id]>=d.target?`linear-gradient(90deg,${d.color},#5fc97a)`:d.color,borderRadius:99,transition:"width 0.3s"}}/>
                      </div>
                      <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                        <span style={{fontSize:9,color:"#2a4060"}}>{Math.round(dhikr[d.id]/d.target*100)}% من الهدف</span>
                        {dhikr[d.id]>=d.target&&<span style={{fontSize:9,color:"#5fc97a"}}>✓ مكتمل</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {statsView==="prayers"&&(
              <div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,marginBottom:10,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:14,color:"#d4af37",fontWeight:"bold",marginBottom:12}}>🕌 إحصاء الصلوات</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                    {[
                      {label:"الفرائض",val:PRAYERS.filter(p=>ps[p.id].fardh).length,max:5,color:"#d4af37"},
                      {label:"السنن الرواتب",val:doneRaw,max:totalRaw,color:"#e8b030"},
                      {label:"أذكار الصباح",val:ma.filter(a=>a.done).length,max:ma.length,color:"#5fc97a"},
                      {label:"أذكار المساء",val:ea.filter(a=>a.done).length,max:ea.length,color:"#80b0e0"},
                      {label:"تحية المسجد",val:PRAYERS.filter(p=>ps[p.id].tahiyyah).length,max:5,color:"#60b880"},
                      {label:"قراءة القرآن",val:PRAYERS.filter(p=>ps[p.id].quran).length,max:5,color:"#d4af37"},
                    ].map((s,i)=>(
                      <div key={i} style={{background:"#040b16",borderRadius:10,padding:"9px 10px",border:"1px solid #0c1826"}}>
                        <div style={{fontSize:10,color:"#3a5870",marginBottom:4}}>{s.label}</div>
                        <div style={{fontSize:20,fontWeight:"bold",color:s.color,lineHeight:1}}>{s.val}<span style={{fontSize:10,color:"#2a4060"}}>/{s.max}</span></div>
                        <div style={{background:"#020810",borderRadius:99,height:3,marginTop:5}}>
                          <div style={{width:`${s.val/s.max*100}%`,height:"100%",background:s.color,borderRadius:99}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Bar label="الاستغفار بالأسحار" val={np.sahar?1:0} max={1} color="#8098d8"/>
                  <Bar label="التهجد" val={np.tahajjud?1:0} max={1} color="#8098d8"/>
                  <Bar label="صلاة الوتر" val={np.witr?1:0} max={1} color="#9090d0"/>
                  <Bar label="صلاة الإشراق" val={np.ishraq?1:0} max={1} color="#f0a830"/>
                  <Bar label="صلاة الضحى" val={np.duha?1:0} max={1} color="#e8b030"/>
                  <Bar label="القيلولة" val={np.qaylula?1:0} max={1} color="#9090a8"/>
                  <Bar label="4 ركعات قبل العصر" val={np.asr4?1:0} max={1} color="#d06030"/>
                  <Bar label="جرد الحساب اليومي" val={np.audit?1:0} max={1} color="#b080e0"/>
                  <Bar label="صلاة التوبة" val={np.tawbah?1:0} max={1} color="#b080e0"/>
                  <Bar label="الاستعداد للموت" val={dp.filter(d=>d.done).length} max={dp.length} color="#60a840"/>
                </div>
              </div>
            )}

            {statsView==="weekly"&&(
              <div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,marginBottom:10,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:14,color:"#d4af37",fontWeight:"bold",marginBottom:10}}>📅 تتبع الأذكار أسبوعياً</div>
                  <div style={{fontSize:11,color:"#2a4060",marginBottom:10,padding:"6px 9px",background:"#040b16",borderRadius:8,border:"1px solid #0c1826",lineHeight:1.6}}>
                    📊 افتح التطبيق يومياً ليتراكم الإحصاء. البيانات تُحفظ تلقائياً.
                  </div>
                  {BIG_DHIKR.map(d=>{
                    const wTotal=getWeeklyDhikr(d.id)+dhikr[d.id];
                    const wTarget=d.target*7;
                    return (
                      <div key={d.id} style={{background:"#040b16",borderRadius:10,padding:"10px 12px",marginBottom:8,border:`1px solid ${d.color}20`}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                          <span style={{fontSize:12,color:d.color,fontWeight:"bold"}}>{d.short}</span>
                          <span style={{fontSize:11,color:d.color}}>{wTotal.toLocaleString()}<span style={{color:"#2a4060"}}>/{wTarget.toLocaleString()}</span></span>
                        </div>
                        <div style={{background:"#020810",borderRadius:99,height:5,marginBottom:4}}>
                          <div style={{width:`${Math.min(100,wTotal/wTarget*100)}%`,height:"100%",background:d.color,borderRadius:99}}/>
                        </div>
                        <div style={{display:"flex",justifyContent:"space-between"}}>
                          <span style={{fontSize:9,color:"#2a4060"}}>{Math.round(wTotal/wTarget*100)}% من هدف الأسبوع ({wTarget.toLocaleString()})</span>
                          <span style={{fontSize:9,color:"#4a6080"}}>يومياً: {d.target.toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold",marginBottom:10}}>🌙 النوافل أسبوعياً</div>
                  {[
                    {label:"الاستغفار بالأسحار",target:7,done:np.sahar?1:0,color:"#8098d8"},
                    {label:"التهجد",target:7,done:np.tahajjud?1:0,color:"#8098d8"},
                    {label:"صلاة الوتر",target:7,done:np.witr?1:0,color:"#9090d0"},
                    {label:"صلاة الإشراق",target:7,done:np.ishraq?1:0,color:"#f0a830"},
                    {label:"صلاة الضحى",target:7,done:np.duha?1:0,color:"#e8b030"},
                    {label:"القيلولة",target:7,done:np.qaylula?1:0,color:"#9090a8"},
                    {label:"4 ركعات قبل العصر",target:7,done:np.asr4?1:0,color:"#d06030"},
                    {label:"جرد الحساب",target:7,done:np.audit?1:0,color:"#b080e0"},
                    {label:"السنن الرواتب",target:totalRaw,done:doneRaw,color:"#c89820"},
                  ].map((s,i)=>(<Bar key={i} label={s.label} val={s.done} max={s.target} color={s.color} sub={`هدف الأسبوع: ${s.target*7}`}/>))}
                </div>
              </div>
            )}

            {statsView==="monthly"&&(
              <div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,marginBottom:10,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:14,color:"#d4af37",fontWeight:"bold",marginBottom:10}}>🗓️ تتبع الأذكار شهرياً — {new Date().toLocaleDateString("ar-SA",{month:"long",year:"numeric"})}</div>
                  {BIG_DHIKR.map(d=>{
                    const mTotal=getMonthlyDhikr(d.id)+dhikr[d.id];
                    const mTarget=d.target*30;
                    return (
                      <div key={d.id} style={{background:"#040b16",borderRadius:10,padding:"10px 12px",marginBottom:8,border:`1px solid ${d.color}20`}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                          <span style={{fontSize:12,color:d.color,fontWeight:"bold"}}>{d.short}</span>
                          <span style={{fontSize:11,color:d.color}}>{mTotal.toLocaleString()}<span style={{color:"#2a4060"}}>/{mTarget.toLocaleString()}</span></span>
                        </div>
                        <div style={{background:"#020810",borderRadius:99,height:5,marginBottom:4}}>
                          <div style={{width:`${Math.min(100,mTotal/mTarget*100)}%`,height:"100%",background:d.color,borderRadius:99}}/>
                        </div>
                        <div style={{fontSize:9,color:"#2a4060"}}>{Math.round(mTotal/mTarget*100)}% من هدف الشهر ({mTarget.toLocaleString()} مرة)</div>
                      </div>
                    );
                  })}
                </div>
                <div style={{background:"#080f1e",borderRadius:13,padding:14,border:"1px solid #0c1826"}}>
                  <div style={{fontSize:13,color:"#d4af37",fontWeight:"bold",marginBottom:8}}>📋 الخطة الشهرية</div>
                  {MONTHLY_TASKS.map((task,i)=>(
                    <div key={i} style={{display:"flex",gap:8,padding:"7px 0",borderBottom:i<MONTHLY_TASKS.length-1?"1px solid #0c1826":"none",alignItems:"center"}}>
                      <span style={{fontSize:14}}>{task.icon}</span>
                      <div style={{flex:1}}>
                        <span style={{fontSize:12,color:mt[task.id]?"#60c840":"#607858",lineHeight:1.7}}>{task.label}</span>
                        {mt[task.id]&&<span style={{fontSize:10,color:"#3a8a20",marginRight:6}}> ✓</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ KNOWLEDGE ═══ */}
        {tab==="knowledge"&&(
          <div>
            {KNOWLEDGE.map((item,idx)=>(
              <div key={idx} style={{background:"#070e1c",borderRadius:11,marginBottom:7,border:"1px solid #0c1826",overflow:"hidden"}}>
                <div onClick={()=>setXk(xk===idx?null:idx)} style={{padding:"11px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:16}}>📗</span>
                    <span style={{fontSize:13,color:"#d4af37",fontWeight:"bold"}}>{item.topic}</span>
                  </div>
                  <span style={{color:"#1e3050",fontSize:10}}>{xk===idx?"▲":"▼"}</span>
                </div>
                {xk===idx&&(
                  <div style={{padding:"0 12px 11px",borderTop:"1px solid #0c1826",paddingTop:8}}>
                    <p style={{fontSize:12.5,color:"#9aacbe",lineHeight:1.9,margin:0,whiteSpace:"pre-line"}}>{item.text}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ATHAN MODAL */}
      {athan&&(
        <div style={{position:"fixed",inset:0,background:"#00000085",display:"flex",alignItems:"flex-end",zIndex:200}} onClick={()=>setAthan(null)}>
          <div style={{background:"#070e1c",borderRadius:"16px 16px 0 0",padding:18,width:"100%",maxWidth:480,margin:"0 auto",border:"1px solid #0c1826"}} onClick={e=>e.stopPropagation()}>
            <div style={{fontSize:15,color:"#d4af37",fontWeight:"bold",marginBottom:12}}>📢 ترديد الأذان — {PRAYERS.find(p=>p.id===athan)?.name}</div>
            {ATHAN_STEPS.map((step,i)=>(
              <div key={i} style={{display:"flex",gap:7,marginBottom:8}}>
                <div style={{width:19,height:19,borderRadius:5,background:"#0e1a2e",color:"#d4af37",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</div>
                <div style={{fontSize:12,color:"#909eb8",lineHeight:1.7}}>{step}</div>
              </div>
            ))}
            <div style={{display:"flex",gap:7,marginTop:12}}>
              <button onClick={()=>{setPs(prev=>({...prev,[athan]:{...prev[athan],athan:true}}));setAthan(null);}} style={{flex:1,padding:"10px",background:"#0c1e12",border:"1px solid #1a3a20",borderRadius:9,color:"#5fc97a",cursor:"pointer",fontSize:13}}>✓ تم الترديد</button>
              <button onClick={()=>setAthan(null)} style={{padding:"10px 13px",background:"#060e1c",border:"1px solid #0c1826",borderRadius:9,color:"#3a5870",cursor:"pointer"}}>إغلاق</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
