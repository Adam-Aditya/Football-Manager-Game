import type { Club, LeagueTier } from '../types/game'

function mkMaClub(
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
  foundedYear = 1956
): Club {
  const isPro = league === 'ma_botola_pro'

  const budgetIdr = isPro
    ? 22_000_000_000 + Math.max(0, reputation - 62) * 3_500_000_000
    : 6_500_000_000 + Math.max(0, reputation - 54) * 1_100_000_000

  const wageBudgetWeeklyIdr = isPro
    ? 680_000_000 + Math.max(0, reputation - 62) * 85_000_000
    : 220_000_000 + Math.max(0, reputation - 54) * 32_000_000

  const valuationIdr = isPro ? budgetIdr * 5.5 : budgetIdr * 3.8
  const staffLevel = isPro ? (reputation >= 72 ? 4 : 3) : 2
  const trainingFacilities = isPro ? (reputation >= 72 ? 4 : 3) : 2
  const youthAcademy = isPro ? (reputation >= 70 ? 4 : 3) : 2

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/${id}.png`,
    league,
    city,
    clubStatus: 'Profesional',
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    managerName: `Pelatih ${shortName}`,
    budgetIdr,
    wageBudgetWeeklyIdr,
    wageCapWeeklyIdr: wageBudgetWeeklyIdr,
    valuationIdr,
    fanLoyalty: isPro ? 78 : 66,
    boardConfidence: 74,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    foundedYear,
    staffLevel,
    trainingFacilities,
    youthAcademy,
    trophies: [],
    clubHistory: [],
  }
}

export const MOROCCAN_CLUBS_DATA: Club[] = [
  // ==================== BOTOLA PRO INWI (16 KLUB) ====================
  mkMaClub('ma-rs-berkane', 'RS Berkane', 'RSB', 'ma_botola_pro', 'Berkane', 'Stade Municipal de Berkane', 15000, 75, '#f97316', '#0f172a', 1938),
  mkMaClub('ma-far-rabat', 'AS FAR Rabat', 'AS FAR', 'ma_botola_pro', 'Rabat', 'Stade Moulay Abdellah', 53000, 76, '#15803d', '#dc2626', 1958),
  mkMaClub('ma-wydad-ac', 'Wydad AC', 'Wydad', 'ma_botola_pro', 'Casablanca', 'Stade Mohammed V', 45891, 77, '#dc2626', '#ffffff', 1937),
  mkMaClub('ma-raja-ca', 'Raja CA', 'Raja', 'ma_botola_pro', 'Casablanca', 'Stade Mohammed V', 45891, 76, '#16a34a', '#ffffff', 1949),
  mkMaClub('ma-fus-rabat', 'FUS Rabat', 'FUS', 'ma_botola_pro', 'Rabat', 'Stade Moulay Hassan', 12000, 71, '#dc2626', '#ffffff', 1946),
  mkMaClub('ma-mas-fes', 'Maghreb de Fès', 'MAS', 'ma_botola_pro', 'Fez', 'Complexe Sportif de Fès', 45000, 71, '#eab308', '#0f172a', 1946),
  mkMaClub('ma-olympic-safi', 'Olympic Safi', 'OCS', 'ma_botola_pro', 'Safi', 'Stade El Massira', 15000, 69, '#1d4ed8', '#dc2626', 1921),
  mkMaClub('ma-difaa-el-jadidi', 'Difaâ El Jadidi', 'DHJ', 'ma_botola_pro', 'El Jadida', 'Stade Ben M\'Hamed El Abdi', 15000, 68, '#16a34a', '#ffffff', 1956),
  mkMaClub('ma-hassania-agadir', 'Hassania Agadir', 'HUSA', 'ma_botola_pro', 'Agadir', 'Stade Adrar', 45480, 69, '#dc2626', '#ffffff', 1946),
  mkMaClub('ma-ir-tanger', 'IR Tanger', 'IRT', 'ma_botola_pro', 'Tangier', 'Stade Ibn Batouta', 65000, 70, '#1d4ed8', '#ffffff', 1983),
  mkMaClub('ma-union-touarga', 'Union Touarga', 'UTS', 'ma_botola_pro', 'Rabat', 'Stade Moulay Hassan', 12000, 67, '#eab308', '#16a34a', 1969),
  mkMaClub('ma-rca-zemamra', 'RCA Zemamra', 'RCAZ', 'ma_botola_pro', 'Zemamra', 'Stade Ahmed Chokri', 5000, 67, '#1d4ed8', '#ffffff', 1977),
  mkMaClub('ma-cod-meknes', 'COD Meknès', 'CODM', 'ma_botola_pro', 'Meknès', 'Stade d\'Honneur de Meknès', 20000, 66, '#dc2626', '#ffffff', 1962),
  mkMaClub('ma-kawkab-marrakech', 'Kawkab Marrakech', 'KACM', 'ma_botola_pro', 'Marrakesh', 'Stade de Marrakech', 45240, 67, '#dc2626', '#ffffff', 1947),
  mkMaClub('ma-yacoub-el-mansour', 'US Yacoub El Mansour', 'USYM', 'ma_botola_pro', 'Rabat', 'Stade Yaacoub El Mansour', 8000, 64, '#15803d', '#ffffff', 1989),
  mkMaClub('ma-olympique-dcheira', 'Olympique Dcheira', 'OD', 'ma_botola_pro', 'Dcheira', 'Stade Ahmed Fana', 8000, 64, '#eab308', '#15803d', 1940),

  // ==================== BOTOLA PRO 2 (16 KLUB) ====================
  mkMaClub('ma-moghreb-tetouan', 'Moghreb Tétouan', 'MAT', 'ma_botola_2', 'Tétouan', 'Stade Saniat Rmel', 15000, 63, '#dc2626', '#ffffff', 1922),
  mkMaClub('ma-js-soualem', 'JS Soualem', 'JSS', 'ma_botola_2', 'Soualem', 'Stade Municipal de Berrechid', 8000, 62, '#eab308', '#0f172a', 1984),
  mkMaClub('ma-scc-mohammedia', 'SCC Mohammédia', 'SCCM', 'ma_botola_2', 'Mohammédia', 'Stade El Bachir', 12000, 62, '#dc2626', '#0f172a', 1948),
  mkMaClub('ma-mc-oujda', 'MC Oujda', 'MCO', 'ma_botola_2', 'Oujda', 'Stade d\'Honneur d\'Oujda', 35000, 62, '#16a34a', '#ffffff', 1946),
  mkMaClub('ma-oc-khouribga', 'OC Khouribga', 'OCK', 'ma_botola_2', 'Khouribga', 'Complexe OCP', 10000, 61, '#16a34a', '#ffffff', 1923),
  mkMaClub('ma-youssoufia-berrechid', 'Youssoufia Berrechid', 'CAYB', 'ma_botola_2', 'Berrechid', 'Stade Municipal de Berrechid', 8000, 60, '#16a34a', '#ffffff', 1927),
  mkMaClub('ma-rapide-oued-zem', 'Rapide Oued Zem', 'RCOZ', 'ma_botola_2', 'Oued Zem', 'Stade Municipal d\'Oued Zem', 8000, 60, '#1d4ed8', '#ffffff', 1926),
  mkMaClub('ma-raja-beni-mellal', 'Raja Beni Mellal', 'RBM', 'ma_botola_2', 'Beni Mellal', 'Stade Municipal de Beni Mellal', 15000, 60, '#16a34a', '#ffffff', 1956),
  mkMaClub('ma-stade-marocain', 'Stade Marocain', 'SM', 'ma_botola_2', 'Rabat', 'Stade Ahmed Achhoud', 8000, 59, '#dc2626', '#ffffff', 1919),
  mkMaClub('ma-kac-kenitra', 'KAC Kénitra', 'KAC', 'ma_botola_2', 'Kénitra', 'Stade Municipal de Kénitra', 28000, 61, '#16a34a', '#ffffff', 1938),
  mkMaClub('ma-widad-temara', 'Widad Témara', 'WST', 'ma_botola_2', 'Témara', 'Stade Municipal de Témara', 6000, 58, '#dc2626', '#ffffff', 1966),
  mkMaClub('ma-chabab-benguerir', 'Chabab Benguerir', 'CJBG', 'ma_botola_2', 'Ben Guerir', 'Stade Municipal de Benguerir', 6000, 58, '#1d4ed8', '#ffffff', 1952),
  mkMaClub('ma-racing-casablanca', 'Racing Casablanca', 'RAC', 'ma_botola_2', 'Casablanca', 'Stade Père Jégo', 10000, 59, '#38bdf8', '#ffffff', 1917),
  mkMaClub('ma-wydad-fes', 'Wydad de Fès', 'WAF', 'ma_botola_2', 'Fez', 'Complexe Sportif de Fès', 45000, 59, '#0f172a', '#ffffff', 1948),
  mkMaClub('ma-ca-khenifra', 'CA Khénifra', 'CAK', 'ma_botola_2', 'Khénifra', 'Stade Municipal de Khénifra', 10000, 58, '#eab308', '#dc2626', 1943),
  mkMaClub('ma-union-mohammedia', 'Union de Mohammédia', 'USM', 'ma_botola_2', 'Mohammédia', 'Stade El Bachir', 12000, 57, '#1d4ed8', '#ffffff', 1947),
]
