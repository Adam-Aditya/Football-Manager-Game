import type { Club, LeagueTier } from '../types/game'

function mkJpClub(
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
  foundedYear = 1992,
  options?: { afcQualification?: boolean; hasJLeagueLicense?: boolean }
): Club {
  const isJ1 = league === 'jp_j1_league'
  const isJ2 = league === 'jp_j2_league'
  const isJ3 = league === 'jp_j3_league'
  const isJfl = league === 'jp_jfl'

  // Scaled above Indonesian Super League (J1 > Super League Indonesia) and stepped down to JFL
  const budgetIdr = isJ1
    ? 48_000_000_000 + Math.max(0, reputation - 68) * 6_500_000_000
    : isJ2
      ? 14_000_000_000 + Math.max(0, reputation - 58) * 1_600_000_000
      : isJ3
        ? 4_200_000_000 + Math.max(0, reputation - 48) * 450_000_000
        : 1_200_000_000 + Math.max(0, reputation - 40) * 180_000_000

  const wageBudgetWeeklyIdr = isJ1
    ? 140_000_000 + Math.max(0, reputation - 68) * 16_000_000
    : isJ2
      ? 55_000_000 + Math.max(0, reputation - 58) * 5_500_000
      : isJ3
        ? 22_000_000 + Math.max(0, reputation - 48) * 2_200_000
        : 10_000_000 + Math.max(0, reputation - 40) * 1_000_000

  const valuationIdr = isJ1 ? budgetIdr * 6 : isJ2 ? budgetIdr * 4.5 : isJ3 ? budgetIdr * 3.5 : budgetIdr * 2.5
  const staffLevel = isJ1 ? (reputation >= 76 ? 4 : 3) : isJ2 ? 3 : isJ3 ? 2 : 1
  const trainingFacilities = isJ1 ? (reputation >= 77 ? 4 : 3) : isJ2 ? 3 : isJ3 ? 2 : 1
  const youthAcademy = isJ1 ? (reputation >= 75 ? 4 : 3) : isJ2 ? 2.5 : isJ3 ? 2 : 1

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/${id}.png`,
    league,
    city,
    clubStatus: isJfl ? 'Semi-Pro' : 'Profesional',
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
    fanLoyalty: isJ1 ? 78 : isJ2 ? 68 : isJ3 ? 58 : 50,
    boardConfidence: 74,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    foundedYear,
    staffLevel,
    trainingFacilities,
    youthAcademy,
    trophies: [],
    clubHistory: [],
    afcQualification: options?.afcQualification ?? false,
    hasJLeagueLicense: isJfl ? (options?.hasJLeagueLicense ?? false) : true,
  }
}

export const JAPANESE_CLUBS_DATA: Club[] = [
  // ==================== J1 LEAGUE (20 KLUB) ====================
  mkJpClub('jp-vissel-kobe', 'Vissel Kobe', 'Kobe', 'jp_j1_league', 'Kobe', 'Noevir Stadium Kobe', 30132, 79, '#9f1239', '#ffffff', 1966, { afcQualification: true }),
  mkJpClub('jp-sanfrecce-hiroshima', 'Sanfrecce Hiroshima', 'Hiroshima', 'jp_j1_league', 'Hiroshima', 'Edion Peace Wing Hiroshima', 28520, 78, '#6d28d9', '#facc15', 1938, { afcQualification: true }),
  mkJpClub('jp-machida-zelvia', 'FC Machida Zelvia', 'Machida', 'jp_j1_league', 'Machida', 'Machida GION Stadium', 15489, 76, '#1d4ed8', '#eab308', 1989, { afcQualification: true }),
  mkJpClub('jp-gamba-osaka', 'Gamba Osaka', 'Gamba', 'jp_j1_league', 'Suita', 'Panasonic Stadium Suita', 39694, 77, '#1e40af', '#0f172a', 1980, { afcQualification: true }),
  mkJpClub('jp-kashima-antlers', 'Kashima Antlers', 'Kashima', 'jp_j1_league', 'Kashima', 'Kashima Soccer Stadium', 38649, 77, '#b91c1c', '#1e293b', 1947),
  mkJpClub('jp-tokyo-verdy', 'Tokyo Verdy', 'Verdy', 'jp_j1_league', 'Chofu', 'Ajinomoto Stadium', 47851, 74, '#15803d', '#facc15', 1969),
  mkJpClub('jp-fc-tokyo', 'FC Tokyo', 'FC Tokyo', 'jp_j1_league', 'Chofu', 'Ajinomoto Stadium', 47851, 75, '#1d4ed8', '#dc2626', 1935),
  mkJpClub('jp-kawasaki-frontale', 'Kawasaki Frontale', 'Kawasaki', 'jp_j1_league', 'Kawasaki', 'Uvance Todoroki Stadium', 26232, 76, '#0284c7', '#0f172a', 1955),
  mkJpClub('jp-yokohama-f-marinos', 'Yokohama F. Marinos', 'Marinos', 'jp_j1_league', 'Yokohama', 'Nissan Stadium', 71822, 76, '#1d4ed8', '#ef4444', 1972),
  mkJpClub('jp-cerezo-osaka', 'Cerezo Osaka', 'Cerezo', 'jp_j1_league', 'Osaka', 'Yodoko Sakura Stadium', 24481, 75, '#db2777', '#1e3a8a', 1957),
  mkJpClub('jp-nagoya-grampus', 'Nagoya Grampus', 'Nagoya', 'jp_j1_league', 'Toyota', 'Toyota Stadium', 44380, 74, '#dc2626', '#f59e0b', 1939),
  mkJpClub('jp-avispa-fukuoka', 'Avispa Fukuoka', 'Fukuoka', 'jp_j1_league', 'Fukuoka', 'Best Denki Stadium', 21562, 73, '#1e3a8a', '#94a3b8', 1982),
  mkJpClub('jp-urawa-reds', 'Urawa Red Diamonds', 'Urawa', 'jp_j1_league', 'Saitama', 'Saitama Stadium 2002', 63700, 77, '#dc2626', '#0f172a', 1950),
  mkJpClub('jp-kyoto-sanga', 'Kyoto Sanga FC', 'Kyoto', 'jp_j1_league', 'Kameoka', 'Sanga Stadium by Kyocera', 21600, 72, '#7e22ce', '#f8fafc', 1922),
  mkJpClub('jp-shonan-bellmare', 'Shonan Bellmare', 'Shonan', 'jp_j1_league', 'Hiratsuka', 'Lemon Gas Stadium Hiratsuka', 15380, 71, '#65a30d', '#1d4ed8', 1968),
  mkJpClub('jp-albirex-niigata', 'Albirex Niigata', 'Niigata', 'jp_j1_league', 'Niigata', 'Denka Big Swan Stadium', 42300, 71, '#ea580c', '#1d4ed8', 1955),
  mkJpClub('jp-kashiwa-reysol', 'Kashiwa Reysol', 'Kashiwa', 'jp_j1_league', 'Kashiwa', 'Sankyo Frontier Kashiwa Stadium', 15109, 72, '#eab308', '#0f172a', 1940),
  mkJpClub('jp-shimizu-spulse', 'Shimizu S-Pulse', 'Shimizu', 'jp_j1_league', 'Shizuoka', 'IAI Stadium Nihondaira', 19594, 72, '#f97316', '#0f172a', 1991),
  mkJpClub('jp-yokohama-fc', 'Yokohama FC', 'Yokohama FC', 'jp_j1_league', 'Yokohama', 'NHK Spring Mitsuzawa Stadium', 15454, 70, '#0ea5e9', '#ffffff', 1998),
  mkJpClub('jp-fagiano-okayama', 'Fagiano Okayama', 'Okayama', 'jp_j1_league', 'Okayama', 'JFE Harenokuni Stadium', 15479, 69, '#be123c', '#1e293b', 1975),

  // ==================== J2 LEAGUE (20 KLUB) ====================
  mkJpClub('jp-jubilo-iwata', 'Júbilo Iwata', 'Iwata', 'jp_j2_league', 'Iwata', 'Yamaha Stadium', 15165, 67, '#0284c7', '#ffffff', 1970),
  mkJpClub('jp-consadole-sapporo', 'Hokkaido Consadole Sapporo', 'Sapporo', 'jp_j2_league', 'Sapporo', 'Daiwa House Premist Dome', 38794, 67, '#dc2626', '#0f172a', 1996),
  mkJpClub('jp-sagan-tosu', 'Sagan Tosu', 'Tosu', 'jp_j2_league', 'Tosu', 'Ekimae Real Estate Stadium', 24130, 66, '#0ea5e9', '#ec4899', 1997),
  mkJpClub('jp-v-varen-nagasaki', 'V-Varen Nagasaki', 'Nagasaki', 'jp_j2_league', 'Nagasaki', 'Peace Stadium Connected by SoftBank', 20027, 66, '#1d4ed8', '#f97316', 2005),
  mkJpClub('jp-montedio-yamagata', 'Montedio Yamagata', 'Yamagata', 'jp_j2_league', 'Tendo', 'ND Soft Stadium Yamagata', 20315, 65, '#1d4ed8', '#ffffff', 1984),
  mkJpClub('jp-vegalta-sendai', 'Vegalta Sendai', 'Sendai', 'jp_j2_league', 'Sendai', 'Yurtec Stadium Sendai', 19694, 65, '#eab308', '#1d4ed8', 1988),
  mkJpClub('jp-jef-united-chiba', 'JEF United Chiba', 'Chiba', 'jp_j2_league', 'Chiba', 'Fukuda Denshi Arena', 19781, 65, '#eab308', '#16a34a', 1946),
  mkJpClub('jp-tokushima-vortis', 'Tokushima Vortis', 'Tokushima', 'jp_j2_league', 'Naruto', 'Pocarisweat Stadium', 17924, 64, '#1e3a8a', '#16a34a', 1955),
  mkJpClub('jp-iwaki-fc', 'Iwaki FC', 'Iwaki', 'jp_j2_league', 'Iwaki', 'Hawaiians Stadium Iwaki', 5066, 63, '#be123c', '#0f172a', 2012),
  mkJpClub('jp-blaublitz-akita', 'Blaublitz Akita', 'Akita', 'jp_j2_league', 'Akita', 'Soyu Stadium', 18560, 62, '#2563eb', '#ffffff', 1965),
  mkJpClub('jp-renofa-yamaguchi', 'Renofa Yamaguchi FC', 'Yamaguchi', 'jp_j2_league', 'Yamaguchi', 'Ishin Me-Life Stadium', 15115, 62, '#ea580c', '#0f172a', 2006),
  mkJpClub('jp-roasso-kumamoto', 'Roasso Kumamoto', 'Kumamoto', 'jp_j2_league', 'Kumamoto', 'Egao Kenko Stadium', 30275, 62, '#dc2626', '#0f172a', 1969),
  mkJpClub('jp-fujieda-myfc', 'Fujieda MYFC', 'Fujieda', 'jp_j2_league', 'Fujieda', 'Fujieda Soccer Stadium', 10057, 61, '#7e22ce', '#ffffff', 2009),
  mkJpClub('jp-ventforet-kofu', 'Ventforet Kofu', 'Kofu', 'jp_j2_league', 'Kofu', 'JIT Recycle Ink Stadium', 15853, 64, '#1d4ed8', '#dc2626', 1965),
  mkJpClub('jp-mito-hollyhock', 'Mito HollyHock', 'Mito', 'jp_j2_league', 'Mito', 'K\'s denki Stadium Mito', 10152, 62, '#1e40af', '#ffffff', 1994),
  mkJpClub('jp-oita-trinita', 'Oita Trinita', 'Oita', 'jp_j2_league', 'Oita', 'Resonac Dome Oita', 31997, 63, '#1d4ed8', '#facc15', 1994),
  mkJpClub('jp-ehime-fc', 'Ehime FC', 'Ehime', 'jp_j2_league', 'Matsuyama', 'Ningineer Stadium', 21401, 61, '#f97316', '#1e3a8a', 1970),
  mkJpClub('jp-kataller-toyama', 'Kataller Toyama', 'Toyama', 'jp_j2_league', 'Toyama', 'Toyama Stadium', 18588, 60, '#1e40af', '#38bdf8', 2007),
  mkJpClub('jp-rb-omiya-ardija', 'RB Omiya Ardija', 'Omiya', 'jp_j2_league', 'Saitama', 'NACK5 Stadium Omiya', 15491, 64, '#f97316', '#1e293b', 1969),
  mkJpClub('jp-fc-imabari', 'FC Imabari', 'Imabari', 'jp_j2_league', 'Imabari', 'ASICS Satoyama Stadium', 5316, 61, '#1d4ed8', '#facc15', 1976),

  // ==================== J3 LEAGUE (20 KLUB) ====================
  mkJpClub('jp-tochigi-sc', 'Tochigi SC', 'Tochigi SC', 'jp_j3_league', 'Utsunomiya', 'Kanseki Stadium Tochigi', 25244, 58, '#eab308', '#1d4ed8', 1953),
  mkJpClub('jp-kagoshima-united', 'Kagoshima United FC', 'Kagoshima', 'jp_j3_league', 'Kagoshima', 'Shiranami Stadium', 12606, 57, '#1e3a8a', '#ffffff', 2014),
  mkJpClub('jp-thespa-gunma', 'Thespa Gunma', 'Gunma', 'jp_j3_league', 'Maebashi', 'Shoda Shoyu Stadium Gunma', 15190, 57, '#1e3a8a', '#facc15', 2002),
  mkJpClub('jp-matsumoto-yamaga', 'Matsumoto Yamaga FC', 'Matsumoto', 'jp_j3_league', 'Matsumoto', 'Sunpro Alwin', 20000, 58, '#15803d', '#ffffff', 1965),
  mkJpClub('jp-giravanz-kitakyushu', 'Giravanz Kitakyushu', 'Kitakyushu', 'jp_j3_league', 'Kitakyushu', 'Mikuni World Stadium', 15300, 56, '#eab308', '#dc2626', 1947),
  mkJpClub('jp-fc-osaka', 'FC Osaka', 'FC Osaka', 'jp_j3_league', 'Higashiosaka', 'Hanazono Rugby Stadium', 26544, 56, '#0284c7', '#ffffff', 1996),
  mkJpClub('jp-fukushima-united', 'Fukushima United FC', 'Fukushima', 'jp_j3_league', 'Fukushima', 'Toho Stadium', 21000, 55, '#dc2626', '#0f172a', 2002),
  mkJpClub('jp-azul-claro-numazu', 'Azul Claro Numazu', 'Numazu', 'jp_j3_league', 'Numazu', 'Ashitaka Park Stadium', 5104, 55, '#0284c7', '#ffffff', 1977),
  mkJpClub('jp-gainare-tottori', 'Gainare Tottori', 'Tottori', 'jp_j3_league', 'Tottori', 'Axis Bird Stadium', 11999, 54, '#16a34a', '#ffffff', 1983),
  mkJpClub('jp-tegevajaro-miyazaki', 'Tegevajaro Miyazaki', 'Miyazaki', 'jp_j3_league', 'Shintomi', 'Ichigo Miyazaki Shintomi Stadium', 5357, 54, '#ec4899', '#1e3a8a', 1965),
  mkJpClub('jp-vanraure-hachinohe', 'Vanraure Hachinohe', 'Hachinohe', 'jp_j3_league', 'Hachinohe', 'Prifoods Stadium', 5124, 54, '#15803d', '#ffffff', 2006),
  mkJpClub('jp-sc-sagamihara', 'SC Sagamihara', 'Sagamihara', 'jp_j3_league', 'Sagamihara', 'Sagamihara Gion Stadium', 6259, 55, '#16a34a', '#0f172a', 2008),
  mkJpClub('jp-nara-club', 'Nara Club', 'Nara', 'jp_j3_league', 'Nara', 'Rohto Field Nara', 30600, 53, '#dc2626', '#1e3a8a', 1991),
  mkJpClub('jp-zweigen-kanazawa', 'Zweigen Kanazawa', 'Kanazawa', 'jp_j3_league', 'Kanazawa', 'Kanazawa Go Go Curry Stadium', 10728, 56, '#b91c1c', '#0f172a', 1956),
  mkJpClub('jp-kamatamare-sanuki', 'Kamatamare Sanuki', 'Sanuki', 'jp_j3_league', 'Marugame', 'Pikara Stadium', 22338, 52, '#38bdf8', '#1e3a8a', 1956),
  mkJpClub('jp-nagano-parceiro', 'AC Nagano Parceiro', 'Nagano', 'jp_j3_league', 'Nagano', 'Nagano U Stadium', 15515, 54, '#ea580c', '#1e3a8a', 1990),
  mkJpClub('jp-fc-ryukyu', 'FC Ryukyu OKINAWA', 'Ryukyu', 'jp_j3_league', 'Okinawa', 'Tapic Kenso Hiyagon Stadium', 10189, 54, '#9f1239', '#facc15', 2003),
  mkJpClub('jp-fc-gifu', 'FC Gifu', 'Gifu', 'jp_j3_league', 'Gifu', 'Gifu Nagaragawa Stadium', 16310, 55, '#15803d', '#ffffff', 2001),
  mkJpClub('jp-kochi-united', 'Kochi United SC', 'Kochi', 'jp_j3_league', 'Kochi', 'Kochi Haruno Athletic Stadium', 16010, 51, '#b91c1c', '#16a34a', 2016),
  mkJpClub('jp-tochigi-city', 'Tochigi City FC', 'Tochigi City', 'jp_j3_league', 'Tochigi', 'CITY FOOTBALL STATION', 5129, 52, '#0f172a', '#ffffff', 1947),

  // ==================== JAPAN FOOTBALL LEAGUE / JFL (16 KLUB, SEMI-PRO) ====================
  mkJpClub('jp-honda-fc', 'Honda FC', 'Honda FC', 'jp_jfl', 'Hamamatsu', 'Honda Miyakoda Soccer Stadium', 2506, 50, '#dc2626', '#ffffff', 1971, { hasJLeagueLicense: false }),
  mkJpClub('jp-reilac-shiga', 'Reilac Shiga FC', 'Shiga', 'jp_jfl', 'Hikone', 'Higashiomi Nunobiki Stadium', 5000, 48, '#0284c7', '#ffffff', 2005, { hasJLeagueLicense: true }),
  mkJpClub('jp-grulla-morioka', 'Iwate Grulla Morioka', 'Morioka', 'jp_jfl', 'Morioka', 'Iwagin Stadium', 5046, 49, '#ffffff', '#0f172a', 2004, { hasJLeagueLicense: true }),
  mkJpClub('jp-yscc-yokohama', 'Y.S.C.C. Yokohama', 'YSCC', 'jp_jfl', 'Yokohama', 'Mitsuzawa Stadium', 15454, 48, '#0ea5e9', '#f97316', 1986, { hasJLeagueLicense: true }),
  mkJpClub('jp-briobecca-urayasu', 'Briobecca Urayasu Ichikawa', 'Urayasu', 'jp_jfl', 'Urayasu', 'Kashiwanoha Stadium', 20000, 47, '#0284c7', '#facc15', 1989, { hasJLeagueLicense: false }),
  mkJpClub('jp-reinmeer-aomori', 'ReinMeer Aomori', 'Aomori', 'jp_jfl', 'Aomori', 'Kakuhiro Group Athletic Stadium', 20809, 47, '#38bdf8', '#ffffff', 1995, { hasJLeagueLicense: true }),
  mkJpClub('jp-verspah-oita', 'Verspah Oita', 'Verspah', 'jp_jfl', 'Yufu', 'Oita Athletic Stadium', 15943, 46, '#dc2626', '#ffffff', 2003, { hasJLeagueLicense: true }),
  mkJpClub('jp-veertien-mie', 'Veertien Mie', 'Veertien', 'jp_jfl', 'Kuwana', 'LA・PITA Toin Stadium', 5142, 46, '#ea580c', '#ffffff', 2012, { hasJLeagueLicense: true }),
  mkJpClub('jp-criacao-shinjuku', 'Criacao Shinjuku', 'Shinjuku', 'jp_jfl', 'Tokyo', 'Ajinomoto Field Nishigaoka', 7258, 46, '#6d28d9', '#ffffff', 2005, { hasJLeagueLicense: true }),
  mkJpClub('jp-atletico-suzuka', 'Atletico Suzuka Club', 'Suzuka', 'jp_jfl', 'Suzuka', 'Mie Suzuka Sports Garden', 12000, 45, '#dc2626', '#facc15', 1980, { hasJLeagueLicense: false }),
  mkJpClub('jp-okinawa-sv', 'Okinawa SV', 'Okinawa SV', 'jp_jfl', 'Uruma', 'Tapic Kenso Hiyagon Stadium', 10189, 45, '#0f172a', '#eab308', 2015, { hasJLeagueLicense: false }),
  mkJpClub('jp-minebea-mitsumi', 'Minebea Mitsumi FC', 'Minebea', 'jp_jfl', 'Miyazaki', 'Miyazaki Athletic Stadium', 20000, 44, '#1d4ed8', '#ffffff', 1964, { hasJLeagueLicense: false }),
  mkJpClub('jp-tiamo-hirakata', 'FC Tiamo Hirakata', 'Hirakata', 'jp_jfl', 'Hirakata', 'Tamayura Athletic Stadium', 2500, 45, '#1e293b', '#38bdf8', 2004, { hasJLeagueLicense: false }),
  mkJpClub('jp-maruyasu-okazaki', 'FC Maruyasu Okazaki', 'Okazaki', 'jp_jfl', 'Okazaki', 'Maruyasu Okazaki Ryuhoku Stadium', 5000, 44, '#be123c', '#ffffff', 1968, { hasJLeagueLicense: false }),
  mkJpClub('jp-yokogawa-musashino', 'Yokogawa Musashino FC', 'Musashino', 'jp_jfl', 'Musashino', 'Musashino Municipal Stadium', 5188, 44, '#1d4ed8', '#facc15', 1939, { hasJLeagueLicense: false }),
  mkJpClub('jp-asuka-fc', 'Asuka FC', 'Asuka', 'jp_jfl', 'Kashihara', 'Kashihara Park Stadium', 5000, 43, '#7e22ce', '#f8fafc', 2003, { hasJLeagueLicense: false }),
]
