export type Language = 'en' | 'hi';

export interface Translations {
  brandTitle: string;
  brandSubtitle: string;
  nav: {
    health: string;
    gallery: string;
    drains: string;
    report: string;
    guide: string;
  };
  topActions: {
    reportNow: string;
    lightMode: string;
    darkMode: string;
    magnifierOn: string;
    magnifierOff: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    compositeLabel: string;
    drainsLabel: string;
    reportsLabel: string;
    heroCaption: string;
  };
  gallery: {
    heading: string;
    subheading: string;
    cards: Array<{
      title: string;
      location: string;
      caption: string;
      metric: string;
    }>;
  };
  dashboard: {
    sectionTitle: string;
    sectionSubtitle: string;
    kpiScoreTitle: string;
    kpiScoreSub: string;
    kpiDoTitle: string;
    kpiDoTarget: string;
    kpiDoLowest: string;
    kpiBodTitle: string;
    kpiBodLimit: string;
    kpiBodNote: string;
    kpiPhTitle: string;
    kpiPhNote: string;
    chartTitle: string;
    chartSubtitle: string;
    metrics: {
      liveScore: string;
      liveBodMgL: string;
      liveDoMgL: string;
      liveTurbidityNtu: string;
    };
    inspectorPrimaryPressure: string;
    inspectorSewerTie: string;
    inspectorActiveReports: string;
    inspectorReportBtn: string;
    inspectorDrainsBtn: string;
    tableTitle: string;
    tableSubtitle: string;
    tableCols: {
      stretch: string;
      score: string;
      do: string;
      bod: string;
      ph: string;
      turbidity: string;
      sewer: string;
      reports: string;
      status: string;
    };
  };
  drains: {
    sectionTitle: string;
    sectionSubtitle: string;
    mappedOutfalls: string;
    highRiskPoints: string;
    openSewerGaps: string;
    allSources: string;
    searchPlaceholder: string;
    noMatches: string;
    resetFilters: string;
    cols: {
      drain: string;
      confluence: string;
      flow: string;
      sewerStatus: string;
      cod: string;
      risk: string;
    };
    detailConfluence: string;
    detailDischarge: string;
    detailConnection: string;
    detailStp: string;
    detailCod: string;
    detailContaminant: string;
    detailMitigation: string;
    logHereBtn: string;
  };
  report: {
    sectionTitle: string;
    sectionSubtitle: string;
    photoTitle: string;
    photoSubtitle: string;
    removePhoto: string;
    uploadPrompt: string;
    uploadHint: string;
    selectPhoto: string;
    ghatTagLabel: string;
    capturedLabel: string;
    optimizedLabel: string;
    runAiScan: string;
    scanning: string;
    findingsTitle: string;
    wasteTypeLabel: string;
    severityConfidenceLabel: string;
    visualAssessmentLabel: string;
    recommendedActionLabel: string;
    escalationLabel: string;
    formTitle: string;
    formSubtitleDefault: string;
    formSubtitleWithPhoto: string;
    zoneLabel: string;
    issueLabel: string;
    severityLabel: string;
    observerLabel: string;
    observerPlaceholder: string;
    emailLabel: string;
    emailAutoNote: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitDefault: string;
    submitWithPhoto: string;
    feedTitle: string;
    feedEmpty: string;
    markVerified: string;
    markResolved: string;
    reopen: string;
    photoRequiredError: string;
    verifyingBeforeSubmit: string;
    aiAcceptedBadge: string;
    aiRejectedTitle: string;
    aiRejectedSubtitle: string;
    autoVerifyHint: string;
  };
  guide: {
    sectionTitle: string;
    sectionSubtitle: string;
    askPlaceholder: string;
    askBtn: string;
    commonQueriesTitle: string;
    factorsTitle: string;
    recommendedPrefix: string;
    cpcbTitle: string;
    cpcbSubtitle: string;
    checklistTitle: string;
    checklistItems: string[];
  };
  riskLabels: {
    high: string;
    moderate: string;
    monitored: string;
  };
  notifications: {
    title: string;
    empty: string;
    markAllRead: string;
    clearAll: string;
    unreadLabel: string;
  };
  settings: {
    backBtn: string;
    pageTitle: string;
    pageSubtitle: string;
    roleSectionTitle: string;
    roleSectionDesc: string;
    normalUserTitle: string;
    normalUserDesc: string;
    adminTitle: string;
    adminDesc: string;
    activeRoleLabel: string;
    preferencesTitle: string;
    themeLabel: string;
    languageLabel: string;
    magnifierLabel: string;
    dataSectionTitle: string;
    dataSummary: string;
    resetBtn: string;
    openAdminNow: string;
    openCitizenNow: string;
  };
  admin: {
    badgeLabel: string;
    consoleTitle: string;
    consoleSubtitle: string;
    switchToUserBtn: string;
    settingsBtn: string;
    kpiTotal: string;
    kpiUnseen: string;
    kpiSeen: string;
    kpiResolved: string;
    inboxTitle: string;
    inboxSubtitle: string;
    filterAll: string;
    filterUnseen: string;
    filterSeen: string;
    filterResolved: string;
    emptyQueue: string;
    markSeenBtn: string;
    seenDoneLabel: string;
    verifyBtn: string;
    resolveBtn: string;
    deleteBtn: string;
    adminNotePlaceholder: string;
    saveNoteBtn: string;
    photoAttached: string;
    noPhoto: string;
    selectedDetailsTitle: string;
  };
  auth: {
    kicker: string;
    title: string;
    subtitle: string;
    googleBtn: string;
    signingIn: string;
    citizenCardTitle: string;
    citizenCardDesc: string;
    adminCardTitle: string;
    adminCardDesc: string;
    accountSectionTitle: string;
    signedInAs: string;
    verifiedBadge: string;
    adminAccountBadge: string;
    citizenAccountBadge: string;
    signOutBtn: string;
    adminRestrictedNote: string;
    loadingSession: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandTitle: 'Project Narmada',
    brandSubtitle: 'Jabalpur River Intelligence',
    nav: {
      health: 'River Health',
      gallery: 'Ghat Gallery',
      drains: 'Drain Sources',
      report: 'Report & AI',
      guide: 'Guide',
    },
    topActions: {
      reportNow: 'Report Incident',
      lightMode: 'Light',
      darkMode: 'Dark',
      magnifierOn: 'Lens On',
      magnifierOff: 'Lens Off',
    },
    hero: {
      kicker: 'Jabalpur Basin Conservation · Lamheta to Bhedaghat',
      title: 'Protecting the Narmada Across Every Jabalpur Ghat',
      description:
        'Track dissolved oxygen and sewer-gap drain discharges, inspect visual field conditions across ghats, and submit AI-assisted photo pollution reports in real time.',
      primaryCta: 'Explore River Health',
      secondaryCta: 'Upload Field Photo',
      compositeLabel: 'Composite River Score',
      drainsLabel: 'High-Risk Drains',
      reportsLabel: 'Active Citizen Reports',
      heroCaption: 'Gwarighat Main Stretch · Morning Monitoring Corridor',
    },
    gallery: {
      heading: 'Jabalpur River Corridor & Field Visuals',
      subheading:
        'Key ecological stretches from upstream Lamheta and Tilwara to Gwarighat urban confluence and Bhedaghat marble gorge.',
      cards: [
        {
          title: 'Bhedaghat Marble Gorge',
          location: 'KM 21.8 · Downstream Recovery Zone',
          caption:
            'Deep gorge channel showing clearer surface water after turbulent aeration downstream.',
          metric: 'DO 7.3 mg/L · Score 79/100',
        },
        {
          title: 'Dhuandhar Falls Aeration',
          location: 'KM 20.9 · Natural Re-oxygenation',
          caption:
            'High-velocity cascades naturally boost dissolved oxygen before entering the marble canyon.',
          metric: 'Turbulent Mixing · Low BOD',
        },
        {
          title: 'Tilwara Ghat Embankment',
          location: 'KM 4.2 · Heritage Bathing Stretch',
          caption:
            'Stone ghats require regular floral and packaging waste clearance along calm eddies.',
          metric: 'DO 6.5 mg/L · Score 69/100',
        },
        {
          title: 'Field Water Quality Sampling',
          location: 'CPCB Class B Monitoring Protocol',
          caption:
            'Grab sampling tracks dissolved oxygen, BOD, pH, and turbidity near urban drain confluences.',
          metric: 'Target DO >= 5.0 · BOD <= 3.0',
        },
      ],
    },
    dashboard: {
      sectionTitle: 'River Health Dashboard',
      sectionSubtitle:
        'Live composite health index, DO/BOD telemetry, and stretch comparison across Jabalpur ghats.',
      kpiScoreTitle: 'Virtual Narmada Health Score',
      kpiScoreSub: '5 Jabalpur Stretches',
      kpiDoTitle: 'Dissolved Oxygen (DO)',
      kpiDoTarget: 'Target >= 5.0 mg/L',
      kpiDoLowest: 'Gwarighat lowest at',
      kpiBodTitle: 'Biochemical Oxygen Demand',
      kpiBodLimit: 'Limit <= 3.0 mg/L',
      kpiBodNote: 'Exceeds Class B norm in 3 urban ghats',
      kpiPhTitle: 'pH & Turbidity Avg',
      kpiPhNote: 'Elevated suspended load below Khandari Nallah',
      chartTitle: 'Jabalpur Ghat Stretch Comparison',
      chartSubtitle: 'Click any bar to inspect stretch telemetry below',
      metrics: {
        liveScore: 'Health Score',
        liveBodMgL: 'BOD',
        liveDoMgL: 'Dissolved O2',
        liveTurbidityNtu: 'Turbidity',
      },
      inspectorPrimaryPressure: 'Primary Pressure',
      inspectorSewerTie: 'Sewer Tie-In',
      inspectorActiveReports: 'Active Reports',
      inspectorReportBtn: 'Report Issue Here',
      inspectorDrainsBtn: 'Inspect Drains',
      tableTitle: 'Jabalpur Monitoring Stretches Breakdown',
      tableSubtitle:
        'Citizen reports submitted below automatically recalculate zone Health Scores and BOD/Turbidity.',
      tableCols: {
        stretch: 'Ghat / Stretch',
        score: 'Health Score',
        do: 'DO (mg/L)',
        bod: 'BOD (mg/L)',
        ph: 'pH',
        turbidity: 'Turbidity (NTU)',
        sewer: 'Sewer Tie-In',
        reports: 'Active Reports',
        status: 'Risk Status',
      },
    },
    drains: {
      sectionTitle: 'Drain & Pollution Sources',
      sectionSubtitle:
        'Mapped nallah outfalls, sewer-gap wards, and sewage treatment diversion status across Jabalpur.',
      mappedOutfalls: 'Mapped Discharge Outfalls',
      highRiskPoints: 'High Untreated Risk Points',
      openSewerGaps: 'Open Sewer-Gap Channels',
      allSources: 'All Sources',
      searchPlaceholder: 'Filter by nallah, ward, or ghat...',
      noMatches: 'No drain discharge points match your current filter.',
      resetFilters: 'Reset Filters',
      cols: {
        drain: 'Drain / Nallah',
        confluence: 'Confluence',
        flow: 'Flow (MLD)',
        sewerStatus: 'Sewer Status',
        cod: 'COD (mg/L)',
        risk: 'Risk Level',
      },
      detailConfluence: 'Confluence Stretch',
      detailDischarge: 'Estimated Discharge',
      detailConnection: 'Sewer Connection',
      detailStp: 'Target STP',
      detailCod: 'Measured COD',
      detailContaminant: 'Primary Contaminant Profile',
      detailMitigation: 'Engineering & Conservation Note',
      logHereBtn: 'Log Citizen Observation for This Zone',
    },
    report: {
      sectionTitle: 'Report Pollution & AI Photo Evidence',
      sectionSubtitle:
        'Upload field photos for AI waste scanning and send verified citizen reports directly to the Admin Operations Panel.',
      photoTitle: 'Photo Evidence & AI Waste Detector',
      photoSubtitle:
        'Upload or snap a ghat/drain photo (JPG, PNG, WEBP). AI automatically verifies pollution when you submit.',
      removePhoto: 'Remove Photo',
      uploadPrompt: 'Click to upload or capture field photo',
      uploadHint:
        'Drag & drop JPG, PNG, or WEBP · Compressed automatically on device',
      selectPhoto: 'Select Photo',
      ghatTagLabel: 'Ghat / Drain Location Tag',
      capturedLabel: 'Captured',
      optimizedLabel: 'Optimized Frame',
      runAiScan: 'Run AI Waste Scan',
      scanning: 'Scanning Photo Evidence...',
      findingsTitle: 'Vision Analysis Findings',
      wasteTypeLabel: 'Detected Waste / Discharge Type',
      severityConfidenceLabel: 'Estimated Severity & Confidence',
      visualAssessmentLabel: 'Visual Assessment',
      recommendedActionLabel: 'Recommended Action',
      escalationLabel: 'Escalation Note',
      formTitle: 'Incident Details & Submission',
      formSubtitleDefault:
        'Reports sync to Firestore with your registered email and immediately update the affected stretch.',
      formSubtitleWithPhoto:
        'Attached photo evidence and AI scan findings will be saved with this report.',
      zoneLabel: 'Jabalpur Ghat / Drain Zone',
      issueLabel: 'Issue Type',
      severityLabel: 'Severity Level',
      observerLabel: 'Your Name (Required)',
      observerPlaceholder: 'Enter your full name (e.g., Priya Mishra)',
      emailLabel: 'Registered Email (Auto-filled)',
      emailAutoNote: 'Automatically locked to your signed-in Firebase account.',
      notesLabel: 'Field Observation Notes',
      notesPlaceholder:
        'Describe exact discharge point, water color, odor, or waste buildup...',
      submitDefault: 'Submit Field Report',
      submitWithPhoto: 'Submit Report with Photo Evidence',
      feedTitle: 'Live Citizen Monitoring Feed',
      feedEmpty: 'No reports match this status filter.',
      markVerified: 'Mark Verified',
      markResolved: 'Mark Resolved',
      reopen: 'Reopen',
      photoRequiredError:
        'Please upload a river or drain photo first so the AI can verify visible pollution before sending to the Admin Panel.',
      verifyingBeforeSubmit: 'Verifying photo with AI before sending...',
      aiAcceptedBadge: 'AI Verified Pollution · Ready for Admin Panel',
      aiRejectedTitle: 'Report Not Accepted — Clean River Detected',
      aiRejectedSubtitle:
        'Our AI inspected your uploaded photo and detected clean/clear river conditions without visible pollution. Clean river photos are not forwarded to the Admin Panel.',
      autoVerifyHint:
        'AI check runs automatically when you submit your report.',
    },
    guide: {
      sectionTitle: 'Conservation Guide & Water Standards',
      sectionSubtitle:
        'Instant answers on sewage impacts, DO/BOD science, and Jabalpur citizen reporting protocols.',
      askPlaceholder:
        'Ask e.g., What happens when untreated sewage enters Narmada?',
      askBtn: 'Get Guidance',
      commonQueriesTitle: 'Common Citizen & Conservation Queries',
      factorsTitle: 'Key Scientific & Field Factors',
      recommendedPrefix: 'Recommended Action:',
      cpcbTitle: 'CPCB Class B Bathing Benchmarks',
      cpcbSubtitle:
        'Reference thresholds used to evaluate Narmada river ghats in Jabalpur for safe bathing and aquatic life.',
      checklistTitle: 'Citizen Field Verification Checklist',
      checklistItems: [
        '1. Check whether drain flow continues during dry, non-rainy hours (indicates domestic sewage).',
        '2. Look for blocked interceptor screens or overflowing manholes near ghat approach roads.',
        '3. Log exact ghat or nallah name so municipal teams can isolate the lateral sewer gap.',
      ],
    },
    riskLabels: {
      high: 'High Untreated Risk',
      moderate: 'Moderate',
      monitored: 'Monitored',
    },
    notifications: {
      title: 'User Notifications',
      empty: 'No admin updates yet. When an admin marks your report as seen or resolved, updates appear here.',
      markAllRead: 'Mark all read',
      clearAll: 'Clear',
      unreadLabel: 'unread',
    },
    settings: {
      backBtn: 'Back to Workspace',
      pageTitle: 'Platform Settings & Role Switcher',
      pageSubtitle:
        'Switch between the Normal Citizen Portal and the dedicated Admin Operations Panel, or adjust display preferences.',
      roleSectionTitle: 'Active Workspace Mode',
      roleSectionDesc:
        'Choose how you want to view Project Narmada. Reports submitted in Normal User mode appear immediately in the Admin Panel.',
      normalUserTitle: 'Normal User (Citizen Portal)',
      normalUserDesc:
        'Single-scroll river dashboard, ghat gallery, drain map, AI photo reporting, and user notifications.',
      adminTitle: 'Admin (Jabalpur Operations Panel)',
      adminDesc:
        'Dedicated command console to review incoming citizen reports, mark reports as seen, and send status updates to users.',
      activeRoleLabel: 'Currently Active',
      preferencesTitle: 'Display & Accessibility Preferences',
      themeLabel: 'Color Theme',
      languageLabel: 'Interface Language',
      magnifierLabel: '1.5x Optical Magnifying Cursor',
      dataSectionTitle: 'Local Storage & Sample Data',
      dataSummary: 'Reports and admin-seen notifications persist in local browser storage.',
      resetBtn: 'Reset Sample Data',
      openAdminNow: 'Open Admin Panel',
      openCitizenNow: 'Open Citizen Portal',
    },
    admin: {
      badgeLabel: 'Jabalpur Basin Admin Console',
      consoleTitle: 'Incoming Citizen Reports & Triage Console',
      consoleSubtitle:
        'Review field incidents and photo evidence submitted by citizens. Marking any report as Seen immediately notifies the user.',
      switchToUserBtn: 'Switch to Normal User',
      settingsBtn: 'Settings',
      kpiTotal: 'Total Reports Received',
      kpiUnseen: 'Unseen / New Reports',
      kpiSeen: 'Seen by Admin',
      kpiResolved: 'Resolved Incidents',
      inboxTitle: 'Citizen Report Triage Queue',
      inboxSubtitle: 'Select any report to inspect photo evidence, AI waste scan, and dispatch actions',
      filterAll: 'All',
      filterUnseen: 'Unseen',
      filterSeen: 'Seen',
      filterResolved: 'Resolved',
      emptyQueue: 'No citizen reports match this triage filter.',
      markSeenBtn: 'Mark as Seen & Notify User',
      seenDoneLabel: 'Seen by Admin',
      verifyBtn: 'Verify Incident',
      resolveBtn: 'Mark Resolved',
      deleteBtn: 'Remove',
      adminNotePlaceholder: 'Optional official response or ward dispatch note for the citizen...',
      saveNoteBtn: 'Save Admin Note',
      photoAttached: 'Photo Evidence Attached',
      noPhoto: 'No photo uploaded with this report',
      selectedDetailsTitle: 'Incident Inspection & Action',
    },
    auth: {
      kicker: 'Firebase Verified Access · Jabalpur Conservation Network',
      title: 'Sign in to Project Narmada',
      subtitle:
        'Authenticate with your account to submit geo-tagged Jabalpur ghat reports. Your registration email is attached automatically and notifications update live when the Admin reviews your report.',
      googleBtn: 'Continue with Google',
      signingIn: 'Verifying account...',
      citizenCardTitle: 'Citizen Reporter Portal',
      citizenCardDesc:
        'Every report captures your name and auto-fills your verified registration email so Admin triage updates reach your Notification Bell.',
      adminCardTitle: 'Admin Operations Access',
      adminCardDesc:
        'Signing in with heramvshroti5@gmail.com automatically unlocks the Jabalpur Admin Operations Panel.',
      accountSectionTitle: 'Authenticated Account',
      signedInAs: 'Signed in as',
      verifiedBadge: 'Verified Email',
      adminAccountBadge: 'Authorized Admin Account',
      citizenAccountBadge: 'Citizen Account',
      signOutBtn: 'Sign Out',
      adminRestrictedNote:
        'Admin Operations Console is restricted to the authorized administrator account (heramvshroti5@gmail.com).',
      loadingSession: 'Verifying Firebase session...',
    },
  },
  hi: {
    brandTitle: 'प्रोजेक्ट नर्मदा',
    brandSubtitle: 'जबलपुर नदी निगरानी मंच',
    nav: {
      health: 'नदी स्वास्थ्य',
      gallery: 'घाट गैलरी',
      drains: 'नाले व स्रोत',
      report: 'रिपोर्ट व एआई',
      guide: 'संरक्षण गाइड',
    },
    topActions: {
      reportNow: 'प्रदूषण रिपोर्ट करें',
      lightMode: 'लाइट',
      darkMode: 'डार्क',
      magnifierOn: 'लेंस चालू',
      magnifierOff: 'लेंस बंद',
    },
    hero: {
      kicker: 'जबलपुर बेसिन संरक्षण · लम्हेटा से भेड़ाघाट',
      title: 'जबलपुर के हर घाट पर माँ नर्मदा की स्वच्छता और निगरानी',
      description:
        'जबलपुर के प्रमुख घाटों पर घुलित ऑक्सीजन (DO), BOD, बिना उपचारित नालों के जोखिम की निगरानी करें और एआई फोटो स्कैन के साथ नागरिक प्रदूषण रिपोर्ट दर्ज करें।',
      primaryCta: 'नदी स्वास्थ्य देखें',
      secondaryCta: 'फोटो अपलोड करें',
      compositeLabel: 'समग्र नदी स्वास्थ्य स्कोर',
      drainsLabel: 'उच्च जोखिम वाले नाले',
      reportsLabel: 'सक्रिय नागरिक रिपोर्ट',
      heroCaption: 'ग्वारीघाट मुख्य क्षेत्र · प्रातःकालीन निगरानी कॉरिडोर',
    },
    gallery: {
      heading: 'जबलपुर नर्मदा कॉरिडोर व प्रमुख घाट दृश्य',
      subheading:
        'ऊपरी लम्हेटा और तिलवारा घाट से लेकर ग्वारीघाट शहरी संगम व भेड़ाघाट संगमरमर घाटी तक के प्रमुख क्षेत्र।',
      cards: [
        {
          title: 'भेड़ाघाट संगमरमर घाटी',
          location: 'किमी 21.8 · अनुप्रवाह पुनर्बहाली क्षेत्र',
          caption:
            'धुआंधार प्रपात के बाद प्राकृतिक वायु मिश्रण से संगमरमर चट्टानों के बीच जल गुणवत्ता में सुधार।',
          metric: 'DO 7.3 mg/L · स्कोर 79/100',
        },
        {
          title: 'धुआंधार जलप्रपात वातन',
          location: 'किमी 20.9 · प्राकृतिक ऑक्सीजन वृद्धि',
          caption:
            'तेज़ जलप्रवाह नदी में घुलित ऑक्सीजन को प्राकृतिक रूप से बढ़ाकर जैविक भार कम करता है।',
          metric: 'उच्च वातन · कम BOD',
        },
        {
          title: 'तिलवारा घाट तट',
          location: 'किमी 4.2 · ऐतिहासिक स्नान क्षेत्र',
          caption:
            'किनारे के शांत भंवरों में पूजन सामग्री व प्लास्टिक कचरे की नियमित सफाई आवश्यक है।',
          metric: 'DO 6.5 mg/L · स्कोर 69/100',
        },
        {
          title: 'क्षेत्रीय जल गुणवत्ता परीक्षण',
          location: 'CPCB क्लास B मानक निगरानी',
          caption:
            'शहरी नालों के संगम पर घुलित ऑक्सीजन, BOD, pH और गंदलेपन (Turbidity) की नियमित जांच।',
          metric: 'लक्ष्य DO >= 5.0 · BOD <= 3.0',
        },
      ],
    },
    dashboard: {
      sectionTitle: 'नदी स्वास्थ्य डैशबोर्ड',
      sectionSubtitle:
        'जबलपुर के घाटों का लाइव स्वास्थ्य सूचकांक, DO/BOD आंकड़े और तुलनात्मक विश्लेषण।',
      kpiScoreTitle: 'वर्चुअल नर्मदा स्वास्थ्य स्कोर',
      kpiScoreSub: '5 जबलपुर क्षेत्र',
      kpiDoTitle: 'घुलित ऑक्सीजन (DO)',
      kpiDoTarget: 'लक्ष्य >= 5.0 mg/L',
      kpiDoLowest: 'ग्वारीघाट में न्यूनतम',
      kpiBodTitle: 'जैव-रासायनिक ऑक्सीजन मांग (BOD)',
      kpiBodLimit: 'सीमा <= 3.0 mg/L',
      kpiBodNote: '3 शहरी घाटों में स्नान मानक से अधिक',
      kpiPhTitle: 'औसत pH व गंदलापन',
      kpiPhNote: 'खंडारी नाले के बाद निलंबित कणों का स्तर अधिक',
      chartTitle: 'जबलपुर घाट तुलनात्मक चार्ट',
      chartSubtitle: 'विस्तृत विवरण देखने के लिए किसी भी बार पर क्लिक करें',
      metrics: {
        liveScore: 'स्वास्थ्य स्कोर',
        liveBodMgL: 'BOD',
        liveDoMgL: 'घुलित O2',
        liveTurbidityNtu: 'गंदलापन',
      },
      inspectorPrimaryPressure: 'मुख्य दबाव कारक',
      inspectorSewerTie: 'सीवर जुड़ाव',
      inspectorActiveReports: 'सक्रिय रिपोर्ट',
      inspectorReportBtn: 'यहाँ समस्या दर्ज करें',
      inspectorDrainsBtn: 'नाले देखें',
      tableTitle: 'जबलपुर निगरानी क्षेत्रों का विवरण',
      tableSubtitle:
        'नीचे दर्ज की गई नागरिक रिपोर्टें संबंधित घाट के स्वास्थ्य स्कोर और BOD/गंदलेपन को तुरंत अपडेट करती हैं।',
      tableCols: {
        stretch: 'घाट / क्षेत्र',
        score: 'स्वास्थ्य स्कोर',
        do: 'DO (mg/L)',
        bod: 'BOD (mg/L)',
        ph: 'pH',
        turbidity: 'गंदलापन (NTU)',
        sewer: 'सीवर जुड़ाव',
        reports: 'सक्रिय रिपोर्ट',
        status: 'जोखिम स्थिति',
      },
    },
    drains: {
      sectionTitle: 'नाले व प्रदूषण स्रोत',
      sectionSubtitle:
        'जबलपुर के प्रमुख नालों का नक्शा, सीवर-गैप वार्ड और STP डायवर्जन की स्थिति।',
      mappedOutfalls: 'चिह्नित नाला निकास बिंदु',
      highRiskPoints: 'उच्च अनुपचारित जोखिम बिंदु',
      openSewerGaps: 'खुले सीवर-गैप चैनल',
      allSources: 'सभी स्रोत',
      searchPlaceholder: 'नाला, वार्ड या घाट से खोजें...',
      noMatches: 'चयनित फ़िल्टर के अनुसार कोई नाला नहीं मिला।',
      resetFilters: 'फ़िल्टर रीसेट करें',
      cols: {
        drain: 'नाला / स्रोत',
        confluence: 'संगम क्षेत्र',
        flow: 'प्रवाह (MLD)',
        sewerStatus: 'सीवर स्थिति',
        cod: 'COD (mg/L)',
        risk: 'जोखिम स्तर',
      },
      detailConfluence: 'संगम क्षेत्र',
      detailDischarge: 'अनुमानित प्रवाह',
      detailConnection: 'सीवर कनेक्शन',
      detailStp: 'लक्षित STP प्लांट',
      detailCod: 'मापा गया COD',
      detailContaminant: 'मुख्य प्रदूषक विवरण',
      detailMitigation: 'इंजीनियरिंग व संरक्षण सुझाव',
      logHereBtn: 'इस क्षेत्र की नागरिक रिपोर्ट दर्ज करें',
    },
    report: {
      sectionTitle: 'प्रदूषण रिपोर्ट व एआई फोटो जांच',
      sectionSubtitle:
        'एआई कचरा पहचान के लिए फोटो अपलोड करें और सत्यापित नागरिक रिपोर्ट सीधे एडमिन पैनल को भेजें।',
      photoTitle: 'फोटो साक्ष्य व एआई कचरा डिटेक्टर',
      photoSubtitle:
        'घाट या नाले की फोटो अपलोड करें (JPG, PNG, WEBP)। रिपोर्ट सबमिट करते समय एआई स्वतः प्रदूषण की जांच करेगा।',
      removePhoto: 'फोटो हटाएं',
      uploadPrompt: 'फोटो अपलोड करने या खींचने के लिए क्लिक करें',
      uploadHint:
        'JPG, PNG या WEBP फ़ाइल छोड़ें · डिवाइस पर स्वतः ऑप्टिमाइज़ होती है',
      selectPhoto: 'फोटो चुनें',
      ghatTagLabel: 'घाट / नाला स्थान टैग',
      capturedLabel: 'समय',
      optimizedLabel: 'ऑप्टिमाइज़्ड फ़्रेम',
      runAiScan: 'एआई कचरा स्कैन चलाएं',
      scanning: 'फोटो का विश्लेषण हो रहा है...',
      findingsTitle: 'एआई विज़न विश्लेषण परिणाम',
      wasteTypeLabel: 'पहचाना गया कचरा / प्रवाह प्रकार',
      severityConfidenceLabel: 'अनुमानित गंभीरता व विश्वास स्तर',
      visualAssessmentLabel: 'दृश्य आकलन',
      recommendedActionLabel: 'सुझाई गई कार्रवाई',
      escalationLabel: 'विभागीय सूचना नोट',
      formTitle: 'घटना विवरण व सबमिशन',
      formSubtitleDefault:
        'रिपोर्ट आपके पंजीकृत ईमेल के साथ फ़ायरस्टोर में सुरक्षित होती है और तुरंत घाट स्कोर अपडेट करती है।',
      formSubtitleWithPhoto:
        'संलग्न फोटो साक्ष्य और एआई स्कैन परिणाम इस रिपोर्ट के साथ सहेजे जाएंगे।',
      zoneLabel: 'जबलपुर घाट / नाला क्षेत्र',
      issueLabel: 'समस्या का प्रकार',
      severityLabel: 'गंभीरता स्तर',
      observerLabel: 'आपका नाम (अनिवार्य)',
      observerPlaceholder: 'अपना पूरा नाम लिखें (जैसे: प्रिया मिश्रा)',
      emailLabel: 'पंजीकृत ईमेल (स्वतः भरा हुआ)',
      emailAutoNote: 'आपके साइन-इन किए गए फ़ायरबेस खाते से स्वतः जुड़ा हुआ।',
      notesLabel: 'क्षेत्रीय निरीक्षण टिप्पणी',
      notesPlaceholder:
        'नाले का स्थान, पानी का रंग, दुर्गंध या कचरे का विवरण लिखें...',
      submitDefault: 'रिपोर्ट सबमिट करें',
      submitWithPhoto: 'फोटो साक्ष्य सहित रिपोर्ट सबमिट करें',
      feedTitle: 'लाइव नागरिक निगरानी फ़ीड',
      feedEmpty: 'इस स्थिति फ़िल्टर में कोई रिपोर्ट नहीं है।',
      markVerified: 'सत्यापित करें',
      markResolved: 'हल चिह्नित करें',
      reopen: 'पुनः खोलें',
      photoRequiredError:
        'कृपया पहले नदी या नाले की फोटो अपलोड करें ताकि एआई एडमिन पैनल को भेजने से पहले प्रदूषण की पुष्टि कर सके।',
      verifyingBeforeSubmit: 'भेजने से पहले एआई से फोटो की जांच हो रही है...',
      aiAcceptedBadge: 'एआई द्वारा प्रदूषण सत्यापित · एडमिन पैनल के लिए तैयार',
      aiRejectedTitle: 'रिपोर्ट अस्वीकृत — स्वच्छ नदी पाई गई',
      aiRejectedSubtitle:
        'एआई जांच में अपलोड की गई फोटो में नदी स्वच्छ पाई गई और कोई प्रदूषण या कचरा नहीं दिखा। स्वच्छ नदी की फोटो एडमिन पैनल को नहीं भेजी जाती।',
      autoVerifyHint:
        'रिपोर्ट सबमिट करने पर एआई जांच अपने आप चलेगी।',
    },
    guide: {
      sectionTitle: 'संरक्षण गाइड व जल मानक',
      sectionSubtitle:
        'सीवेज प्रभाव, DO/BOD विज्ञान और जबलपुर नागरिक रिपोर्टिंग प्रोटोकॉल पर त्वरित जानकारी।',
      askPlaceholder:
        'प्रश्न पूछें, जैसे: नर्मदा में बिना उपचारित सीवेज जाने से क्या होता है?',
      askBtn: 'मार्गदर्शन पाएं',
      commonQueriesTitle: 'सामान्य नागरिक व संरक्षण प्रश्न',
      factorsTitle: 'मुख्य वैज्ञानिक व क्षेत्रीय बिंदु',
      recommendedPrefix: 'सुझावित कार्रवाई:',
      cpcbTitle: 'CPCB क्लास B स्नान जल मानक',
      cpcbSubtitle:
        'जबलपुर के नर्मदा घाटों पर सुरक्षित स्नान और जलीय जीवन के आकलन हेतु मानक सीमाएं।',
      checklistTitle: 'नागरिक क्षेत्रीय जांच सूची',
      checklistItems: [
        '1. जांचें कि बिना बारिश के भी सूखे समय में नाले से प्रवाह हो रहा है या नहीं (यह घरेलू सीवेज का संकेत है)।',
        '2. घाट मार्गों के पास जाम इंटरसेप्टर स्क्रीन या ओवरफ्लो होते मैनहोल पर ध्यान दें।',
        '3. सटीक घाट या नाले का नाम दर्ज करें ताकि नगर निगम की टीम सीवर गैप को ठीक कर सके।',
      ],
    },
    riskLabels: {
      high: 'उच्च अनुपचारित जोखिम',
      moderate: 'मध्यम जोखिम',
      monitored: 'निगरानी में',
    },
    notifications: {
      title: 'नागरिक सूचनाएं',
      empty: 'अभी कोई एडमिन अपडेट नहीं है। जब एडमिन आपकी रिपोर्ट को Seen चिह्नित करेगा, तो सूचना यहाँ दिखेगी।',
      markAllRead: 'सभी पढ़ा हुआ मानें',
      clearAll: 'साफ करें',
      unreadLabel: 'अपठित',
    },
    settings: {
      backBtn: 'कार्यक्षेत्र पर लौटें',
      pageTitle: 'सेटिंग्स और भूमिका स्विचर',
      pageSubtitle:
        'सामान्य नागरिक पोर्टल और समर्पित एडमिन ऑपरेशंस पैनल के बीच स्विच करें, या भाषा और थीम बदलें।',
      roleSectionTitle: 'सक्रिय कार्यक्षेत्र मोड',
      roleSectionDesc:
        'चुनें कि आप प्रोजेक्ट नर्मदा को किस रूप में देखना चाहते हैं। सामान्य उपयोगकर्ता द्वारा दर्ज रिपोर्टें तुरंत एडमिन पैनल में दिखाई देंगी।',
      normalUserTitle: 'सामान्य उपयोगकर्ता (नागरिक पोर्टल)',
      normalUserDesc:
        'नदी स्वास्थ्य डैशबोर्ड, घाट गैलरी, नाले व स्रोत, एआई फोटो रिपोर्टिंग और सूचना पैनल।',
      adminTitle: 'एडमिन (जबलपुर ऑपरेशंस पैनल)',
      adminDesc:
        'नागरिक रिपोर्टों की समीक्षा करने, उन्हें Seen चिह्नित करने और उपयोगकर्ताओं को सूचना भेजने का समर्पित कंसोल।',
      activeRoleLabel: 'वर्तमान में सक्रिय',
      preferencesTitle: 'डिस्प्ले और एक्सेसिबिलिटी विकल्प',
      themeLabel: 'रंग थीम',
      languageLabel: 'इंटरफ़ेस भाषा',
      magnifierLabel: '1.5x आवर्धक कर्सर लेंस',
      dataSectionTitle: 'लोकल स्टोरेज और सैंपल डेटा',
      dataSummary: 'रिपोर्ट और एडमिन सूचनाएं ब्राउज़र के लोकल स्टोरेज में सुरक्षित रहती हैं।',
      resetBtn: 'सैंपल डेटा रीसेट करें',
      openAdminNow: 'एडमिन पैनल खोलें',
      openCitizenNow: 'नागरिक पोर्टल खोलें',
    },
    admin: {
      badgeLabel: 'जबलपुर बेसिन एडमिन कंसोल',
      consoleTitle: 'नागरिक रिपोर्ट समीक्षा और प्रबंधन कंसोल',
      consoleSubtitle:
        'नागरिकों द्वारा भेजी गई रिपोर्ट और फोटो साक्ष्य की जांच करें। रिपोर्ट को Seen करने पर उपयोगकर्ता को तुरंत सूचना मिलेगी।',
      switchToUserBtn: 'सामान्य उपयोगकर्ता पर जाएं',
      settingsBtn: 'सेटिंग्स',
      kpiTotal: 'कुल प्राप्त रिपोर्ट',
      kpiUnseen: 'नई / अपठित रिपोर्ट',
      kpiSeen: 'एडमिन द्वारा देखी गई',
      kpiResolved: 'हल की गई घटनाएं',
      inboxTitle: 'नागरिक रिपोर्ट कतार',
      inboxSubtitle: 'फोटो साक्ष्य, एआई स्कैन और कार्रवाई के लिए किसी भी रिपोर्ट पर क्लिक करें',
      filterAll: 'सभी',
      filterUnseen: 'अनदेखी',
      filterSeen: 'देखी गई',
      filterResolved: 'हल की गई',
      emptyQueue: 'इस फ़िल्टर में कोई रिपोर्ट नहीं है।',
      markSeenBtn: 'Seen चिह्नित करें व सूचना भेजें',
      seenDoneLabel: 'एडमिन द्वारा देखी गई',
      verifyBtn: 'सत्यापित करें',
      resolveBtn: 'हल चिह्नित करें',
      deleteBtn: 'हटाएं',
      adminNotePlaceholder: 'नागरिक के लिए आधिकारिक निरीक्षण या वार्ड टीम टिप्पणी लिखें...',
      saveNoteBtn: 'एडमिन नोट सहेजें',
      photoAttached: 'फोटो साक्ष्य संलग्न',
      noPhoto: 'इस रिपोर्ट में कोई फोटो संलग्न नहीं है',
      selectedDetailsTitle: 'रिपोर्ट निरीक्षण व कार्रवाई',
    },
    auth: {
      kicker: 'फ़ायरबेस सत्यापित प्रवेश · जबलपुर संरक्षण नेटवर्क',
      title: 'प्रोजेक्ट नर्मदा में साइन इन करें',
      subtitle:
        'जबलपुर घाटों की प्रदूषण रिपोर्ट दर्ज करने के लिए अपने खाते से लॉगिन करें। आपका पंजीकृत ईमेल प्रत्येक रिपोर्ट में स्वतः भर जाएगा और एडमिन द्वारा रिपोर्ट देखने पर सूचना पैनल अपडेट होगा।',
      googleBtn: 'Google से जारी रखें',
      signingIn: 'खाता सत्यापित हो रहा है...',
      citizenCardTitle: 'नागरिक रिपोर्ट पोर्टल',
      citizenCardDesc:
        'प्रत्येक रिपोर्ट आपका नाम और आपका सत्यापित ईमेल स्वतः जोड़ती है ताकि एडमिन के अपडेट सीधे आपके सूचना पैनल में मिलें।',
      adminCardTitle: 'एडमिन ऑपरेशंस प्रवेश',
      adminCardDesc:
        'heramvshroti5@gmail.com से साइन इन करने पर जबलपुर एडमिन ऑपरेशंस पैनल स्वतः अनलॉक हो जाता है।',
      accountSectionTitle: 'सत्यापित उपयोगकर्ता खाता',
      signedInAs: 'साइन इन खाता',
      verifiedBadge: 'सत्यापित ईमेल',
      adminAccountBadge: 'अधिकृत एडमिन खाता',
      citizenAccountBadge: 'नागरिक खाता',
      signOutBtn: 'साइन आउट',
      adminRestrictedNote:
        'एडमिन ऑपरेशंस कंसोल केवल अधिकृत एडमिन खाते (heramvshroti5@gmail.com) के लिए सुरक्षित है।',
      loadingSession: 'फ़ायरबेस सत्र जांचा जा रहा है...',
    },
  },
};
