'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext({ lang: 'en', setLang() {} });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setL] = useState('en');

  useEffect(() => {
    try {
      const l = localStorage.getItem('lang');
      if (l === 'en' || l === 'ne') setL(l);
    } catch (e) {
      // localStorage may fail in private browsing
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
  }, [lang]);

  return (
    <Ctx.Provider
      value={{
        lang,
        setLang: (l) => {
          setL(l);
          try {
            localStorage.setItem('lang', l);
          } catch (e) {}
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const pick = (r, k, lang) => {
  if (!r) return '';
  if (lang === 'ne' && r[k + '_ne']) return r[k + '_ne'];
  return r[k] || '';
};

export const fmt = (d, lang) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return String(d);
  }
};

const dict = {
  en: {
    skipLink: 'Skip to main content',
    nav: {
      home: 'Home',
      about: 'About Us',
      courses: 'Courses',
      admissions: 'Admissions',
      faculty: 'Faculty',
      news: 'News & Events',
      gallery: 'Gallery',
      contact: 'Contact',
      enquiry: 'Enquiry',
      login: 'Login',
    },
    tag: 'Learning with discipline, curiosity and care since 2016 BS.',
    send: 'Send an enquiry',
    see: 'See courses',
    latest: 'Latest news & notices',
    msgH: 'From the Head Teacher',
    msg: 'Education opens every door in a village child’s life. At Shree Rangilal we work with parents and the community so that each student leaves confident, skilled and kind.',
    stats: [
      ['2016 BS', 'Year established'],
      ['Grades 1–10', 'Basic and secondary education'],
      ['Kapilvastu', 'Lumbini Province, Nepal'],
      ['Community', 'Government-recognized school'],
    ],
    addr: 'Address',
    email: 'Email',
    phone: 'Phone',
    hours: 'Office hours: Sunday to Friday, 10:00 am – 4:00 pm.',
    empty: 'Nothing here yet.',
    rights: 'All rights reserved.',
    lang: 'नेपाली',

    /* Top Strip & Shell */
    topStrip: {
      badge: 'ESTD. 2016 BS',
      community: 'COMMUNITY SCHOOL',
    },
    footer: {
      aboutDesc:
        'Established in 2016 BS in Shivraj-11, Kapilvastu. A distinguished public community secondary school dedicated to academic discipline, moral character, and lifelong practical skills.',
      quickNav: 'Quick Navigation',
      contactInfo: 'Contact & Information',
      connectWithUs: 'Connect With Us',
      adminPortal: 'Staff Admin Portal',
    },

    /* Homepage Enhanced Sections */
    hero: {
      badge: 'ESTD. 2016 BS · PUBLIC SECONDARY SCHOOL',
      headline: 'Inspiring Minds, Nurturing Character, Empowering Youth',
      sub: 'Shree Rangilal Secondary School provides accessible, quality education from Grade 1 to Grade 10 in Kapilvastu, Lumbini Province, Nepal.',
      explore: 'Explore School',
      admissions: 'Admissions Open',
    },
    homeIntro: {
      eyebrow: 'Historical Foundation',
      title: 'Serving Kapilvastu Families for Over Six Decades',
      p1: 'Established in 2016 BS, Shree Rangilal Secondary School is a trusted pillar of learning in Shivraj-11, Kapilvastu, Lumbini Province, Nepal.',
      p2: 'From humble beginnings, the school has grown into a vibrant academic institution serving hundreds of village students with quality teaching, respectful moral guidance, and practical digital learning.',
      missionTitle: 'Our Mission',
      missionBody:
        'To provide every rural child with an empowering foundation in academic knowledge, civic character, and practical life skills.',
      visionTitle: 'Our Vision',
      visionBody:
        'An inclusive, forward-looking learning community where every student builds confidence, lifelong capability, and integrity.',
    },
    facilitiesList: [
      {
        icon: '🏫',
        title: 'Spacious Classrooms',
        desc: 'Well-ventilated, naturally lit learning environments designed for interactive student engagement.',
      },
      {
        icon: '📚',
        title: 'School Library',
        desc: 'Curated curriculum textbooks, reference readers, literary books, and quiet study room.',
      },
      {
        icon: '💻',
        title: 'Computer Lab',
        desc: 'Growing computer facility delivering essential digital literacy, keyboarding, and IT education.',
      },
      {
        icon: '⚽',
        title: 'Sports & Playgrounds',
        desc: 'Open campus grounds for football, volleyball, kabaddi, annual sports week, and physical fitness.',
      },
    ],
    facultySec: {
      eyebrow: 'Dedicated Educators',
      title: 'Meet Our Leadership & Faculty',
      sub: 'Qualified, caring educators committed to academic growth and student mentoring.',
      all: 'View Complete Faculty Directory',
    },
    programmesSec: {
      eyebrow: 'Comprehensive Curriculum',
      title: 'Academic Programmes',
      sub: 'From foundational primary education to Secondary Education Examination (SEE) preparation.',
      all: 'View Detailed Syllabus',
    },
    cards: {
      courses: [
        [
          'Basic Primary (Grades 1–3)',
          'Child-centered foundational teaching focused on literacy, basic numeracy, social skills, and creative expression.',
        ],
        [
          'Upper Basic (Grades 4–8)',
          'Core subject curriculum in mathematics, science, social studies, Nepali, and English with practical computer lessons.',
        ],
        [
          'Secondary (Grades 9–10)',
          'Comprehensive secondary education preparing students for the National Secondary Education Examination (SEE).',
        ],
        [
          'Co-Curricular & Sports',
          'Enriching student development through sports, quiz competitions, cultural programs, and leadership activities.',
        ],
      ],
    },
    newsSec: {
      eyebrow: 'Official Bulletins',
      title: 'Latest News & Events',
      all: 'View All Notices & Circulars',
    },
    gallerySec: {
      eyebrow: 'Campus Highlights',
      title: 'Life at Shree Rangilal',
      all: 'Explore Full Photo Gallery',
    },
    cta: {
      badge: 'Admissions Open',
      title: 'Begin Your Child’s Educational Journey With Us',
      desc: 'Admissions for Grades 1–10 are now open for the new academic session. Visit our school office in Shivraj-11 or send an enquiry online.',
      btn: 'Submit Online Enquiry',
      call: 'Call Office',
    },

    /* Subpages Headers & Sections */
    pages: {
      about: {
        eyebrow: 'Institutional Heritage',
        title: 'About Us',
        subtitle:
          'A distinguished community secondary institution providing disciplined, accessible education in Kapilvastu since 2016 BS.',
        historyH: 'Six Decades of Community Learning',
        valuesH: 'Mission, Vision & Core Values',
        facilitiesH: 'Campus Infrastructure & Facilities',
      },
      courses: {
        eyebrow: 'Academic Curriculum',
        title: 'Courses & Curriculum',
        subtitle:
          'Structured curriculum from Grade 1 foundational basic education to Grade 10 SEE examination preparation.',
        subjectsH: 'Core Learning Subjects & Areas',
      },
      admissions: {
        eyebrow: 'Enrollment Guidelines',
        title: 'Admissions',
        subtitle:
          'Admissions open for Grades 1 through 10 for the upcoming academic session. Transparent community enrollment.',
        processH: '3-Step Admission Process',
        docsH: 'Required Documentation',
        supportH: 'Admissions Support Office',
        enqFormH: 'Submit Admission Inquiry Online',
      },
      faculty: {
        eyebrow: 'Educators & Leadership',
        title: 'Faculty & Staff',
        subtitle:
          'Meet the qualified and caring educators guiding our students toward academic excellence and strong moral values.',
        filterAll: 'All Faculty',
        filterAdmin: 'Administration',
        filterTeaching: 'Teaching Staff',
        deptLabel: 'Department / Subject',
      },
      news: {
        eyebrow: 'Official Bulletins',
        title: 'News & Events',
        subtitle:
          'Official school circulars, upcoming calendar events, and examination announcements.',
        filterAll: 'All Announcements',
        filterNotice: 'Notices',
        filterEvent: 'Events',
        filterResult: 'Results',
        viewNotice: 'View full announcement',
        backToNews: 'Back to News & Events',
      },
      gallery: {
        eyebrow: 'Campus Photo Archive',
        title: 'Photo Gallery',
        subtitle:
          'Visual memories and photographs capturing student life, academic occasions, and campus milestones.',
        clickHint: 'Click to view full photo',
      },
      contact: {
        eyebrow: 'Get In Touch',
        title: 'Contact Us',
        subtitle:
          'Get in touch with our administration office for admissions, student records, and general queries.',
        hoursTitle: 'Official Office Hours',
        mapTitle: 'Campus Location Map',
        sendMsgTitle: 'Send an Inquiry to School Office',
      },
    },

    /* Enquiry Form */
    enq: {
      h: 'Student Admission Enquiry',
      p: 'Tell us about the student and our administrative office will contact the guardian.',
      student: 'Student Full Name',
      grade: 'Grade Applying For',
      g: 'Grade',
      guardian: 'Guardian Full Name',
      phone: 'Contact Phone Number',
      email: 'Email Address (Optional)',
      msg: 'Message / Additional Queries',
      btn: 'Submit Online Enquiry',
      submitting: 'Submitting enquiry...',
      ok: 'Enquiry submitted successfully. The school office will contact you soon.',
      need: 'Please complete all required fields (Student name, Grade, Guardian name, and phone number).',
      invalidPhone: 'Please enter a valid phone number (between 5 and 20 characters).',
      invalidEmail: 'Please enter a valid email address or leave it blank.',
      unavailable: 'Unable to reach the school database service right now. Please try again later or call the school office directly.',
      fail: 'Could not send online. Please contact the school office directly.',
    },

    /* Login Portal */
    login: {
      eyebrow: 'Staff & Administration',
      title: 'Portal Sign In',
      subtitle:
        'Sign in with your verified school administrator account to manage news, faculty, gallery photos, and admission enquiries.',
      email: 'Official Email Address',
      password: 'Password',
      showPass: 'Show',
      hidePass: 'Hide',
      submit: 'Sign In to Dashboard',
      signingIn: 'Signing in...',
      missingFields: 'Please enter both your email address and password.',
      notAdminTitle: 'Access Restricted',
      notAdminDesc:
        'Your account is signed in, but it does not have administrator privileges in the school database.',
      signedInAs: 'Signed in as',
      goDashboard: 'Open Admin Dashboard',
      signOut: 'Sign Out',
      backHome: 'Back to Home',
      adminNote: 'Authorized school administrators only. All changes are protected by Row Level Security.',
      rolePortalHeading: 'Role-Based Digital Portals',
      roleAdmin: 'Admin Dashboard',
      roleParent: 'Parent Portal',
      roleStudent: 'Student Portal',
      roleTeacher: 'Teacher Portal',
    },

    /* Digital Transformation Sections */
    achievementsSec: {
      eyebrow: 'Student Achievement Centre',
      title: 'Excellence & Student Achievements',
      sub: 'Celebrating academic progress, sports milestones, cultural talent, and student projects across Shivraj-11.',
      all: 'Explore Achievement Centre',
      empty: 'Verified student achievements published by the school administration will appear here.',
    },
    eventsSec: {
      eyebrow: 'School Calendar',
      title: 'Upcoming Events & Important Dates',
      sub: 'Key academic activities, community gatherings, and scheduled school events.',
      all: 'View Full Notice Board',
      empty: 'No upcoming events scheduled at the moment.',
    },
    tourSec: {
      eyebrow: 'Virtual Campus Experience',
      title: 'Interactive 3D Campus Tour',
      sub: 'Explore an interactive conceptual model of our classrooms, library, computer lab, and playground.',
      btn: 'Launch 3D Campus Tour',
      disclaimer:
        'Illustrative conceptual campus model designed for easy exploration alongside verified campus photography.',
    },
    timelineSec: {
      eyebrow: 'Institutional Heritage',
      title: 'School History Timeline',
      sub: 'Key milestones from our foundation in 2016 BS to modern digital education in Kapilvastu.',
      btn: 'View History Timeline',
      empty: 'Timeline milestones managed by the school administration will appear here.',
    },
    noticeBoard: {
      searchPlaceholder: 'Search notices, exams, holidays...',
      allCategories: 'All Categories',
      priorities: { all: 'All Priorities', urgent: 'Urgent', important: 'Important', normal: 'Normal' },
      deadlineLabel: 'Deadline',
      expiresLabel: 'Valid until',
      archivedNote: 'Archived notice',
    },
    assistant: {
      fab: 'Ask School AI',
      title: 'Rangilal AI Assistant',
      subtitle: 'Verified School Information Helper',
      placeholder: 'Ask about admissions, timings, classes...',
      send: 'Send',
      greeting:
        'Namaste! I am the Shree Rangilal Secondary School assistant. Ask me about admissions, required documents, Grades 1–10, office hours, faculty, or school location.',
      suggestions: [
        'How do I apply for admission?',
        'What documents are required?',
        'What are the school hours?',
        'Where is the school located?',
      ],
    },
    portals: {
      parentTitle: 'Parent Portal',
      parentSub: 'Monitor your child’s attendance, homework, exam schedules, and academic performance.',
      studentTitle: 'Student Portal',
      studentSub: 'Track daily attendance, homework assignments, upcoming exams, and learning resources.',
      teacherTitle: 'Teacher Portal',
      teacherSub: 'Manage assigned classes, student attendance, homework assignments, and exam grades.',
      notLinked: 'Your account does not yet have a portal profile or linked records. Please contact the school administration.',
      migrationPending: 'Portal database tables are not initialized yet. An administrator must run the digital transformation SQL migration in Supabase.',
    },
  },

  ne: {
    skipLink: 'मुख्य सामग्रीमा जानुहोस्',
    nav: {
      home: 'गृहपृष्ठ',
      about: 'हाम्रो बारेमा',
      courses: 'पाठ्यक्रम',
      admissions: 'भर्ना',
      faculty: 'शिक्षकहरू',
      news: 'समाचार र कार्यक्रम',
      gallery: 'ग्यालरी',
      contact: 'सम्पर्क',
      enquiry: 'जिज्ञासा',
      login: 'लगइन',
    },
    tag: 'वि.सं. २०१६ देखि अनुशासन, जिज्ञासा र माया सहितको शिक्षा।',
    send: 'जिज्ञासा पठाउनुहोस्',
    see: 'पाठ्यक्रम हेर्नुहोस्',
    latest: 'ताजा समाचार तथा सूचनाहरू',
    msgH: 'प्रधानाध्यापकको सन्देश',
    msg: 'शिक्षाले गाउँका हरेक बालबालिकाका लागि सम्भावनाका ढोका खोल्छ। श्री रंगीलालमा हामी अभिभावक र समुदायसँग मिलेर प्रत्येक विद्यार्थीलाई आत्मविश्वासी, सीपयुक्त र सहृदयी बनाउन काम गर्छौं।',
    stats: [
      ['२०१६ वि.सं.', 'स्थापना वर्ष'],
      ['कक्षा १–१०', 'आधारभूत तथा माध्यमिक शिक्षा'],
      ['कपिलवस्तु', 'लुम्बिनी प्रदेश, नेपाल'],
      ['सामुदायिक', 'सरकार स्वीकृत विद्यालय'],
    ],
    addr: 'ठेगाना',
    email: 'इमेल',
    phone: 'फोन',
    hours: 'कार्यालय समय: आइतबारदेखि शुक्रबारसम्म, बिहान १०:०० – दिउँसो ४:००।',
    empty: 'अहिलेसम्म केही छैन।',
    rights: 'सर्वाधिकार सुरक्षित।',
    lang: 'English',

    /* Top Strip & Shell */
    topStrip: {
      badge: 'स्थापना २०१६ वि.सं.',
      community: 'सामुदायिक विद्यालय',
    },
    footer: {
      aboutDesc:
        'वि.सं. २०१६ मा स्थापित, शिवराजनगर–११, कपिलवस्तुको अग्रणी सामुदायिक माध्यमिक विद्यालय। गुणस्तरीय शिक्षा, संस्कार र आत्मनिर्भरताको केन्द्र।',
      quickNav: 'मुख्य पृष्ठहरू',
      contactInfo: 'सम्पर्क तथा कार्यालय',
      connectWithUs: 'सामाजिक सञ्जाल',
      adminPortal: 'प्रशासन पोर्टल',
    },

    /* Homepage Enhanced Sections */
    hero: {
      badge: 'वि.सं. २०१६ मा स्थापित · सामुदायिक माध्यमिक विद्यालय',
      headline: 'ज्ञान, संस्कार र व्यावहारिक सीपको उत्कृष्ट केन्द्र',
      sub: 'श्री रंगीलाल माध्यमिक विद्यालय कपिलवस्तु जिल्लाको शिवराज–११ मा कक्षा १ देखि १० सम्म गुणस्तरीय, सुलभ र व्यावहारिक शिक्षा प्रदान गर्न समर्पित छ।',
      explore: 'विद्यालयको परिचय',
      admissions: 'भर्ना आवेदन',
    },
    homeIntro: {
      eyebrow: 'हाम्रो ऐतिहासिक चिनारी',
      title: '६ दशकभन्दा बढी समयदेखि समुदायको सेवामा समर्पित',
      p1: 'वि.सं. २०१६ मा स्थापित श्री रंगीलाल माध्यमिक विद्यालय कपिलवस्तुको शिवराज नगरपालिका–११ मा अवस्थित एक प्रतिष्ठित सामुदायिक शिक्षण संस्था हो।',
      p2: 'स्थापनाकालदेखि नै विद्यालयले स्थानीय बालबालिकालाई सुलभ र गुणस्तरीय शिक्षा, नैतिक संस्कार र व्यावहारिक सीपहरू प्रदान गर्दै आएको छ।',
      missionTitle: 'हाम्रो लक्ष्य',
      missionBody:
        'प्रत्येक बालबालिकालाई ज्ञान, अनुशासित चरित्र र आत्मनिर्भर बनाउने व्यावहारिक सीपको बलियो आधार प्रदान गर्नु।',
      visionTitle: 'हाम्रो दृष्टिकोण',
      visionBody:
        'समानतामूलक र प्रेरणादायी शैक्षिक वातावरण, जहाँ प्रत्येक विद्यार्थीले आफ्नो प्रतिभा प्रस्फुटन गरी देशको सक्षम नागरिक बन्न सकोस्।',
    },
    facilitiesList: [
      {
        icon: '🏫',
        title: 'खुला तथा उज्याला कक्षाकोठाहरू',
        desc: 'विद्यार्थीको सक्रिय सहभागिता र प्रभावकारी सिकाइका लागि उपयुक्त कक्षाकोठाहरू।',
      },
      {
        icon: '📚',
        title: 'विद्यालय पुस्तकालय',
        desc: 'पाठ्यपुस्तकहरू, सन्दर्भ सामग्री, बाल साहित्य तथा शान्त अध्ययन कक्ष।',
      },
      {
        icon: '💻',
        title: 'कम्प्युटर प्रयोगशाला',
        desc: 'विद्यार्थीहरूलाई आधारभूत डिजिटल साक्षरता तथा आधुनिक सूचना प्रविधि सिकाउने सुविधा।',
      },
      {
        icon: '⚽',
        title: 'फराकिलो खेल मैदान',
        desc: 'फुटबल, भलिबल, कबड्डी, वार्षिक खेलकुद सप्ताह र शारीरिक व्यायामका लागि खुला मैदान।',
      },
    ],
    facultySec: {
      eyebrow: 'समर्पित शिक्षक टोली',
      title: 'हाम्रा शिक्षक तथा नेतृत्व',
      sub: 'विद्यार्थीको सर्वाङ्गीण विकासका लागि निरन्तर क्रियाशील अनुभवी शिक्षकहरू।',
      all: 'सबै शिक्षकहरूको विवरण हेर्नुहोस्',
    },
    programmesSec: {
      eyebrow: 'तहगत शैक्षिक कार्यक्रम',
      title: 'शैक्षिक पाठ्यक्रम तथा तहहरू',
      sub: 'प्रारम्भिक आधारभूत तहदेखि एसईई (SEE) परीक्षा सम्मको व्यवस्थित पाठ्यक्रम।',
      all: 'विस्तृत पाठ्यक्रम हेर्नुहोस्',
    },
    cards: {
      courses: [
        [
          'आधारभूत तह (कक्षा १–३)',
          'बालमैत्री शिक्षण विधि जसले भाषा, गणित, सामाजिक संस्कार र सिर्जनात्मक क्षमताको विकास गर्छ।',
        ],
        [
          'मध्यम आधारभूत (कक्षा ४–८)',
          'गणित, विज्ञान तथा प्रविधि, सामाजिक, कम्प्युटर तथा भाषा शिक्षणमा जोड दिइएको तह।',
        ],
        [
          'माध्यमिक तह (कक्षा ९–१०)',
          'राष्ट्रिय परीक्षा बोर्ड (NEB) को पाठ्यक्रम अनुसार कक्षा १० को एसईई (SEE) परीक्षाका लागि विशेष तयारी।',
        ],
        [
          'अतिरिक्त क्रियाकलाप तथा खेलकुद',
          'फुटबल, भलिबल, हाजिरीजवाफ, सांस्कृतिक कार्यक्रम तथा विद्यार्थी नेतृत्व विकास।',
        ],
      ],
    },
    newsSec: {
      eyebrow: 'आधिकारिक सूचनाहरू',
      title: 'ताजा समाचार तथा कार्यक्रम',
      all: 'सबै सूचना तथा परिपत्रहरू हेर्नुहोस्',
    },
    gallerySec: {
      eyebrow: 'विद्यालयका झलकहरू',
      title: 'श्री रंगीलालमा विद्यार्थी जीवन',
      all: 'सम्पूर्ण फोटो ग्यालरी हेर्नुहोस्',
    },
    cta: {
      badge: 'नयाँ भर्ना खुला',
      title: 'तपाईंको बालबालिकाको उज्ज्वल भविष्यको सुरुआत',
      desc: 'कक्षा १ देखि १० सम्मका लागि नयाँ शैक्षिक सत्रको भर्ना खुला भएको छ। विद्यालय कार्यालयमा सम्पर्क राख्नुहोस् वा अनलाइन फारम भर्नुहोस्।',
      btn: 'अनलाइन जिज्ञासा पठाउनुहोस्',
      call: 'कार्यालयमा फोन गर्नुहोस्',
    },

    /* Subpages Headers & Sections */
    pages: {
      about: {
        eyebrow: 'हाम्रो चिनारी',
        title: 'हाम्रो बारेमा',
        subtitle:
          'वि.सं. २०१६ देखि कपिलवस्तुको शिवराज–११ मा निरन्तर गुणस्तरीय, अनुशासित र व्यावहारिक शिक्षा प्रदान गर्दै।',
        historyH: 'विद्यालयको गौरवशाली इतिहास',
        valuesH: 'हाम्रो लक्ष्य, दृष्टिकोण र मूल्यमान्यता',
        facilitiesH: 'भौतिक पूर्वाधार तथा शैक्षिक सुविधाहरू',
      },
      courses: {
        eyebrow: 'शैक्षिक कार्यक्रम',
        title: 'पाठ्यक्रम तथा तहहरू',
        subtitle:
          'राष्ट्रिय पाठ्यक्रम प्रारुप अनुसार आधारभूत तह कक्षा १ देखि माध्यमिक तह कक्षा १० सम्मको व्यवस्थित पाठ्यक्रम।',
        subjectsH: 'अध्यापन गराइने मुख्य विषयहरू',
      },
      admissions: {
        eyebrow: 'भर्ना मार्गदर्शिका',
        title: 'भर्ना प्रक्रिया',
        subtitle:
          'नयाँ शैक्षिक सत्रका लागि कक्षा १ देखि १० सम्म भर्ना खुला छ। निष्पक्ष र सुलभ भर्ना प्रक्रिया।',
        processH: 'भर्ना प्रक्रियाका ३ सरल चरणहरू',
        docsH: 'आवश्यक कागजातहरूको सूची',
        supportH: 'भर्ना सोधपुछ तथा सहयोग',
        enqFormH: 'अनलाइन भर्ना जिज्ञासा फारम',
      },
      faculty: {
        eyebrow: 'शिक्षक निर्देशिका',
        title: 'शिक्षक तथा कर्मचारी',
        subtitle:
          'हाम्रो विद्यालयका समर्पित, अनुभवी तथा दक्ष शिक्षक तथा प्रशासनिक नेतृत्व।',
        filterAll: 'सबै शिक्षकहरू',
        filterAdmin: 'प्रशासन तथा व्यवस्थापन',
        filterTeaching: 'शिक्षक समूह',
        deptLabel: 'विषय / विभाग',
      },
      news: {
        eyebrow: 'सूचना तथा गतिविधि',
        title: 'समाचार र कार्यक्रम',
        subtitle:
          'विद्यालयका पछिल्ला आधिकारिक सूचनाहरू, आगामी कार्यक्रमहरू तथा शैक्षिक नतिजाहरू।',
        filterAll: 'सबै सूचनाहरू',
        filterNotice: 'सूचना (Notice)',
        filterEvent: 'कार्यक्रम (Event)',
        filterResult: 'नतिजा (Result)',
        viewNotice: 'विस्तृत विवरण हेर्नुहोस्',
        backToNews: 'सबै समाचार तथा सूचनाहरू',
      },
      gallery: {
        eyebrow: 'तस्बिर ग्यालरी',
        title: 'विद्यालय ग्यालरी',
        subtitle:
          'हाम्रो विद्यालयका शैक्षिक, खेलकुद, सांस्कृतिक तथा पूर्वाधार विकासका तस्बिरहरू।',
        clickHint: 'ठूलो तस्बिर हेर्न क्लिक गर्नुहोस्',
      },
      contact: {
        eyebrow: 'सम्पर्क विवरण',
        title: 'सम्पर्क',
        subtitle:
          'विद्यार्थी भर्ना, परीक्षा तथा सामान्य जानकारीका लागि विद्यालय कार्यालयमा सम्पर्क राख्नुहोस्।',
        hoursTitle: 'आधिकारिक कार्यालय समय',
        mapTitle: 'विद्यालयको अवस्थिति नक्सा',
        sendMsgTitle: 'सन्देश वा जिज्ञासा पठाउनुहोस्',
      },
    },

    /* Enquiry Form */
    enq: {
      h: 'विद्यार्थी भर्ना जिज्ञासा',
      p: 'विद्यार्थीको बारेमा बताउनुहोस्, हामी अभिभावकलाई सम्पर्क गर्नेछौं।',
      student: 'विद्यार्थीको पूरा नाम',
      grade: 'भर्ना हुन चाहेको कक्षा',
      g: 'कक्षा',
      guardian: 'अभिभावकको पूरा नाम',
      phone: 'सम्पर्क फोन नम्बर',
      email: 'इमेल ठेगाना (ऐच्छिक)',
      msg: 'सन्देश वा थप सोधपुछ',
      btn: 'जिज्ञासा पठाउनुहोस्',
      submitting: 'पठाउँदै...',
      ok: 'जिज्ञासा पठाइयो। विद्यालय कार्यालयले चाँडै तपाईंलाई सम्पर्क गर्नेछ।',
      need: 'कृपया सबै अनिवार्य विवरणहरू (विद्यार्थीको नाम, कक्षा, अभिभावकको नाम र फोन नम्बर) भर्नुहोस्।',
      invalidPhone: 'कृपया मान्य फोन नम्बर (५ देखि २० अक्षर/अंक) लेख्नुहोस्।',
      invalidEmail: 'कृपया मान्य इमेल ठेगाना लेख्नुहोस् वा खाली छोड्नुहोस्।',
      unavailable: 'अहिले विद्यालयको डाटाबेस सेवामा जडान हुन सकेन। कृपया केही समयपछि पुनः प्रयास गर्नुहोस् वा सिधै विद्यालय कार्यालयमा फोन गर्नुहोस्।',
      fail: 'अनलाइन पठाउन सकिएन। कृपया विद्यालय कार्यालयमा सिधै सम्पर्क गर्नुहोस्।',
    },

    /* Login Portal */
    login: {
      eyebrow: 'कर्मचारी तथा प्रशासन',
      title: 'प्रशासन पोर्टल लगइन',
      subtitle:
        'समाचार, शिक्षक विवरण, ग्यालरी तथा भर्ना जिज्ञासाहरू व्यवस्थापन गर्न आफ्नो आधिकारिक प्रशासक खाताबाट लगइन गर्नुहोस्।',
      email: 'आधिकारिक इमेल ठेगाना',
      password: 'पासवर्ड',
      showPass: 'देखाउनुहोस्',
      hidePass: 'लुकाउनुहोस्',
      submit: 'ड्यासबोर्डमा लगइन गर्नुहोस्',
      signingIn: 'लगइन हुँदैछ...',
      missingFields: 'कृपया इमेल ठेगाना र पासवर्ड दुवै लेख्नुहोस्।',
      notAdminTitle: 'पहुँच निषेध गरिएको छ',
      notAdminDesc:
        'तपाईंको खाता लगइन भएको छ, तर विद्यालयको डाटाबेसमा प्रशासक (Admin) अनुमति प्रदान गरिएको छैन।',
      signedInAs: 'लगइन खाता',
      goDashboard: 'प्रशासन ड्यासबोर्ड खोल्नुहोस्',
      signOut: 'लगआउट गर्नुहोस्',
      backHome: 'गृहपृष्ठमा फर्कनुहोस्',
      adminNote: 'अधिकृत विद्यालय प्रशासकहरूका लागि मात्र। सबै विवरणहरू Row Level Security द्वारा सुरक्षित छन्।',
      rolePortalHeading: 'डिजिटल पोर्टलहरू',
      roleAdmin: 'प्रशासन ड्यासबोर्ड',
      roleParent: 'अभिभावक पोर्टल',
      roleStudent: 'विद्यार्थी पोर्टल',
      roleTeacher: 'शिक्षक पोर्टल',
    },

    /* Digital Transformation Sections */
    achievementsSec: {
      eyebrow: 'विद्यार्थी उपलब्धि केन्द्र',
      title: 'शैक्षिक तथा अतिरिक्त उपलब्धिहरू',
      sub: 'विद्यार्थीहरूको शैक्षिक सफलता, खेलकुद, सांस्कृतिक गतिविधि तथा सिर्जनात्मक परियोजनाहरूको झलक।',
      all: 'सबै उपलब्धिहरू हेर्नुहोस्',
      empty: 'विद्यालय प्रशासनद्वारा स्वीकृत उपलब्धिहरू यहाँ प्रकाशित गरिनेछन्।',
    },
    eventsSec: {
      eyebrow: 'विद्यालय पात्रो',
      title: 'आगामी कार्यक्रम तथा महत्वपूर्ण मितिहरू',
      sub: 'विद्यालयका आगामी शैक्षिक गतिविधि, परीक्षा तथा सामुदायिक कार्यक्रमहरू।',
      all: 'डिजिटल सूचना पाटी हेर्नुहोस्',
      empty: 'हाल आगामी कार्यक्रमहरू सूचीकृत छैनन्।',
    },
    tourSec: {
      eyebrow: 'भर्चुअल विद्यालय भ्रमण',
      title: 'इन्टरएक्टिभ ३डी (3D) क्याम्पस टुर',
      sub: 'हाम्रो कक्षाकोठा, पुस्तकालय, कम्प्युटर प्रयोगशाला र खेल मैदानको भर्चुअल अवलोकन गर्नुहोस्।',
      btn: '३डी क्याम्पस टुर सुरु गर्नुहोस्',
      disclaimer:
        'यो विद्यालयका वास्तविक तस्बिर र विवरणसँगै राखिएको काल्पनिक/प्रतीकात्मक ३डी शैक्षिक नमुना हो।',
    },
    timelineSec: {
      eyebrow: 'गौरवशाली इतिहास',
      title: 'विद्यालय इतिहास समयरेखा',
      sub: 'वि.सं. २०१६ को स्थापनादेखि आजसम्मका प्रमुख शैक्षिक तथा भौतिक कोसेढुङ्गाहरू।',
      btn: 'इतिहास समयरेखा हेर्नुहोस्',
      empty: 'प्रशासनद्वारा अद्यावधिक गरिएका ऐतिहासिक कोसेढुङ्गाहरू यहाँ देखिनेछन्।',
    },
    noticeBoard: {
      searchPlaceholder: 'सूचना, परीक्षा वा बिदा खोज्नुहोस्...',
      allCategories: 'सबै प्रकार',
      priorities: { all: 'सबै प्राथमिकता', urgent: 'अत्यन्त जरुरी', important: 'महत्वपूर्ण', normal: 'सामान्य' },
      deadlineLabel: 'अन्तिम मिति',
      expiresLabel: 'मान्य अवधि',
      archivedNote: 'संग्रहित सूचना',
    },
    assistant: {
      fab: 'विद्यालय AI सोधपुछ',
      title: 'रंगीलाल AI सहायक',
      subtitle: 'प्रमाणित विद्यालय जानकारी सहयोगी',
      placeholder: 'भर्ना, समय, कक्षा वा ठेगाना सोध्नुहोस्...',
      send: 'पठाउनुहोस्',
      greeting:
        'नमस्ते! म श्री रंगीलाल माध्यमिक विद्यालयको डिजिटल सहायक हुँ। तपाईं मलाई भर्ना प्रक्रिया, आवश्यक कागजात, कक्षा १–१०, कार्यालय समय, शिक्षक वा विद्यालयको ठेगानाबारे सोध्न सक्नुहुन्छ।',
      suggestions: [
        'भर्ना प्रक्रिया कस्तो छ?',
        'भर्नाका लागि के कागजात चाहिन्छ?',
        'विद्यालय खुल्ने समय कति हो?',
        'विद्यालय कहाँ अवस्थित छ?',
      ],
    },
    portals: {
      parentTitle: 'अभिभावक पोर्टल',
      parentSub: 'आफ्ना बालबालिकाको हाजिरी, गृहकार्य, परीक्षा तालिका र नतिजा हेर्नुहोस्।',
      studentTitle: 'विद्यार्थी पोर्टल',
      studentSub: 'दैनिक हाजिरी, गृहकार्य, परीक्षा समयसारिणी र सिकाइ सामग्रीहरू हेर्नुहोस्।',
      teacherTitle: 'शिक्षक पोर्टल',
      teacherSub: 'आफ्नो कक्षाको हाजिरी, गृहकार्य र परीक्षा नतिजा व्यवस्थापन गर्नुहोस्।',
      notLinked: 'तपाईंको खातामा पोर्टल प्रोफाइल वा विद्यार्थी विवरण जोडिएको छैन। कृपया विद्यालय प्रशासनमा सम्पर्क गर्नुहोस्।',
      migrationPending: 'पोर्टल डाटाबेस तालिकाहरू सेटअप भएका छैनन्। कृपया Supabase SQL Editor मा माइग्रेसन स्क्रिप्ट चलाउनुहोस्।',
    },
  },
};

export const useT = () => dict[useLang().lang] || dict.en;
