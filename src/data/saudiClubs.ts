import type { Club, LeagueTier } from '../types/game'

function mkSaClub(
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
  foundedYear = 1957
): Club {
  const isPro = league === 'sa_pro_league'

  const budgetIdr = isPro
    ? 95_000_000_000 + Math.max(0, reputation - 68) * 28_000_000_000
    : 18_000_000_000 + Math.max(0, reputation - 60) * 2_800_000_000

  const wageBudgetWeeklyIdr = isPro
    ? 2_800_000_000 + Math.max(0, reputation - 68) * 650_000_000
    : 520_000_000 + Math.max(0, reputation - 60) * 60_000_000

  const valuationIdr = isPro ? budgetIdr * 6.5 : budgetIdr * 4
  const staffLevel = isPro ? (reputation >= 78 ? 5 : reputation >= 73 ? 4 : 3) : 2
  const trainingFacilities = isPro ? (reputation >= 78 ? 5 : reputation >= 73 ? 4 : 3) : 2
  const youthAcademy = isPro ? (reputation >= 76 ? 4 : 3) : 2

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

export const SAUDI_CLUBS_DATA: Club[] = [
  // ==================== SAUDI PRO LEAGUE (18 KLUB) ====================
  mkSaClub('sa-al-hilal', 'Al-Hilal SFC', 'Al-Hilal', 'sa_pro_league', 'Riyadh', 'Kingdom Arena', 26000, 82, '#1d4ed8', '#ffffff', 1957),
  mkSaClub('sa-al-nassr', 'Al-Nassr FC', 'Al-Nassr', 'sa_pro_league', 'Riyadh', 'Al-Awwal Park', 25000, 80, '#facc15', '#1e3a8a', 1955),
  mkSaClub('sa-al-ittihad', 'Al-Ittihad Club', 'Al-Ittihad', 'sa_pro_league', 'Jeddah', 'King Abdullah Sports City', 62345, 79, '#facc15', '#0f172a', 1927),
  mkSaClub('sa-al-ahli', 'Al-Ahli Saudi FC', 'Al-Ahli', 'sa_pro_league', 'Jeddah', 'King Abdullah Sports City', 62345, 79, '#15803d', '#ffffff', 1937),
  mkSaClub('sa-al-qadsiah', 'Al-Qadsiah FC', 'Al-Qadsiah', 'sa_pro_league', 'Khobar', 'Prince Mohamed bin Fahd Stadium', 26000, 76, '#dc2626', '#facc15', 1967),
  mkSaClub('sa-al-shabab', 'Al-Shabab FC', 'Al-Shabab', 'sa_pro_league', 'Riyadh', 'Al-Shabab Club Stadium', 15000, 75, '#0f172a', '#ffffff', 1947),
  mkSaClub('sa-al-ettifaq', 'Al-Ettifaq FC', 'Al-Ettifaq', 'sa_pro_league', 'Dammam', 'EGO Stadium', 15000, 74, '#16a34a', '#dc2626', 1945),
  mkSaClub('sa-al-taawoun', 'Al-Taawoun FC', 'Al-Taawoun', 'sa_pro_league', 'Buraidah', 'King Abdullah Sport City Stadium', 25000, 74, '#eab308', '#1e40af', 1956),
  mkSaClub('sa-al-fateh', 'Al-Fateh SC', 'Al-Fateh', 'sa_pro_league', 'Al-Hasa', 'Al-Fateh Club Stadium', 11000, 72, '#16a34a', '#1d4ed8', 1958),
  mkSaClub('sa-al-fayha', 'Al-Fayha FC', 'Al-Fayha', 'sa_pro_league', "Al Majma'ah", "Al Majma'ah Sports City", 7000, 71, '#f97316', '#1e40af', 1953),
  mkSaClub('sa-damac', 'Damac FC', 'Damac', 'sa_pro_league', 'Khamis Mushait', 'Prince Sultan bin Abdul Aziz Stadium', 20000, 71, '#dc2626', '#facc15', 1972),
  mkSaClub('sa-al-khaleej', 'Al-Khaleej FC', 'Al-Khaleej', 'sa_pro_league', 'Saihat', 'Prince Mohamed bin Fahd Stadium', 26000, 71, '#15803d', '#eab308', 1945),
  mkSaClub('sa-al-riyadh', 'Al-Riyadh SC', 'Al-Riyadh', 'sa_pro_league', 'Riyadh', 'Prince Faisal bin Fahd Stadium', 22500, 70, '#dc2626', '#0f172a', 1953),
  mkSaClub('sa-al-kholood', 'Al-Kholood Club', 'Al-Kholood', 'sa_pro_league', 'Ar Rass', 'Al-Hazem Club Stadium', 8000, 70, '#b91c1c', '#16a34a', 1970),
  mkSaClub('sa-al-okhdood', 'Al-Okhdood Club', 'Al-Okhdood', 'sa_pro_league', 'Najran', 'Prince Hathloul bin Abdulaziz Sports City', 12000, 69, '#1d4ed8', '#dc2626', 1976),
  mkSaClub('sa-neom', 'NEOM SC', 'NEOM', 'sa_pro_league', 'Tabuk', 'King Khalid Sport City', 12000, 72, '#0284c7', '#f59e0b', 1965),
  mkSaClub('sa-al-hazem', 'Al-Hazem SC', 'Al-Hazem', 'sa_pro_league', 'Ar Rass', 'Al-Hazem Club Stadium', 8000, 69, '#eab308', '#dc2626', 1957),
  mkSaClub('sa-al-najma', 'Al-Najma SC', 'Al-Najma', 'sa_pro_league', 'Unaizah', 'Department of Education Stadium', 10000, 68, '#16a34a', '#0f172a', 1960),

  // ==================== SAUDI FIRST DIVISION LEAGUE / YELO LEAGUE (18 KLUB) ====================
  mkSaClub('sa-al-raed', 'Al-Raed FC', 'Al-Raed', 'sa_first_division', 'Buraidah', 'King Abdullah Sport City Stadium', 25000, 67, '#dc2626', '#0f172a', 1954),
  mkSaClub('sa-al-orobah', 'Al-Orobah FC', 'Al-Orobah', 'sa_first_division', 'Sakakah', 'Al-Orobah Club Stadium', 6000, 66, '#16a34a', '#facc15', 1975),
  mkSaClub('sa-al-wehda', 'Al-Wehda FC', 'Al-Wehda', 'sa_first_division', 'Mecca', 'King Abdul Aziz Stadium', 38000, 67, '#dc2626', '#ffffff', 1945),
  mkSaClub('sa-abha', 'Abha Club', 'Abha', 'sa_first_division', 'Abha', 'Prince Sultan bin Abdul Aziz Stadium', 20000, 66, '#1d4ed8', '#dc2626', 1966),
  mkSaClub('sa-al-tai', 'Al-Tai FC', 'Al-Tai', 'sa_first_division', "Ha'il", "Prince Abdul Aziz bin Musa'ed Stadium", 12250, 65, '#94a3b8', '#0f172a', 1961),
  mkSaClub('sa-al-adalah', 'Al-Adalah FC', 'Al-Adalah', 'sa_first_division', 'Al-Hasa', 'Prince Abdullah bin Jalawi Stadium', 26000, 64, '#1d4ed8', '#dc2626', 1984),
  mkSaClub('sa-al-faisaly', 'Al-Faisaly FC', 'Al-Faisaly', 'sa_first_division', 'Harmah', "Al Majma'ah Sports City", 7000, 65, '#7f1d1d', '#ffffff', 1954),
  mkSaClub('sa-al-batin', 'Al-Batin FC', 'Al-Batin', 'sa_first_division', 'Hafar al-Batin', 'Al-Batin Club Stadium', 6000, 64, '#38bdf8', '#0f172a', 1979),
  mkSaClub('sa-al-arabi', 'Al-Arabi SC', 'Al-Arabi', 'sa_first_division', 'Unaizah', 'Department of Education Stadium', 10000, 63, '#dc2626', '#ffffff', 1958),
  mkSaClub('sa-al-jabalain', 'Al-Jabalain FC', 'Al-Jabalain', 'sa_first_division', "Ha'il", "Prince Abdul Aziz bin Musa'ed Stadium", 12250, 63, '#78350f', '#ffffff', 1959),
  mkSaClub('sa-al-bukiryah', 'Al-Bukiryah FC', 'Al-Bukiryah', 'sa_first_division', 'Al Bukayriyah', 'Al-Bukiryah Club Stadium', 5000, 62, '#6d28d9', '#ffffff', 1962),
  mkSaClub('sa-al-ula', 'Al-Ula FC', 'Al-Ula', 'sa_first_division', 'Medina', 'Prince Mohammed bin Abdulaziz Stadium', 24000, 64, '#ca8a04', '#0f172a', 1978),
  mkSaClub('sa-al-diriyah', 'Al-Diriyah Club', 'Al-Diriyah', 'sa_first_division', 'Diriyah', 'Prince Faisal bin Fahd Stadium', 22500, 63, '#7f1d1d', '#facc15', 1976),
  mkSaClub('sa-al-zulfi', 'Al-Zulfi FC', 'Al-Zulfi', 'sa_first_division', 'Al Zulfi', 'Al-Zulfi Club Stadium', 5000, 61, '#f97316', '#0f172a', 1969),
  mkSaClub('sa-al-jandal', 'Al-Jandal SC', 'Al-Jandal', 'sa_first_division', 'Dumat al-Jandal', 'Al-Orobah Club Stadium', 6000, 61, '#1d4ed8', '#eab308', 1976),
  mkSaClub('sa-jeddah', 'Jeddah Club', 'Jeddah', 'sa_first_division', 'Jeddah', 'King Abdullah Sports City Reserve', 5000, 62, '#0284c7', '#ffffff', 1968),
  mkSaClub('sa-al-anwar', 'Al-Anwar Club', 'Al-Anwar', 'sa_first_division', 'Hotat Bani Tamim', 'Al-Shoulla Club Stadium', 5000, 60, '#dc2626', '#1e40af', 1979),
  mkSaClub('sa-al-jubail', 'Al-Jubail Club', 'Al-Jubail', 'sa_first_division', 'Jubail', 'Prince Nayef bin Abdulaziz Stadium', 12000, 60, '#1e40af', '#facc15', 1965),
]
