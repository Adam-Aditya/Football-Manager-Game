import type { Club, LeagueTier } from '../types/game'

function mkDeClub(
  id: string,
  name: string,
  shortName: string,
  league: LeagueTier,
  city: string,
  stadium: string,
  capacity: number,
  reputation: number,
  primaryColor: string,
  secondaryColor: string,
  foundedYear = 1900,
  isReserveTeam = false,
  parentClubId?: string
): Club {
  const is1 = league === 'de_bundesliga'
  const is2 = league === 'de_2_bundesliga'

  // Bundesliga aligned with Premier League / LaLiga / Serie A top tier; stepped down to 2. Bundesliga & 3. Liga
  const budgetIdr = is1
    ? 360_000_000_000 + Math.max(0, reputation - 74) * 35_000_000_000
    : is2
      ? 52_000_000_000 + Math.max(0, reputation - 64) * 5_000_000_000
      : 11_000_000_000 + Math.max(0, reputation - 54) * 1_100_000_000

  const wageBudgetWeeklyIdr = is1
    ? 10_000_000_000 + Math.max(0, reputation - 74) * 900_000_000
    : is2
      ? 1_500_000_000 + Math.max(0, reputation - 64) * 150_000_000
      : 360_000_000 + Math.max(0, reputation - 54) * 32_000_000

  const valuationIdr = is1 ? budgetIdr * 8.5 : is2 ? budgetIdr * 4.8 : budgetIdr * 3.2
  const staffLevel = is1 ? (reputation >= 82 ? 5 : 4) : is2 ? 3 : 2
  const trainingFacilities = is1 ? (reputation >= 82 ? 5 : 4) : is2 ? 3 : 2
  const youthAcademy = is1 ? (reputation >= 80 ? 5 : 4) : is2 ? 3.5 : 2.5

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/de/${parentClubId ?? id}.png`,
    league,
    city,
    clubStatus: 'Profesional',
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    managerName: `Trainer ${shortName}`,
    budgetIdr,
    wageBudgetWeeklyIdr,
    wageCapWeeklyIdr: wageBudgetWeeklyIdr,
    valuationIdr,
    fanLoyalty: is1 ? 88 : is2 ? 78 : 68,
    boardConfidence: 75,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    tacticalStyle: 'Gegenpress',
    tacticalTempo: 'Cepat',
    defensiveLine: 'Tinggi',
    foundedYear,
    staffLevel,
    trainingFacilities,
    youthAcademy,
    trophies: [],
    clubHistory: [],
    isReserveTeam,
    parentClubId,
  }
}

export const GERMAN_CLUBS: Club[] = [
  // ==========================================
  // TIER 1: BUNDESLIGA (18 KLUB)
  // ==========================================
  mkDeClub('de-bayern', 'FC Bayern München', 'Bayern', 'de_bundesliga', 'München', 'Allianz Arena', 75024, 91, '#DC052D', '#FFFFFF', 1900),
  mkDeClub('de-leverkusen', 'Bayer 04 Leverkusen', 'Leverkusen', 'de_bundesliga', 'Leverkusen', 'BayArena', 30210, 86, '#E32221', '#000000', 1904),
  mkDeClub('de-dortmund', 'Borussia Dortmund', 'Dortmund', 'de_bundesliga', 'Dortmund', 'Signal Iduna Park', 81365, 86, '#FDE100', '#000000', 1909),
  mkDeClub('de-leipzig', 'RB Leipzig', 'Leipzig', 'de_bundesliga', 'Leipzig', 'Red Bull Arena', 47069, 84, '#DD0741', '#FFFFFF', 2009),
  mkDeClub('de-stuttgart', 'VfB Stuttgart', 'Stuttgart', 'de_bundesliga', 'Stuttgart', 'MHPArena', 60058, 82, '#E32219', '#FFFFFF', 1893),
  mkDeClub('de-frankfurt', 'Eintracht Frankfurt', 'Frankfurt', 'de_bundesliga', 'Frankfurt', 'Deutsche Bank Park', 58000, 82, '#E1000F', '#000000', 1899),
  mkDeClub('de-freiburg', 'SC Freiburg', 'Freiburg', 'de_bundesliga', 'Freiburg', 'Europa-Park Stadion', 34700, 79, '#000000', '#E30613', 1904),
  mkDeClub('de-hoffenheim', 'TSG 1899 Hoffenheim', 'Hoffenheim', 'de_bundesliga', 'Sinsheim', 'PreZero Arena', 30150, 78, '#1961B5', '#FFFFFF', 1899),
  mkDeClub('de-werder', 'SV Werder Bremen', 'Werder', 'de_bundesliga', 'Bremen', 'Weserstadion', 42100, 78, '#1D9053', '#FFFFFF', 1899),
  mkDeClub('de-wolfsburg', 'VfL Wolfsburg', 'Wolfsburg', 'de_bundesliga', 'Wolfsburg', 'Volkswagen Arena', 28917, 78, '#65B32E', '#FFFFFF', 1945),
  mkDeClub('de-augsburg', 'FC Augsburg', 'Augsburg', 'de_bundesliga', 'Augsburg', 'WWK Arena', 30660, 76, '#BA3733', '#FFFFFF', 1907),
  mkDeClub('de-gladbach', 'Borussia Mönchengladbach', 'Gladbach', 'de_bundesliga', 'Mönchengladbach', 'Borussia-Park', 54042, 78, '#000000', '#FFFFFF', 1900),
  mkDeClub('de-mainz', '1. FSV Mainz 05', 'Mainz', 'de_bundesliga', 'Mainz', 'MEWA Arena', 33305, 76, '#C3141E', '#FFFFFF', 1905),
  mkDeClub('de-union-berlin', '1. FC Union Berlin', 'Union Berlin', 'de_bundesliga', 'Berlin', 'Stadion An der Alten Försterei', 22012, 77, '#EB1923', '#FFFFFF', 1966),
  mkDeClub('de-bochum', 'VfL Bochum', 'Bochum', 'de_bundesliga', 'Bochum', 'Vonovia Ruhrstadion', 26000, 74, '#005CA9', '#FFFFFF', 1848),
  mkDeClub('de-heidenheim', '1. FC Heidenheim', 'Heidenheim', 'de_bundesliga', 'Heidenheim', 'Voith-Arena', 15000, 75, '#E2001A', '#003A70', 1846),
  mkDeClub('de-st-pauli', 'FC St. Pauli', 'St. Pauli', 'de_bundesliga', 'Hamburg', 'Millerntor-Stadion', 29546, 74, '#624839', '#FFFFFF', 1910),
  mkDeClub('de-holstein-kiel', 'Holstein Kiel', 'Kiel', 'de_bundesliga', 'Kiel', 'Holstein-Stadion', 15034, 73, '#004E9E', '#E30613', 1900),

  // ==========================================
  // TIER 2: 2. BUNDESLIGA (18 KLUB)
  // ==========================================
  mkDeClub('de-koln', '1. FC Köln', 'Köln', 'de_2_bundesliga', 'Köln', 'RheinEnergieStadion', 50000, 74, '#ED1C24', '#FFFFFF', 1948),
  mkDeClub('de-hsv', 'Hamburger SV', 'HSV', 'de_2_bundesliga', 'Hamburg', 'Volksparkstadion', 57000, 74, '#005CA9', '#FFFFFF', 1887),
  mkDeClub('de-fortuna', 'Fortuna Düsseldorf', 'Düsseldorf', 'de_2_bundesliga', 'Düsseldorf', 'Merkur Spiel-Arena', 54600, 72, '#EE1C25', '#FFFFFF', 1895),
  mkDeClub('de-ksc', 'Karlsruher SC', 'Karlsruhe', 'de_2_bundesliga', 'Karlsruhe', 'BBBank Wildpark', 34302, 70, '#004A99', '#FFFFFF', 1894),
  mkDeClub('de-hannover', 'Hannover 96', 'Hannover', 'de_2_bundesliga', 'Hannover', 'Heinz von Heiden Arena', 49200, 71, '#1E823C', '#000000', 1896),
  mkDeClub('de-paderborn', 'SC Paderborn 07', 'Paderborn', 'de_2_bundesliga', 'Paderborn', 'Home Deluxe Arena', 15000, 70, '#005CA9', '#000000', 1907),
  mkDeClub('de-hertha', 'Hertha BSC', 'Hertha', 'de_2_bundesliga', 'Berlin', 'Olympiastadion', 74649, 72, '#005CA9', '#FFFFFF', 1892),
  mkDeClub('de-kaiserslautern', '1. FC Kaiserslautern', 'Lautern', 'de_2_bundesliga', 'Kaiserslautern', 'Fritz-Walter-Stadion', 49850, 70, '#E30613', '#FFFFFF', 1900),
  mkDeClub('de-nurnberg', '1. FC Nürnberg', 'Nürnberg', 'de_2_bundesliga', 'Nürnberg', 'Max-Morlock-Stadion', 50000, 70, '#8B0029', '#FFFFFF', 1900),
  mkDeClub('de-furth', 'SpVgg Greuther Fürth', 'Fürth', 'de_2_bundesliga', 'Fürth', 'Sportpark Ronhof', 16626, 68, '#008B45', '#FFFFFF', 1903),
  mkDeClub('de-schalke', 'FC Schalke 04', 'Schalke', 'de_2_bundesliga', 'Gelsenkirchen', 'Veltins-Arena', 62271, 72, '#004D9D', '#FFFFFF', 1904),
  mkDeClub('de-elversberg', 'SV Elversberg', 'Elversberg', 'de_2_bundesliga', 'Spiesen-Elversberg', 'Ursapharm-Arena', 10000, 68, '#000000', '#FFFFFF', 1907),
  mkDeClub('de-magdeburg', '1. FC Magdeburg', 'Magdeburg', 'de_2_bundesliga', 'Magdeburg', 'Avnet Arena', 30098, 69, '#0066B3', '#FFFFFF', 1965),
  mkDeClub('de-braunschweig', 'Eintracht Braunschweig', 'Braunschweig', 'de_2_bundesliga', 'Braunschweig', 'Eintracht-Stadion', 23325, 67, '#FFCC00', '#004A99', 1895),
  mkDeClub('de-darmstadt', 'SV Darmstadt 98', 'Darmstadt', 'de_2_bundesliga', 'Darmstadt', 'Merck-Stadion am Böllenfalltor', 17810, 69, '#004E9E', '#FFFFFF', 1898),
  mkDeClub('de-ulm', 'SSV Ulm 1846', 'Ulm', 'de_2_bundesliga', 'Ulm', 'Donaustadion', 19500, 65, '#000000', '#FFFFFF', 1846),
  mkDeClub('de-munster', 'Preußen Münster', 'Münster', 'de_2_bundesliga', 'Münster', 'Preußenstadion', 12754, 65, '#008542', '#FFFFFF', 1906),
  mkDeClub('de-regensburg', 'SSV Jahn Regensburg', 'Regensburg', 'de_2_bundesliga', 'Regensburg', 'Jahnstadion Regensburg', 15210, 65, '#E30613', '#FFFFFF', 1907),

  // ==========================================
  // TIER 3: 3. LIGA (20 KLUB)
  // ==========================================
  mkDeClub('de-bielefeld', 'Arminia Bielefeld', 'Bielefeld', 'de_3_liga', 'Bielefeld', 'SchücoArena', 27332, 64, '#004E9E', '#000000', 1905),
  mkDeClub('de-dresden', 'SG Dynamo Dresden', 'Dresden', 'de_3_liga', 'Dresden', 'Rudolf-Harbig-Stadion', 32249, 64, '#FFD100', '#000000', 1953),
  mkDeClub('de-saarbrucken', '1. FC Saarbrücken', 'Saarbrücken', 'de_3_liga', 'Saarbrücken', 'Ludwigsparkstadion', 16003, 62, '#004B93', '#000000', 1903),
  mkDeClub('de-cottbus', 'FC Energie Cottbus', 'Cottbus', 'de_3_liga', 'Cottbus', 'LEAG Energie Stadion', 22528, 61, '#E30613', '#FFFFFF', 1966),
  mkDeClub('de-sandhausen', 'SV Sandhausen', 'Sandhausen', 'de_3_liga', 'Sandhausen', 'GP Stadion am Hardtwald', 15414, 61, '#000000', '#FFFFFF', 1916),
  mkDeClub('de-viktoria-koln', 'FC Viktoria Köln', 'Viktoria Köln', 'de_3_liga', 'Köln', 'Sportpark Höhenberg', 8343, 60, '#E30613', '#000000', 1904),
  mkDeClub('de-wehen', 'SV Wehen Wiesbaden', 'Wiesbaden', 'de_3_liga', 'Wiesbaden', 'BRITA-Arena', 15295, 62, '#E30613', '#000000', 1926),
  mkDeClub('de-hansa', 'FC Hansa Rostock', 'Rostock', 'de_3_liga', 'Rostock', 'Ostseestadion', 29000, 63, '#004B93', '#FFFFFF', 1965),
  mkDeClub('de-ingolstadt', 'FC Ingolstadt 04', 'Ingolstadt', 'de_3_liga', 'Ingolstadt', 'Audi-Sportpark', 15200, 61, '#E30613', '#000000', 2004),
  mkDeClub('de-1860', 'TSV 1860 München', '1860 München', 'de_3_liga', 'München', 'Grünwalder Stadion', 15000, 62, '#0090D4', '#FFFFFF', 1860),
  mkDeClub('de-essen', 'Rot-Weiss Essen', 'RW Essen', 'de_3_liga', 'Essen', 'Stadion an der Hafenstraße', 20650, 61, '#E30613', '#FFFFFF', 1907),
  mkDeClub('de-aachen', 'Alemannia Aachen', 'Aachen', 'de_3_liga', 'Aachen', 'Tivoli', 32960, 60, '#FFCC00', '#000000', 1900),
  mkDeClub('de-mannheim', 'SV Waldhof Mannheim', 'Mannheim', 'de_3_liga', 'Mannheim', 'Carl-Benz-Stadion', 24302, 60, '#004B93', '#000000', 1907),
  mkDeClub('de-osnabruck', 'VfL Osnabrück', 'Osnabrück', 'de_3_liga', 'Osnabrück', 'Bremer Brücke', 15741, 61, '#582C83', '#FFFFFF', 1899),
  mkDeClub('de-aue', 'FC Erzgebirge Aue', 'Aue', 'de_3_liga', 'Aue-Bad Schlema', 'Erzgebirgsstadion', 16485, 61, '#5F259F', '#FFFFFF', 1946),
  mkDeClub('de-unterhaching', 'SpVgg Unterhaching', 'Unterhaching', 'de_3_liga', 'Unterhaching', 'uhlsport PARK', 15053, 59, '#E30613', '#004B93', 1925),
  mkDeClub('de-stuttgart-2', 'VfB Stuttgart II', 'Stuttgart II', 'de_3_liga', 'Stuttgart', 'WIRmachenDRUCK Arena', 10001, 58, '#E32219', '#FFFFFF', 1893, true, 'de-stuttgart'),
  mkDeClub('de-dortmund-2', 'Borussia Dortmund II', 'Dortmund II', 'de_3_liga', 'Dortmund', 'Stadion Rote Erde', 9999, 59, '#FDE100', '#000000', 1909, true, 'de-dortmund'),
  mkDeClub('de-hannover-2', 'Hannover 96 II', 'Hannover II', 'de_3_liga', 'Hannover', 'Eilenriedestadion', 5001, 57, '#1E823C', '#000000', 1896, true, 'de-hannover'),
  mkDeClub('de-verl', 'SC Verl', 'Verl', 'de_3_liga', 'Verl', 'Sportclub Arena', 5207, 59, '#000000', '#FFFFFF', 1924),
]

export const GERMAN_U19_PARENT_IDS = [
  'de-bayern',
  'de-leverkusen',
  'de-dortmund',
  'de-leipzig',
  'de-stuttgart',
  'de-frankfurt',
  'de-freiburg',
  'de-hoffenheim',
  'de-werder',
  'de-wolfsburg',
  'de-augsburg',
  'de-gladbach',
  'de-mainz',
  'de-union-berlin',
  'de-bochum',
  'de-heidenheim',
  'de-st-pauli',
  'de-holstein-kiel',
  'de-koln',
  'de-hsv',
  'de-fortuna',
  'de-hertha',
  'de-schalke',
  'de-nurnberg',
] as const

export const GERMAN_U19_TEAMS_CONFIG: Record<string, { name: string; shortName: string }> = {
  'de-bayern': { name: 'FC Bayern München U19', shortName: 'Bayern U19' },
  'de-leverkusen': { name: 'Bayer 04 Leverkusen U19', shortName: 'Leverkusen U19' },
  'de-dortmund': { name: 'Borussia Dortmund U19', shortName: 'Dortmund U19' },
  'de-leipzig': { name: 'RB Leipzig U19', shortName: 'Leipzig U19' },
  'de-stuttgart': { name: 'VfB Stuttgart U19', shortName: 'Stuttgart U19' },
  'de-frankfurt': { name: 'Eintracht Frankfurt U19', shortName: 'Frankfurt U19' },
  'de-freiburg': { name: 'SC Freiburg U19', shortName: 'Freiburg U19' },
  'de-hoffenheim': { name: 'TSG 1899 Hoffenheim U19', shortName: 'Hoffenheim U19' },
  'de-werder': { name: 'SV Werder Bremen U19', shortName: 'Werder U19' },
  'de-wolfsburg': { name: 'VfL Wolfsburg U19', shortName: 'Wolfsburg U19' },
  'de-augsburg': { name: 'FC Augsburg U19', shortName: 'Augsburg U19' },
  'de-gladbach': { name: 'Borussia Mönchengladbach U19', shortName: 'Gladbach U19' },
  'de-mainz': { name: '1. FSV Mainz 05 U19', shortName: 'Mainz U19' },
  'de-union-berlin': { name: '1. FC Union Berlin U19', shortName: 'Union U19' },
  'de-bochum': { name: 'VfL Bochum U19', shortName: 'Bochum U19' },
  'de-heidenheim': { name: '1. FC Heidenheim U19', shortName: 'Heidenheim U19' },
  'de-st-pauli': { name: 'FC St. Pauli U19', shortName: 'St. Pauli U19' },
  'de-holstein-kiel': { name: 'Holstein Kiel U19', shortName: 'Kiel U19' },
  'de-koln': { name: '1. FC Köln U19', shortName: 'Köln U19' },
  'de-hsv': { name: 'Hamburger SV U19', shortName: 'HSV U19' },
  'de-fortuna': { name: 'Fortuna Düsseldorf U19', shortName: 'Fortuna U19' },
  'de-hertha': { name: 'Hertha BSC U19', shortName: 'Hertha U19' },
  'de-schalke': { name: 'FC Schalke 04 U19', shortName: 'Schalke U19' },
  'de-nurnberg': { name: '1. FC Nürnberg U19', shortName: 'Nürnberg U19' },
}

export function buildGermanU19Club(parent: Club): Club {
  const cfg = GERMAN_U19_TEAMS_CONFIG[parent.id]
  return {
    id: `${parent.id}-u19`,
    name: cfg?.name ?? `${parent.name} U19`,
    shortName: cfg?.shortName ?? `${parent.shortName} U19`,
    logoUrl: parent.logoUrl,
    managerName: `U19 Trainer ${parent.shortName}`,
    city: parent.city,
    stadium: `${parent.stadium} (Jugend)`,
    capacity: 2500,
    league: 'de_u19_nachwuchsliga',
    clubStatus: 'Profesional',
    reputation: Math.max(46, parent.reputation - 24),
    primaryColor: parent.primaryColor,
    secondaryColor: parent.secondaryColor,
    budgetIdr: 5_000_000_000,
    wageBudgetWeeklyIdr: 120_000_000,
    wageCapWeeklyIdr: 120_000_000,
    valuationIdr: 18_000_000_000,
    fanLoyalty: 65,
    boardConfidence: 75,
    formation: parent.formation,
    mentality: 'Balanced',
    staffLevel: 3,
    trainingFacilities: parent.trainingFacilities,
    youthAcademy: parent.youthAcademy,
    trophies: [],
    clubHistory: [],
    isReserveTeam: true,
    parentClubId: parent.id,
  }
}
