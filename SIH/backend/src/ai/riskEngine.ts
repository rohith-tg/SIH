/**
 * JalRaksha AI Risk Engine
 * Pure TypeScript implementation — no external ML dependencies
 * 
 * Calculates 0-100 risk score based on:
 * - Water quality parameters (pH, turbidity, TDS, temperature, coliform)
 * - Disease reports (diarrhea, vomiting, fever cases)
 * - Environmental conditions (rainfall, flood)
 * - Sanitation status
 * - Historical trend
 */

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type RiskTrend = 'improving' | 'stable' | 'worsening' | 'rapidly_worsening';

export interface RiskInput {
  // Water quality (0-40 points contribution)
  pH?: number;             // normal 6.5–8.5
  turbidity?: number;      // NTU, normal <4
  tds?: number;            // mg/L, normal <500
  temperature?: number;    // °C, normal 15–30
  coliformCount?: number;  // CFU/100ml, safe = 0

  // Disease reports (0-30 points contribution)
  diarrheaCases?: number;
  vomitingCases?: number;
  feverCases?: number;
  totalPopulation?: number;

  // Environmental (0-20 points contribution)
  rainfall?: number;       // mm/day
  floodCondition?: boolean;
  recentFloodDays?: number; // days since last flood

  // Sanitation (0-10 points contribution)
  sanitationScore?: number; // 0-100, higher = better sanitation

  // Historical
  historicalAvg7Day?: number; // average risk score last 7 days
  previousScore?: number;     // previous assessment score
}

export interface RiskFactor {
  key: string;
  label: string;
  value: number | string | boolean;
  contribution: number;
  description: string;
  severity: 'safe' | 'warning' | 'danger' | 'critical';
}

export interface RiskOutput {
  score: number;
  level: RiskLevel;
  trend: RiskTrend;
  factors: RiskFactor[];
  recommendations: string[];
  waterQualityScore: number;
  diseaseScore: number;
  environmentalScore: number;
  sanitationScore: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getLevel(score: number): RiskLevel {
  if (score < 25) return 'low';
  if (score < 50) return 'moderate';
  if (score < 75) return 'high';
  return 'critical';
}

function getTrend(current: number, previous?: number, historicalAvg?: number): RiskTrend {
  const baseline = historicalAvg ?? previous ?? current;
  const delta = current - baseline;
  if (delta > 20) return 'rapidly_worsening';
  if (delta > 5) return 'worsening';
  if (delta < -5) return 'improving';
  return 'stable';
}

/**
 * Water quality sub-score (max 40 points)
 */
function calcWaterScore(input: RiskInput): { score: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  let score = 0;

  // pH (max 8 points)
  if (input.pH !== undefined) {
    const pH = input.pH;
    let phScore = 0;
    let phSeverity: RiskFactor['severity'] = 'safe';
    let phDesc = '';
    if (pH < 5.0 || pH > 9.5) {
      phScore = 8; phSeverity = 'critical'; phDesc = `pH ${pH.toFixed(1)} is dangerously outside safe range (6.5–8.5) — water is highly unsafe`;
    } else if (pH < 6.0 || pH > 9.0) {
      phScore = 6; phSeverity = 'danger'; phDesc = `pH ${pH.toFixed(1)} is significantly outside safe range — high contamination risk`;
    } else if (pH < 6.5 || pH > 8.5) {
      phScore = 3; phSeverity = 'warning'; phDesc = `pH ${pH.toFixed(1)} is slightly outside optimal range`;
    } else {
      phScore = 0; phSeverity = 'safe'; phDesc = `pH ${pH.toFixed(1)} is within safe range (6.5–8.5)`;
    }
    score += phScore;
    factors.push({ key: 'pH', label: 'Water pH', value: pH, contribution: phScore, description: phDesc, severity: phSeverity });
  }

  // Turbidity (max 10 points)
  if (input.turbidity !== undefined) {
    const t = input.turbidity;
    let tScore = 0;
    let tSev: RiskFactor['severity'] = 'safe';
    let tDesc = '';
    if (t > 100) {
      tScore = 10; tSev = 'critical'; tDesc = `Turbidity ${t} NTU — extremely high, water is visibly contaminated`;
    } else if (t > 25) {
      tScore = 8; tSev = 'danger'; tDesc = `Turbidity ${t} NTU — very high, pathogen contamination likely`;
    } else if (t > 10) {
      tScore = 5; tSev = 'danger'; tDesc = `Turbidity ${t} NTU — high, above WHO safe limit of 4 NTU`;
    } else if (t > 4) {
      tScore = 3; tSev = 'warning'; tDesc = `Turbidity ${t} NTU — above WHO safe limit of 4 NTU`;
    } else {
      tScore = 0; tSev = 'safe'; tDesc = `Turbidity ${t} NTU — within safe range (<4 NTU)`;
    }
    score += tScore;
    factors.push({ key: 'turbidity', label: 'Water Turbidity', value: `${t} NTU`, contribution: tScore, description: tDesc, severity: tSev });
  }

  // TDS (max 8 points)
  if (input.tds !== undefined) {
    const tds = input.tds;
    let tdsScore = 0;
    let tdsSev: RiskFactor['severity'] = 'safe';
    let tdsDesc = '';
    if (tds > 1500) {
      tdsScore = 8; tdsSev = 'critical'; tdsDesc = `TDS ${tds} mg/L — extremely high, water unfit for consumption`;
    } else if (tds > 1000) {
      tdsScore = 6; tdsSev = 'danger'; tdsDesc = `TDS ${tds} mg/L — high, above WHO limit of 500 mg/L`;
    } else if (tds > 500) {
      tdsScore = 3; tdsSev = 'warning'; tdsDesc = `TDS ${tds} mg/L — slightly above WHO recommended limit`;
    } else {
      tdsScore = 0; tdsSev = 'safe'; tdsDesc = `TDS ${tds} mg/L — within safe range (<500 mg/L)`;
    }
    score += tdsScore;
    factors.push({ key: 'tds', label: 'Total Dissolved Solids', value: `${tds} mg/L`, contribution: tdsScore, description: tdsDesc, severity: tdsSev });
  }

  // Coliform (max 10 points)
  if (input.coliformCount !== undefined) {
    const c = input.coliformCount;
    let cScore = 0;
    let cSev: RiskFactor['severity'] = 'safe';
    let cDesc = '';
    if (c > 1000) {
      cScore = 10; cSev = 'critical'; cDesc = `Coliform ${c} CFU/100ml — severe fecal contamination detected`;
    } else if (c > 100) {
      cScore = 8; cSev = 'danger'; cDesc = `Coliform ${c} CFU/100ml — high fecal contamination`;
    } else if (c > 10) {
      cScore = 5; cSev = 'danger'; cDesc = `Coliform ${c} CFU/100ml — coliform bacteria present`;
    } else if (c > 0) {
      cScore = 2; cSev = 'warning'; cDesc = `Coliform ${c} CFU/100ml — trace contamination (WHO safe = 0)`;
    } else {
      cScore = 0; cSev = 'safe'; cDesc = `No coliform detected — water microbiologically safe`;
    }
    score += cScore;
    factors.push({ key: 'coliform', label: 'Coliform Count', value: `${c} CFU/100ml`, contribution: cScore, description: cDesc, severity: cSev });
  }

  // Temperature (max 4 points — indirect risk)
  if (input.temperature !== undefined) {
    const temp = input.temperature;
    let tempScore = 0;
    let tempSev: RiskFactor['severity'] = 'safe';
    if (temp > 35) {
      tempScore = 4; tempSev = 'danger';
    } else if (temp > 30) {
      tempScore = 2; tempSev = 'warning';
    }
    if (tempScore > 0) {
      factors.push({
        key: 'temperature', label: 'Water Temperature', value: `${temp}°C`,
        contribution: tempScore, description: `High water temperature ${temp}°C promotes bacterial growth`, severity: tempSev
      });
    }
    score += tempScore;
  }

  return { score: clamp(score, 0, 40), factors };
}

/**
 * Disease report sub-score (max 30 points)
 */
function calcDiseaseScore(input: RiskInput): { score: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  let score = 0;
  const pop = input.totalPopulation || 1000;

  // Diarrhea cases (max 12 points)
  if (input.diarrheaCases !== undefined && input.diarrheaCases > 0) {
    const rate = (input.diarrheaCases / pop) * 1000;
    let dScore = 0;
    let dSev: RiskFactor['severity'] = 'safe';
    let dDesc = '';
    if (rate > 50 || input.diarrheaCases > 30) {
      dScore = 12; dSev = 'critical'; dDesc = `${input.diarrheaCases} diarrhea cases — potential outbreak detected`;
    } else if (rate > 20 || input.diarrheaCases > 10) {
      dScore = 9; dSev = 'danger'; dDesc = `${input.diarrheaCases} diarrhea cases — elevated above normal`;
    } else if (rate > 5 || input.diarrheaCases > 3) {
      dScore = 5; dSev = 'warning'; dDesc = `${input.diarrheaCases} diarrhea cases reported`;
    } else {
      dScore = 2; dSev = 'warning'; dDesc = `${input.diarrheaCases} diarrhea case(s) reported`;
    }
    score += dScore;
    factors.push({ key: 'diarrhea', label: 'Diarrhea Cases', value: input.diarrheaCases, contribution: dScore, description: dDesc, severity: dSev });
  }

  // Vomiting cases (max 10 points)
  if (input.vomitingCases !== undefined && input.vomitingCases > 0) {
    const vScore = Math.min(10, Math.round((input.vomitingCases / Math.max(input.diarrheaCases || 1, 1)) * 5 + (input.vomitingCases > 5 ? 5 : input.vomitingCases)));
    const vSev: RiskFactor['severity'] = vScore > 7 ? 'critical' : vScore > 4 ? 'danger' : 'warning';
    score += vScore;
    factors.push({ key: 'vomiting', label: 'Vomiting Cases', value: input.vomitingCases, contribution: vScore, description: `${input.vomitingCases} vomiting cases — combined with diarrhea indicates water-borne pathogen`, severity: vSev });
  }

  // Fever cases (max 8 points)
  if (input.feverCases !== undefined && input.feverCases > 0) {
    let fScore = 0;
    if (input.feverCases > 20) fScore = 8;
    else if (input.feverCases > 10) fScore = 6;
    else if (input.feverCases > 5) fScore = 4;
    else fScore = 2;
    const fSev: RiskFactor['severity'] = fScore > 5 ? 'danger' : 'warning';
    score += fScore;
    factors.push({ key: 'fever', label: 'Fever Cases', value: input.feverCases, contribution: fScore, description: `${input.feverCases} fever cases — may indicate typhoid or other water-borne infection`, severity: fSev });
  }

  return { score: clamp(score, 0, 30), factors };
}

/**
 * Environmental sub-score (max 20 points)
 */
function calcEnvironmentalScore(input: RiskInput): { score: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  let score = 0;

  // Rainfall (max 12 points)
  if (input.rainfall !== undefined) {
    const r = input.rainfall;
    let rScore = 0;
    let rSev: RiskFactor['severity'] = 'safe';
    let rDesc = '';
    if (r > 150) {
      rScore = 12; rSev = 'critical'; rDesc = `Extremely heavy rainfall ${r}mm/day — severe contamination and flood risk`;
    } else if (r > 80) {
      rScore = 9; rSev = 'danger'; rDesc = `Heavy rainfall ${r}mm/day — runoff contaminating water sources`;
    } else if (r > 40) {
      rScore = 6; rSev = 'warning'; rDesc = `Moderate-heavy rainfall ${r}mm/day — increased contamination risk`;
    } else if (r > 20) {
      rScore = 3; rSev = 'warning'; rDesc = `Moderate rainfall ${r}mm/day`;
    } else {
      rSev = 'safe'; rDesc = `Normal rainfall ${r}mm/day`;
    }
    score += rScore;
    if (rScore > 0) {
      factors.push({ key: 'rainfall', label: 'Rainfall', value: `${r} mm/day`, contribution: rScore, description: rDesc, severity: rSev });
    }
  }

  // Flood condition (max 8 points)
  if (input.floodCondition) {
    score += 8;
    factors.push({ key: 'flood', label: 'Flood Condition', value: 'Active', contribution: 8, description: 'Active flood condition detected — water sources likely contaminated by floodwater', severity: 'critical' });
  } else if (input.recentFloodDays !== undefined && input.recentFloodDays < 7) {
    const fScore = Math.max(0, 6 - input.recentFloodDays);
    score += fScore;
    factors.push({ key: 'recentFlood', label: 'Recent Flood', value: `${input.recentFloodDays} days ago`, contribution: fScore, description: `Flood ${input.recentFloodDays} days ago — residual contamination still possible`, severity: 'danger' });
  }

  return { score: clamp(score, 0, 20), factors };
}

/**
 * Sanitation sub-score (max 10 points)
 */
function calcSanitationScore(input: RiskInput): { score: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  let score = 0;

  if (input.sanitationScore !== undefined) {
    // Lower sanitation = higher risk
    const inverted = 100 - input.sanitationScore;
    const sScore = Math.round((inverted / 100) * 10);
    const sSev: RiskFactor['severity'] = sScore > 7 ? 'danger' : sScore > 4 ? 'warning' : 'safe';
    score += sScore;
    factors.push({
      key: 'sanitation', label: 'Sanitation Score', value: `${input.sanitationScore}/100`,
      contribution: sScore, description: `Sanitation score ${input.sanitationScore}/100 — ${input.sanitationScore < 40 ? 'poor sanitation significantly increases disease risk' : input.sanitationScore < 70 ? 'moderate sanitation needs improvement' : 'adequate sanitation'}`,
      severity: sSev
    });
  }

  return { score: clamp(score, 0, 10), factors };
}

/**
 * Main risk calculation function
 */
export function calculateRisk(input: RiskInput): RiskOutput {
  const waterResult = calcWaterScore(input);
  const diseaseResult = calcDiseaseScore(input);
  const envResult = calcEnvironmentalScore(input);
  const sanResult = calcSanitationScore(input);

  const totalScore = clamp(
    waterResult.score + diseaseResult.score + envResult.score + sanResult.score,
    0, 100
  );

  const allFactors = [
    ...waterResult.factors,
    ...diseaseResult.factors,
    ...envResult.factors,
    ...sanResult.factors,
  ].sort((a, b) => b.contribution - a.contribution);

  const level = getLevel(totalScore);
  const trend = getTrend(totalScore, input.previousScore, input.historicalAvg7Day);

  // Generate recommendations
  const recommendations = generateRecommendations(level, allFactors, input);

  return {
    score: Math.round(totalScore),
    level,
    trend,
    factors: allFactors,
    recommendations,
    waterQualityScore: waterResult.score,
    diseaseScore: diseaseResult.score,
    environmentalScore: envResult.score,
    sanitationScore: sanResult.score,
  };
}

function generateRecommendations(level: RiskLevel, factors: RiskFactor[], input: RiskInput): string[] {
  const recs: string[] = [];
  const topFactors = factors.filter(f => f.contribution > 0);

  if (level === 'critical' || level === 'high') {
    recs.push('⚠️ Issue immediate public health advisory for the area');
    recs.push('🏥 Deploy mobile medical teams to affected villages');
    recs.push('🚰 Distribute safe drinking water (ORS/packaged water) immediately');
  }

  if (topFactors.some(f => f.key === 'turbidity' && f.contribution > 5)) {
    recs.push('🔬 Conduct emergency water quality testing of all sources');
    recs.push('💧 Use chlorination/boiling — do not drink untreated water');
  }

  if (topFactors.some(f => f.key === 'diarrhea' || f.key === 'vomiting')) {
    recs.push('💊 Set up ORS distribution centers at primary health centers');
    recs.push('📋 Register and track all symptomatic cases for outbreak surveillance');
  }

  if (topFactors.some(f => f.key === 'rainfall' || f.key === 'flood')) {
    recs.push('🌊 Close all open wells and ponds until floodwaters recede');
    recs.push('🏕️ Activate emergency water supply protocols');
  }

  if (topFactors.some(f => f.key === 'coliform')) {
    recs.push('🧫 Coliform detected — implement fecal contamination tracing');
    recs.push('🚽 Inspect and repair open defecation areas and latrines near water sources');
  }

  if (topFactors.some(f => f.key === 'sanitation' && f.contribution > 5)) {
    recs.push('🚿 Initiate community sanitation improvement drive');
    recs.push('📢 Conduct hygiene awareness campaign in village');
  }

  if (level === 'low') {
    recs.push('✅ Continue routine monitoring of water quality');
    recs.push('📊 Maintain community health surveillance records');
  }

  if (level === 'moderate') {
    recs.push('🔍 Increase monitoring frequency to daily');
    recs.push('📣 Alert village health workers to watch for symptom clusters');
  }

  return recs.slice(0, 6);
}

export default { calculateRisk };
