import { NextResponse } from 'next/server';
import { school } from '@/lib/school';

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const ipBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipBuckets.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    ipBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

const cleanEnv = (v) => (v || '').trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');

async function fetchVerifiedLiveContext() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ''
  )
    .trim()
    .replace(/^['"]|['"]$/g, '');
  if (!url || !key || url.includes('placeholder.supabase.co')) {
    return { news: [], faculty: [] };
  }

  try {
    const [newsRes, facRes] = await Promise.all([
      fetch(`${url}/rest/v1/news?select=title,title_ne,kind,date&order=date.desc&limit=4`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: 'no-store',
      }),
      fetch(`${url}/rest/v1/faculty?select=name,name_ne,role,role_ne,subject,subject_ne&order=sort.asc&limit=8`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: 'no-store',
      }),
    ]);
    const news = newsRes.ok ? await newsRes.json() : [];
    const faculty = facRes.ok ? await facRes.json() : [];
    return {
      news: Array.isArray(news) ? news : [],
      faculty: Array.isArray(faculty) ? faculty : [],
    };
  } catch {
    return { news: [], faculty: [] };
  }
}

function ruleBasedReply(question, lang, live) {
  const q = question.toLowerCase();
  const isNe = lang === 'ne' || /[\u0900-\u097F]/.test(question);

  // Admissions & Documents
  if (/(admis|enroll|apply|form|document|certificate|birth|transfer|भर्ना|कागजात|आवेदन|जन्मदर्ता)/i.test(q)) {
    if (/(doc|cert|birth|transfer|paper|कागजात|जन्मदर्ता|प्रमाणपत्र)/i.test(q)) {
      return isNe
        ? 'भर्नाका लागि आवश्यक कागजातहरू:\n1. स्थानीय तहको जन्मदर्ता प्रमाणपत्र प्रतिलिपि\n2. विद्यार्थीको २ प्रति पासपोर्ट साइज फोटो\n3. अघिल्लो कक्षाको लब्धाङ्क पत्र (Marksheet) वा स्थानान्तरण प्रमाणपत्र (TC)\n4. अभिभावकको नेपाली नागरिकता प्रतिलिपि\n\nथप सहायताका लागि वेबसाइटको /enquiry पेजबाट फारम पठाउन वा विद्यालय कार्यालयमा सम्पर्क गर्न सक्नुहुन्छ।'
        : 'Required documents for admission:\n1. Official Birth Registration Certificate copy\n2. Two recent passport-sized photographs of the student\n3. Previous class marksheet or Transfer Certificate (TC)\n4. Guardian Nepali Citizenship copy\n\nYou can submit an online enquiry on the /enquiry page or visit the school office during working hours.';
    }
    return isNe
      ? `श्री रंगीलाल माध्यमिक विद्यालयमा कक्षा १ देखि १० सम्म भर्ना खुला छ।\nप्रक्रिया:\n1. अनलाइन जिज्ञासा (/enquiry) पठाउनुहोस् वा विद्यालय कार्यालयमा आउनुहोस्।\n2. जन्मदर्ता, अघिल्लो लब्धाङ्क पत्र र २ फोटो सहित कागजात प्रमाणीकरण गर्नुहोस्।\n3. कार्यालयबाट औपचारिक भर्ना पूरा गर्नुहोस्।\n\nसम्पर्क: ${school.phone} | इमेल: ${school.email}`
      : `Admissions are open for Grades 1–10.\n3-step process:\n1. Submit an online enquiry (/enquiry) or visit the admissions office.\n2. Bring birth certificate, previous report card/TC, 2 passport photos, and guardian citizenship copy.\n3. Complete student registration at the school office.\n\nContact: ${school.phone} | Email: ${school.email}`;
  }

  // Courses / Classes / Curriculum
  if (/(course|class|grade|subject|see|syllabus|curriculum|पाठ्यक्रम|कक्षा|विषय|एसईई)/i.test(q)) {
    return isNe
      ? 'विद्यालयमा कक्षा १ देखि १० सम्म राष्ट्रिय पाठ्यक्रम प्रारूप अनुसार पठनपाठन हुन्छ:\n• आधारभूत तह (कक्षा १–३): नेपाली, अंग्रेजी, गणित, हाम्रो सेरोफेरो\n• मध्यम आधारभूत (कक्षा ४–८): नेपाली, अंग्रेजी, गणित, विज्ञान तथा प्रविधि, सामाजिक, कम्प्युटर\n• माध्यमिक तह (कक्षा ९–१०): एसईई (SEE) तयारी र ऐच्छिक विषयहरू (ऐच्छिक गणित/अर्थशास्त्र, कम्प्युटर विज्ञान/लेखा)।'
      : 'Shree Rangilal Secondary School teaches Grades 1 through 10 aligned with the Nepal National Curriculum:\n• Basic Level (Grades 1–3): Nepali, English, Mathematics, Our Surroundings\n• Upper Basic (Grades 4–8): Compulsory core subjects plus Computer Education\n• Secondary Level (Grades 9–10): SEE examination preparation with electives (Optional Math/Economics, Computer Science/Accountancy).';
  }

  // Timings / Office Hours
  if (/(time|hour|open|schedule|sunday|friday|समय|कति बजे|खुल्ने|कार्यालय)/i.test(q)) {
    return isNe
      ? 'विद्यालय कार्यालय समय: आइतबारदेखि शुक्रबारसम्म, बिहान १०:०० बजे देखि दिउँसो ४:०० बजेसम्म।'
      : 'Official school office hours: Sunday to Friday, 10:00 am to 4:00 pm.';
  }

  // Location / Address / Contact
  if (/(where|locat|address|map|contact|phone|email|ठेगाना|कहाँ|सम्पर्क|फोन|इमेल)/i.test(q)) {
    return isNe
      ? `विद्यालयको ठेगाना: ${school.addr}।\nइमेल: ${school.email}\nफोन: ${school.phone}\nस्थापना: वि.सं. २०१६`
      : `Location: ${school.addr}.\nEmail: ${school.email}\nPhone: ${school.phone}\nEstablished: 2016 BS`;
  }

  // Facilities / Campus Tour / Library / Computer
  if (/(facilit|library|computer|lab|sport|playground|tour|3d|सुविधा|पुस्तकालय|कम्प्युटर|खेल)/i.test(q)) {
    return isNe
      ? 'विद्यालयका प्रमुख सुविधाहरू:\n• उज्याला र खुला कक्षाकोठाहरू\n• पाठ्यपुस्तक र सन्दर्भ सामग्री सहितको विद्यालय पुस्तकालय\n• आधारभूत आईटी सिकाइका लागि कम्प्युटर प्रयोगशाला\n• फुटबल, भलिबल र कबड्डीका लागि खुला खेल मैदान\n\nतपाईं /campus-tour पेजबाट भर्चुअल क्याम्पस टुर पनि हेर्न सक्नुहुन्छ।'
      : 'Verified campus facilities include:\n• Well-ventilated classrooms\n• School Library with curriculum textbooks and study room\n• Computer Lab for essential digital literacy\n• Open campus playground for football, volleyball, kabaddi, and annual sports week\n\nExplore our interactive tour on /campus-tour.';
  }

  // Faculty / Principal / Head Teacher
  if (/(faculty|teacher|principal|head|staff|शिक्षक|प्रधानाध्यापक|सर)/i.test(q)) {
    const facLines = live.faculty.length
      ? live.faculty
          .map((f) =>
            isNe
              ? `• ${f.name_ne || f.name} — ${f.role_ne || f.role || 'शिक्षक'}`
              : `• ${f.name} — ${f.role || 'Faculty'}`
          )
          .join('\n')
      : isNe
      ? `• ${school.headNe} — प्रधानाध्यापक`
      : `• ${school.head} — Head Teacher`;

    return isNe
      ? `विद्यालयका शिक्षक तथा नेतृत्व विवरण:\n${facLines}\n\nपूर्ण विवरण /faculty पेजमा हेर्नुहोस्।`
      : `Our school leadership & faculty directory includes:\n${facLines}\n\nView the full directory on /faculty.`;
  }

  // News / Events / Notices
  if (/(news|event|notice|exam|holiday|समाचार|सूचना|कार्यक्रम|परीक्षा|बिदा)/i.test(q)) {
    if (live.news.length > 0) {
      const lines = live.news
        .map((n) => `• [${n.kind}] ${isNe && n.title_ne ? n.title_ne : n.title} (${n.date || ''})`)
        .join('\n');
      return isNe
        ? `हालका प्रमुख सूचना तथा कार्यक्रमहरू:\n${lines}\n\nथप विवरण /news सूचना पाटीमा हेर्नुहोस्।`
        : `Recent official notices and events:\n${lines}\n\nView full circulars on our Notice Board (/news).`;
    }
    return isNe
      ? 'नवीनतम सूचना र कार्यक्रमहरू वेबसाइटको /news (डिजिटल सूचना पाटी) मा हेर्न सकिन्छ।'
      : 'All latest announcements, circulars, and events are posted on the Smart Notice Board (/news).';
  }

  // Graceful fallback for unknown / unverified questions (never fabricate fees/policies)
  return isNe
    ? `यस विषयमा मसँग प्रमाणित विवरण उपलब्ध छैन (जस्तै शुल्क वा विशेष आन्तरिक नीति)। सही जानकारीका लागि कृपया विद्यालय कार्यालयमा सिधै सम्पर्क गर्नुहोस्:\n📍 ${school.addr}\n📞 ${school.phone}\n✉️ ${school.email}\nकार्यालय समय: आइतबार–शुक्रबार, बिहान १०:०० – दिउँसो ४:००`
    : `I do not have verified information on that specific topic (such as fee figures or unpublished policies), and I never guess unverified details.\n\nPlease contact our school administration directly for accurate information:\n📍 ${school.addr}\n📞 ${school.phone}\n✉️ ${school.email}\nOffice hours: Sunday–Friday, 10:00 am – 4:00 pm`;
}

async function tryOptionalGemini(question, lang, live) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;

  const systemFacts = [
    `School Name: ${school.name} (${school.np})`,
    `Established: 2016 BS`,
    `Location: ${school.addr}`,
    `Head Teacher: ${school.head} (${school.headNe})`,
    `Grades: 1 to 10 (Basic 1-8, Secondary 9-10 SEE)`,
    `Office Hours: Sunday to Friday, 10:00 am - 4:00 pm`,
    `Phone: ${school.phone}, Email: ${school.email}`,
    `Required Admission Documents: Birth registration copy, 2 passport photos, previous marksheet/TC, guardian citizenship copy.`,
    `Facilities: Classrooms, Library, Computer Lab, Sports Playground.`,
    `Live Faculty: ${JSON.stringify(live.faculty)}`,
    `Live Notices/Events: ${JSON.stringify(live.news)}`,
    `Rules: Answer in ${lang === 'ne' ? 'Nepali (Devanagari)' : 'English'}. ONLY use verified facts above. NEVER invent fees, scholarship amounts, unverified policies, or unlisted dates. If unknown, politely provide the school phone/email and office hours.`,
  ].join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemFacts}\n\nVisitor Question: ${question}` }],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 350 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === 'string' && text.trim() ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function POST(request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment before asking another question.' },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  const question = String(body?.question || '').trim().slice(0, 500);
  const lang = body?.lang === 'ne' ? 'ne' : 'en';

  if (!question) {
    return NextResponse.json({ error: 'Please enter a question.' }, { status: 400 });
  }

  const live = await fetchVerifiedLiveContext();
  const aiAnswer = await tryOptionalGemini(question, lang, live);
  const reply = aiAnswer || ruleBasedReply(question, lang, live);

  return NextResponse.json({
    reply,
    provider: aiAnswer ? 'gemini' : 'verified-knowledge-base',
  });
}
