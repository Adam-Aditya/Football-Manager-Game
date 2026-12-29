import type { Club, LeagueTier } from '../types/game'

export function getKoreanClubFacilities(
  league: LeagueTier,
  reputation: number,
  isReserveTeam = false
): { trainingFacilities: number; youthAcademy: number } {
  if (league === 'kr_k_league_1') {
    if (reputation >= 78) {
      return {
        trainingFacilities: 4,
        youthAcademy: reputation >= 79 ? 4 : 3,
      }
    }
    if (reputation >= 75) {
      return { trainingFacilities: 3, youthAcademy: 3 }
    }
    return { trainingFacilities: 2, youthAcademy: 2 }
  }
  if (league === 'kr_k_league_2') {
    return {
      trainingFacilities: reputation >= 70 ? 3 : 2,
      youthAcademy: reputation >= 71 ? 3 : 2,
    }
  }
  if (league === 'kr_k3_league') {
    return {
      trainingFacilities: reputation >= 59 ? 2 : 1,
      youthAcademy: reputation >= 60 ? 2 : 1,
    }
  }
  // kr_k4_league & Tim B
  return {
    trainingFacilities: isReserveTeam || reputation >= 55 ? 2 : 1,
    youthAcademy: 1,
  }
}

function mkKrClub(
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
  foundedYear = 1995,
  options?: {
    hasEuropeanQualification?: boolean
    isReserveTeam?: boolean
    parentClubId?: string
    hasBTeam?: boolean
    bTeamId?: string
  }
): Club {
  const isK1 = league === 'kr_k_league_1'
  const isK2 = league === 'kr_k_league_2'
  const isK3 = league === 'kr_k3_league'

  const budgetIdr = isK1
    ? 85_000_000_000 + Math.max(0, reputation - 70) * 16_000_000_000
    : isK2
      ? 22_000_000_000 + Math.max(0, reputation - 62) * 3_200_000_000
      : isK3
        ? 6_500_000_000 + Math.max(0, reputation - 54) * 650_000_000
        : 2_800_000_000 + Math.max(0, reputation - 48) * 300_000_000

  const wageBudgetWeeklyIdr = isK1
    ? 850_000_000 + Math.max(0, reputation - 70) * 165_000_000
    : isK2
      ? 250_000_000 + Math.max(0, reputation - 62) * 35_000_000
      : isK3
        ? 85_000_000 + Math.max(0, reputation - 54) * 8_000_000
        : 40_000_000 + Math.max(0, reputation - 48) * 4_000_000

  const valuationIdr = isK1 ? budgetIdr * 5.2 : isK2 ? budgetIdr * 3.8 : budgetIdr * 2.4
  const staffLevel = isK1 ? (reputation >= 78 ? 4 : 3) : isK2 ? 3 : 2
  const { trainingFacilities, youthAcademy } = getKoreanClubFacilities(
    league,
    reputation,
    options?.isReserveTeam ?? false
  )

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/kr/${options?.parentClubId ?? id}.png`,
    league,
    city,
    clubStatus: isK1 || isK2 ? 'Profesional' : 'Semi-Pro',
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    managerName: `Gamdok ${shortName}`,
    budgetIdr,
    wageBudgetWeeklyIdr,
    wageCapWeeklyIdr: wageBudgetWeeklyIdr,
    valuationIdr,
    fanLoyalty: isK1 ? 80 : isK2 ? 70 : 60,
    boardConfidence: 74,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    tacticalStyle: 'Serangan Balik',
    tacticalTempo: 'Cepat',
    defensiveLine: 'Sedang',
    foundedYear,
    trophies: [],
    hasEuropeanQualification: options?.hasEuropeanQualification ?? false,
    isReserveTeam: options?.isReserveTeam ?? false,
    parentClubId: options?.parentClubId,
    hasBTeam: options?.hasBTeam ?? false,
    bTeamId: options?.bTeamId,
    staffLevel,
    trainingFacilities,
    youthAcademy,
  }
}

export const KOREAN_CLUBS: Club[] = [
  // ==================== TIER 1: K LEAGUE 1 (12 Klub) ====================
  mkKrClub('kr-ulsan', 'Ulsan HD FC', 'ULS', 'kr_k_league_1', 'Ulsan', 'Ulsan Munsu Football Stadium', 37897, 81, '#004b93', '#ffd100', 1983, { hasEuropeanQualification: true }),
  mkKrClub('kr-gangwon', 'Gangwon FC', 'GAN', 'kr_k_league_1', 'Chuncheon', 'Chuncheon Songam Sports Town', 20000, 77, '#f36c21', '#004b93', 2008, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'kr-gangwon-b' }),
  mkKrClub('kr-gimcheon', 'Gimcheon Sangmu FC', 'GIM', 'kr_k_league_1', 'Gimcheon', 'Gimcheon Stadium', 25000, 77, '#d2122e', '#111111', 1984),
  mkKrClub('kr-seoul', 'FC Seoul', 'SEO', 'kr_k_league_1', 'Seoul', 'Seoul World Cup Stadium', 66704, 79, '#c8102e', '#111111', 1983, { hasEuropeanQualification: true }),
  mkKrClub('kr-suwon-fc', 'Suwon FC', 'SFC', 'kr_k_league_1', 'Suwon', 'Suwon Sports Complex', 11808, 75, '#003876', '#e30613', 2003, { hasBTeam: true, bTeamId: 'kr-suwon-b' }),
  mkKrClub('kr-pohang', 'Pohang Steelers', 'POH', 'kr_k_league_1', 'Pohang', 'Pohang Steel Yard', 17443, 78, '#e30613', '#111111', 1973, { hasEuropeanQualification: true }),
  mkKrClub('kr-jeju', 'Jeju SK FC', 'JEJ', 'kr_k_league_1', 'Seogwipo', 'Jeju World Cup Stadium', 29791, 75, '#f36c21', '#ffffff', 1982),
  mkKrClub('kr-daejeon', 'Daejeon Hana Citizen', 'DAE', 'kr_k_league_1', 'Daejeon', 'Daejeon World Cup Stadium', 40903, 76, '#007a60', '#8b1d41', 1997, { hasBTeam: true, bTeamId: 'kr-daejeon-b' }),
  mkKrClub('kr-gwangju', 'Gwangju FC', 'GWA', 'kr_k_league_1', 'Gwangju', 'Gwangju Football Stadium', 10007, 76, '#ffd100', '#c8102e', 2010, { hasEuropeanQualification: true }),
  mkKrClub('kr-jeonbuk', 'Jeonbuk Hyundai Motors', 'JEO', 'kr_k_league_1', 'Jeonju', 'Jeonju World Cup Stadium', 42477, 80, '#007a3d', '#ffffff', 1994, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'kr-jeonbuk-b' }),
  mkKrClub('kr-daegu', 'Daegu FC', 'DGU', 'kr_k_league_1', 'Daegu', 'DGB Daegu Bank Park', 12415, 75, '#41b6e6', '#ffffff', 2002, { hasBTeam: true, bTeamId: 'kr-daegu-b' }),
  mkKrClub('kr-anyang', 'FC Anyang', 'ANY', 'kr_k_league_1', 'Anyang', 'Anyang Stadium', 17143, 73, '#5c2d91', '#ffffff', 2013),

  // ==================== TIER 2: K LEAGUE 2 (17 Klub) ====================
  mkKrClub('kr-incheon', 'Incheon United', 'INC', 'kr_k_league_2', 'Incheon', 'Incheon Football Stadium', 20891, 73, '#0055a5', '#111111', 2003),
  mkKrClub('kr-chungnam-asan', 'Chungnam Asan FC', 'ASA', 'kr_k_league_2', 'Asan', 'Yi Sun-sin Stadium', 19283, 70, '#004b93', '#ffd100', 2020),
  mkKrClub('kr-seoul-eland', 'Seoul E-Land FC', 'SEL', 'kr_k_league_2', 'Seoul', 'Mokdong Stadium', 15511, 71, '#00205b', '#d4af37', 2014),
  mkKrClub('kr-jeonnam', 'Jeonnam Dragons', 'JND', 'kr_k_league_2', 'Gwangyang', 'Gwangyang Football Stadium', 13496, 70, '#ffd100', '#111111', 1994),
  mkKrClub('kr-busan', 'Busan IPark', 'BUS', 'kr_k_league_2', 'Busan', 'Busan Gudeok Stadium', 12349, 71, '#e30613', '#ffffff', 1979),
  mkKrClub('kr-suwon-bluewings', 'Suwon Samsung Bluewings', 'SSB', 'kr_k_league_2', 'Suwon', 'Suwon World Cup Stadium', 44031, 73, '#0055a5', '#ffffff', 1995),
  mkKrClub('kr-gimpo', 'Gimpo FC', 'GMP', 'kr_k_league_2', 'Gimpo', 'Gimpo Solteo Football Field', 10000, 69, '#1b4332', '#d4af37', 2013),
  mkKrClub('kr-bucheon', 'Bucheon FC 1995', 'BUC', 'kr_k_league_2', 'Bucheon', 'Bucheon Stadium', 34456, 69, '#d2122e', '#111111', 2007),
  mkKrClub('kr-cheongju', 'Chungbuk Cheongju FC', 'CHJ', 'kr_k_league_2', 'Cheongju', 'Cheongju Stadium', 16280, 68, '#004b93', '#ffffff', 2002),
  mkKrClub('kr-ansan', 'Ansan Greeners', 'ANS', 'kr_k_league_2', 'Ansan', 'Ansan Wa~ Stadium', 35000, 66, '#00843d', '#ffffff', 2017),
  mkKrClub('kr-seongnam', 'Seongnam FC', 'SNG', 'kr_k_league_2', 'Seongnam', 'Tancheon Stadium', 16146, 69, '#111111', '#ffffff', 1989),
  mkKrClub('kr-gyeongnam', 'Gyeongnam FC', 'GYE', 'kr_k_league_2', 'Changwon', 'Changwon Football Center', 15074, 68, '#c8102e', '#111111', 2006),
  mkKrClub('kr-cheonan', 'Cheonan City FC', 'CHE', 'kr_k_league_2', 'Cheonan', 'Cheonan Stadium', 26000, 66, '#005ca9', '#ffffff', 2008),
  mkKrClub('kr-hwaseong', 'Hwaseong FC', 'HWA', 'kr_k_league_2', 'Hwaseong', 'Hwaseong Stadium', 35270, 66, '#f36c21', '#004b93', 2013),
  mkKrClub('kr-paju', 'Paju Citizen FC', 'PAJ', 'kr_k_league_2', 'Paju', 'Paju Stadium', 23000, 64, '#005ca9', '#ffffff', 2012),
  mkKrClub('kr-gimhae', 'Gimhae FC 2008', 'GMH', 'kr_k_league_2', 'Gimhae', 'Gimhae Stadium', 25000, 65, '#004b93', '#e30613', 2008),
  mkKrClub('kr-yongin', 'Yongin FC', 'YON', 'kr_k_league_2', 'Yongin', 'Yongin Mireu Stadium', 37155, 64, '#006bb6', '#ffffff', 2024),

  // ==================== TIER 3: K3 LEAGUE (14 Klub) ====================
  mkKrClub('kr-siheung', 'Siheung Citizen FC', 'SIH', 'kr_k3_league', 'Siheung', 'Jeongwang Sports Park', 3000, 62, '#005ca9', '#ffd100', 2015),
  mkKrClub('kr-gyeongju', 'Gyeongju KHNP', 'GKH', 'kr_k3_league', 'Gyeongju', 'Gyeongju Civic Stadium', 12199, 62, '#004b93', '#ffffff', 1962),
  mkKrClub('kr-changwon', 'Changwon FC', 'CHA', 'kr_k3_league', 'Changwon', 'Changwon Football Center', 15074, 61, '#005ca9', '#ffffff', 2005),
  mkKrClub('kr-pocheon', 'Pocheon Citizen FC', 'POC', 'kr_k3_league', 'Pocheon', 'Pocheon Stadium', 7000, 60, '#0055a5', '#ffffff', 2008),
  mkKrClub('kr-mokpo', 'FC Mokpo', 'MOK', 'kr_k3_league', 'Mokpo', 'Mokpo International Football Center', 5952, 60, '#004b93', '#ffffff', 2009),
  mkKrClub('kr-ulsan-citizen', 'Ulsan Citizen FC', 'ULC', 'kr_k3_league', 'Ulsan', 'Ulsan Stadium', 19471, 60, '#005ca9', '#ffffff', 2018),
  mkKrClub('kr-gangneung', 'Gangneung Citizen FC', 'GNC', 'kr_k3_league', 'Gangneung', 'Gangneung Stadium', 22333, 59, '#f36c21', '#111111', 1999),
  mkKrClub('kr-daejeon-korail', 'Daejeon Korail FC', 'DKO', 'kr_k3_league', 'Daejeon', 'Daejeon Hanbat Sports Complex', 20618, 60, '#0055a5', '#ffffff', 1943),
  mkKrClub('kr-chuncheon', 'Chuncheon Citizen FC', 'CHU', 'kr_k3_league', 'Chuncheon', 'Chuncheon Songam Sports Town', 20000, 58, '#00843d', '#ffffff', 2010),
  mkKrClub('kr-yangpyeong', 'Yangpyeong FC', 'YNG', 'kr_k3_league', 'Yangpyeong', 'Mulmalgeun Yangpyeong Stadium', 4000, 58, '#007a3d', '#ffffff', 2015),
  mkKrClub('kr-busan-trans', 'Busan Transportation Corp', 'BTC', 'kr_k3_league', 'Busan', 'Busan Gudeok Stadium', 12349, 59, '#f36c21', '#004b93', 2006),
  mkKrClub('kr-yeoju', 'Yeoju FC', 'YEO', 'kr_k3_league', 'Yeoju', 'Yeoju Stadium', 10000, 57, '#005ca9', '#ffffff', 2018),
  mkKrClub('kr-dangjin', 'Dangjin Citizen FC', 'DAN', 'kr_k3_league', 'Dangjin', 'Dangjin Stadium', 11718, 57, '#005ca9', '#ffffff', 2020),
  mkKrClub('kr-geoje', 'Geoje Citizen FC', 'GEO', 'kr_k3_league', 'Geoje', 'Geoje Stadium', 7000, 56, '#0077b6', '#ffffff', 2021),

  // ==================== TIER 4: K4 LEAGUE (13 Klub, termasuk 5 Tim B) ====================
  mkKrClub('kr-namyangju', 'Namyangju Citizen FC', 'NAM', 'kr_k4_league', 'Namyangju', 'Namyangju Sports Complex', 7000, 55, '#005ca9', '#ffffff', 2023),
  mkKrClub('kr-jinju', 'Jinju Citizen FC', 'JIN', 'kr_k4_league', 'Jinju', 'Jinju Stadium', 20116, 55, '#e30613', '#ffffff', 2019),
  mkKrClub('kr-pyeongchang', 'Pyeongchang United', 'PYE', 'kr_k4_league', 'Pyeongchang', 'Jinbu Sports Park', 2500, 54, '#00843d', '#ffffff', 2008),
  mkKrClub('kr-pyeongtaek', 'Pyeongtaek Citizen FC', 'PYT', 'kr_k4_league', 'Pyeongtaek', 'Sosabeol Reports Town', 15000, 54, '#005ca9', '#ffffff', 2017),
  mkKrClub('kr-chungju', 'FC Chungju', 'CHZ', 'kr_k4_league', 'Chungju', 'Chungju Stadium', 15000, 54, '#004b93', '#ffffff', 2017),
  mkKrClub('kr-sejong-sa', 'Sejong SA FC', 'SEJ', 'kr_k4_league', 'Sejong', 'Sejong Citizen Stadium', 4000, 53, '#005ca9', '#ffffff', 2024),
  mkKrClub('kr-yeonsu', 'Incheon Yeonsu FC', 'YNS', 'kr_k4_league', 'Incheon', 'Yeonsu Sports Park', 3000, 52, '#0055a5', '#ffffff', 2023),
  mkKrClub('kr-gijang', 'Gijang Citizen FC', 'GIJ', 'kr_k4_league', 'Busan', 'Gijang World Cup Village', 3000, 52, '#0077b6', '#ffffff', 2024),
  mkKrClub('kr-jeonbuk-b', 'Jeonbuk Hyundai Motors B', 'JEO B', 'kr_k4_league', 'Jeonju', 'Wanju Public Stadium', 3000, 57, '#007a3d', '#ffffff', 2022, { isReserveTeam: true, parentClubId: 'kr-jeonbuk' }),
  mkKrClub('kr-daegu-b', 'Daegu FC B', 'DGU B', 'kr_k4_league', 'Daegu', 'Daegu Stadium', 66422, 56, '#41b6e6', '#ffffff', 2022, { isReserveTeam: true, parentClubId: 'kr-daegu' }),
  mkKrClub('kr-daejeon-b', 'Daejeon Hana Citizen B', 'DAE B', 'kr_k4_league', 'Daejeon', 'Daejeon Auxiliary Stadium', 3000, 56, '#007a60', '#8b1d41', 2022, { isReserveTeam: true, parentClubId: 'kr-daejeon' }),
  mkKrClub('kr-gangwon-b', 'Gangwon FC B', 'GAN B', 'kr_k4_league', 'Chuncheon', 'Chuncheon Songam Auxiliary', 3000, 56, '#f36c21', '#004b93', 2021, { isReserveTeam: true, parentClubId: 'kr-gangwon' }),
  mkKrClub('kr-suwon-b', 'Suwon FC B', 'SFC B', 'kr_k4_league', 'Suwon', 'Suwon Auxiliary Stadium', 3000, 55, '#003876', '#e30613', 2023, { isReserveTeam: true, parentClubId: 'kr-suwon-fc' }),
]
