import {
  CitizenReport,
  ComputedGhatStretch,
  DrainSource,
  GhatStretch,
  IssueType,
  RiskLevel,
  SeverityLevel,
} from '../types/narmada';

export const INITIAL_GHAT_STRETCHES: GhatStretch[] = [
  {
    id: 'lamheta',
    name: 'Lamheta Ghat (Upstream)',
    shortName: 'Lamheta',
    riverKm: 'KM 0.0',
    baseScore: 84,
    doMgL: 7.6,
    bodMgL: 1.8,
    ph: 7.4,
    turbidityNtu: 6.2,
    riskLevel: 'Monitored',
    sewerCoveragePct: 86,
    primaryPressure: 'Rural agricultural runoff & seasonal bathing',
    lastSampled: 'Today, 07:30 IST',
  },
  {
    id: 'tilwara',
    name: 'Tilwara Ghat',
    shortName: 'Tilwara Ghat',
    riverKm: 'KM 4.2',
    baseScore: 69,
    doMgL: 6.5,
    bodMgL: 3.3,
    ph: 7.6,
    turbidityNtu: 14.5,
    riskLevel: 'Moderate',
    sewerCoveragePct: 68,
    primaryPressure: 'Bridge corridor runoff & ceremonial solid waste',
    lastSampled: 'Today, 08:15 IST',
  },
  {
    id: 'gwarighat',
    name: 'Gwarighat (Main Stretch)',
    shortName: 'Gwarighat',
    riverKm: 'KM 8.6',
    baseScore: 48,
    doMgL: 4.8,
    bodMgL: 7.1,
    ph: 7.9,
    turbidityNtu: 28.4,
    riskLevel: 'High Untreated Risk',
    sewerCoveragePct: 44,
    primaryPressure: 'Khandari Nallah greywater & unsewered residential pockets',
    lastSampled: 'Today, 08:45 IST',
  },
  {
    id: 'saraswati',
    name: 'Saraswati Ghat',
    shortName: 'Saraswati Ghat',
    riverKm: 'KM 11.4',
    baseScore: 55,
    doMgL: 5.4,
    bodMgL: 5.8,
    ph: 7.8,
    turbidityNtu: 22.1,
    riskLevel: 'High Untreated Risk',
    sewerCoveragePct: 52,
    primaryPressure: 'Downstream urban nallah plumes & low dry-season dilution',
    lastSampled: 'Today, 09:00 IST',
  },
  {
    id: 'bhedaghat',
    name: 'Bhedaghat (Marble Gorge)',
    shortName: 'Bhedaghat',
    riverKm: 'KM 21.8',
    baseScore: 79,
    doMgL: 7.3,
    bodMgL: 2.3,
    ph: 7.5,
    turbidityNtu: 9.8,
    riskLevel: 'Monitored',
    sewerCoveragePct: 74,
    primaryPressure: 'Dhuandhar falls re-aeration offsets local market runoff',
    lastSampled: 'Today, 09:20 IST',
  },
];

export const JABALPUR_DRAINS: DrainSource[] = [
  {
    id: 'drain-khandari',
    name: 'Khandari Nallah Outfall',
    zoneId: 'gwarighat',
    zoneName: 'Gwarighat (Main Stretch)',
    wardArea: 'Gwarighat / Polipathar Belt',
    flowMld: 14.8,
    sewerConnection: 'Partial Interceptor',
    stpTarget: 'Lalpur STP (15 MLD)',
    riskLevel: 'High Untreated Risk',
    primaryContaminant: 'Untreated domestic greywater & septic overflow',
    codMgL: 168,
    mitigationNote: 'Interceptor weir overflows during morning peak; requires secondary trunk diversion and household sewer tie-ins.',
    lastInspected: '2 days ago',
  },
  {
    id: 'drain-polipathar',
    name: 'Polipathar Link Sewer Gap',
    zoneId: 'gwarighat',
    zoneName: 'Gwarighat (Main Stretch)',
    wardArea: 'Polipathar / Narmada Road',
    flowMld: 6.4,
    sewerConnection: 'Unconnected',
    stpTarget: 'Lalpur STP',
    riskLevel: 'High Untreated Risk',
    primaryContaminant: 'Raw domestic sewage from missing lateral connections',
    codMgL: 194,
    mitigationNote: '320+ households remain off the main sewer network; direct storm-drain discharge enters feeder channel.',
    lastInspected: 'Yesterday',
  },
  {
    id: 'drain-omti-feeder',
    name: 'Saraswati / Garha Feeder Drain',
    zoneId: 'saraswati',
    zoneName: 'Saraswati Ghat',
    wardArea: 'Garha / Shastri Nagar Fringe',
    flowMld: 9.2,
    sewerConnection: 'Partial Interceptor',
    stpTarget: 'Kathonda STP',
    riskLevel: 'High Untreated Risk',
    primaryContaminant: 'Organic sludge, detergent foam & urban stormwater',
    codMgL: 142,
    mitigationNote: 'Silt accumulation blocks screen chamber; urgent desilting and bio-remediation reed bed needed upstream.',
    lastInspected: '3 days ago',
  },
  {
    id: 'drain-tilwara-east',
    name: 'Tilwara Approach Nallah',
    zoneId: 'tilwara',
    zoneName: 'Tilwara Ghat',
    wardArea: 'Tilwara / Ramnagra Road',
    flowMld: 4.1,
    sewerConnection: 'Partial Interceptor',
    stpTarget: 'Tewar Modular Treatment Unit',
    riskLevel: 'Moderate',
    primaryContaminant: 'Suspended solids, floral debris & peri-urban sullage',
    codMgL: 92,
    mitigationNote: 'Mesh trap installed at ghat culvert; needs bi-weekly clearance before evening aarti peak.',
    lastInspected: 'Today',
  },
  {
    id: 'drain-bhedaghat-market',
    name: 'Bhedaghat Bazaar Stormwater Drain',
    zoneId: 'bhedaghat',
    zoneName: 'Bhedaghat (Marble Gorge)',
    wardArea: 'Bhedaghat Nagar Parishad',
    flowMld: 2.3,
    sewerConnection: 'Diverted to STP',
    stpTarget: 'Bhedaghat FSTP / Oxidation Pond',
    riskLevel: 'Moderate',
    primaryContaminant: 'Tourist commercial washwater & plastic litter',
    codMgL: 78,
    mitigationNote: 'Dry-weather flow diverted; first-flush monsoon bypass still reaches boat jetty.',
    lastInspected: '4 days ago',
  },
  {
    id: 'drain-lamheta-culvert',
    name: 'Lamheta Upstream Culvert',
    zoneId: 'lamheta',
    zoneName: 'Lamheta Ghat (Upstream)',
    wardArea: 'Lamheta / Bargi Corridor',
    flowMld: 1.4,
    sewerConnection: 'Diverted to STP',
    stpTarget: 'Decentralized Reed-Bed Biofilter',
    riskLevel: 'Monitored',
    primaryContaminant: 'Low-load rural runoff & sediment',
    codMgL: 44,
    mitigationNote: 'Vegetated buffer strip operational; baseline turbidity remains within Class B bathing norm.',
    lastInspected: '5 days ago',
  },
  {
    id: 'drain-devtal-link',
    name: 'Devtal / Ranital Overflow Link',
    zoneId: 'saraswati',
    zoneName: 'Saraswati Ghat',
    wardArea: 'Devtal / Nagina Ghat Road',
    flowMld: 5.7,
    sewerConnection: 'Unconnected',
    stpTarget: 'Kathonda STP (Pending Link)',
    riskLevel: 'High Untreated Risk',
    primaryContaminant: 'Unconnected household wastewater & dairy wash',
    codMgL: 176,
    mitigationNote: 'Missing 450m rising-main connector causes continuous seepage into southern tributary channel.',
    lastInspected: 'Yesterday',
  },
  {
    id: 'drain-dhuandhar-check',
    name: 'Dhuandhar South Bank Spillway',
    zoneId: 'bhedaghat',
    zoneName: 'Bhedaghat (Marble Gorge)',
    wardArea: 'Dhuandhar Viewpoint Zone',
    flowMld: 0.9,
    sewerConnection: 'Diverted to STP',
    stpTarget: 'Bhedaghat Treatment Node',
    riskLevel: 'Monitored',
    primaryContaminant: 'Minimal organic load; occasional food-stall runoff',
    codMgL: 38,
    mitigationNote: 'Routine weekly grab-sampling active; grease traps enforced for kiosk cluster.',
    lastInspected: 'Today',
  },
];

export const INITIAL_CITIZEN_REPORTS: CitizenReport[] = [
  {
    id: 'rep-101',
    zoneId: 'gwarighat',
    zoneName: 'Gwarighat (Main Stretch)',
    issueType: 'Untreated Drain Discharge',
    severity: 'Critical',
    reporter: 'Ananya Verma (Ward 52)',
    notes: 'Dark grey outflow bypassing the Khandari interceptor gate near the lower steps with strong septic odor since 06:30.',
    timestamp: 'Today, 07:45',
    status: 'Verified',
  },
  {
    id: 'rep-102',
    zoneId: 'tilwara',
    zoneName: 'Tilwara Ghat',
    issueType: 'Floating Waste',
    severity: 'Moderate',
    reporter: 'Raghavendra Patel',
    notes: 'Cluster of polythene bags and submerged floral garlands accumulating in the eddy beside the old bridge pier.',
    timestamp: 'Today, 06:50',
    status: 'Active',
  },
  {
    id: 'rep-103',
    zoneId: 'saraswati',
    zoneName: 'Saraswati Ghat',
    issueType: 'Sewer Overflow',
    severity: 'High',
    reporter: 'Meera Tiwari',
    notes: 'Manhole surcharge near feeder culvert sending untreated froth into the side channel.',
    timestamp: 'Yesterday, 18:20',
    status: 'Active',
  },
  {
    id: 'rep-104',
    zoneId: 'bhedaghat',
    zoneName: 'Bhedaghat (Marble Gorge)',
    issueType: 'Bank Dumping',
    severity: 'Low',
    reporter: 'Narmada Ghat Volunteer Group',
    notes: 'Plastic bottles cleared from upper tourist steps; bin capacity near boat stand needs twice-daily pickup.',
    timestamp: 'Yesterday, 11:10',
    status: 'Resolved',
  },
];

export const ISSUE_TYPES: IssueType[] = [
  'Untreated Drain Discharge',
  'Floating Waste',
  'Sewer Overflow',
  'Chemical / Oil Sheen',
  'Bank Dumping',
];

export const SEVERITY_LEVELS: SeverityLevel[] = ['Critical', 'High', 'Moderate', 'Low'];

const SEVERITY_SCORE_PENALTY: Record<SeverityLevel, number> = {
  Critical: 5,
  High: 3.5,
  Moderate: 2,
  Low: 0.8,
};

export function computeLiveGhatStretches(
  baseStretches: GhatStretch[],
  reports: CitizenReport[],
): ComputedGhatStretch[] {
  return baseStretches.map((stretch) => {
    const activeReports = reports.filter(
      (r) => r.zoneId === stretch.id && r.status !== 'Resolved',
    );
    // Exclude pre-seeded baseline impact for the initial reports that are already priced into baseScore
    const extraReports = activeReports.filter(
      (r) => !['rep-101', 'rep-102', 'rep-103'].includes(r.id),
    );

    const penalty = extraReports.reduce(
      (acc, r) => acc + SEVERITY_SCORE_PENALTY[r.severity],
      0,
    );

    const liveScore = Math.max(12, Math.min(98, Math.round(stretch.baseScore - penalty)));
    const bodIncrease = Number((extraReports.length * 0.35).toFixed(1));
    const doDrop = Number((extraReports.length * 0.15).toFixed(1));
    const turbIncrease = Number((extraReports.length * 1.4).toFixed(1));

    const liveBodMgL = Number((stretch.bodMgL + bodIncrease).toFixed(1));
    const liveDoMgL = Math.max(2.0, Number((stretch.doMgL - doDrop).toFixed(1)));
    const liveTurbidityNtu = Number((stretch.turbidityNtu + turbIncrease).toFixed(1));

    let effectiveRisk: RiskLevel = stretch.riskLevel;
    if (liveScore < 58) {
      effectiveRisk = 'High Untreated Risk';
    } else if (liveScore < 75) {
      effectiveRisk = 'Moderate';
    } else {
      effectiveRisk = 'Monitored';
    }

    return {
      ...stretch,
      liveScore,
      liveDoMgL,
      liveBodMgL,
      liveTurbidityNtu,
      activeReportCount: activeReports.length,
      scoreDelta: liveScore - stretch.baseScore,
      effectiveRisk,
    };
  });
}

export function getHealthBandLabel(score: number): {
  label: string;
  tone: 'emerald' | 'amber' | 'red';
} {
  if (score >= 75) {
    return { label: 'Healthy / Monitored', tone: 'emerald' };
  }
  if (score >= 58) {
    return { label: 'Moderate Stress', tone: 'amber' };
  }
  return { label: 'High Discharge Stress', tone: 'red' };
}
