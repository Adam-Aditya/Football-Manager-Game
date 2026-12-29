import type { Club, LeagueTier } from '../types/game'

function mkNlClub(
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
  options?: {
    hasEuropeanQualification?: boolean
    isReserveTeam?: boolean
    parentClubId?: string
    hasBTeam?: boolean
    bTeamId?: string
    hasO21Team?: boolean
    o21TeamId?: string
  }
): Club {
  const isEre = league === 'nl_eredivisie'
  const isEerste = league === 'nl_eerste_divisie'
  const isTweede = league === 'nl_tweede_divisie'

  const budgetIdr = isEre
    ? reputation >= 83
      ? 380_000_000_000 + Math.max(0, reputation - 83) * 85_000_000_000
      : 110_000_000_000 + Math.max(0, reputation - 70) * 18_000_000_000
    : isEerste
      ? 24_000_000_000 + Math.max(0, reputation - 62) * 3_500_000_000
      : isTweede
        ? 4_500_000_000 + Math.max(0, reputation - 50) * 450_000_000
        : 2_500_000_000

  const wageBudgetWeeklyIdr = isEre
    ? reputation >= 83
      ? 4_200_000_000 + Math.max(0, reputation - 83) * 900_000_000
      : 1_200_000_000 + Math.max(0, reputation - 70) * 200_000_000
    : isEerste
      ? 320_000_000 + Math.max(0, reputation - 62) * 45_000_000
      : isTweede
        ? 65_000_000 + Math.max(0, reputation - 50) * 7_500_000
        : 30_000_000

  const valuationIdr = isEre ? budgetIdr * 6.5 : isEerste ? budgetIdr * 4.2 : budgetIdr * 2.5
  const staffLevel = isEre ? (reputation >= 82 ? 5 : 4) : isEerste ? 3 : 2
  const trainingFacilities = isEre ? (reputation >= 80 ? 5 : 4) : isEerste ? 3.5 : 2.5
  const youthAcademy = isEre ? (reputation >= 78 ? 5 : 4) : isEerste ? 3.5 : 2.5

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/nl/${options?.parentClubId ?? id}.png`,
    league,
    city,
    clubStatus: isTweede ? 'Semi-Pro' : 'Profesional',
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
    fanLoyalty: isEre ? 82 : isEerste ? 72 : 62,
    boardConfidence: 74,
    formation: '4-3-3',
    mentality: 'Balanced',
    tacticalStyle: 'Penguasaan Bola',
    tacticalTempo: 'Normal',
    defensiveLine: 'Sedang',
    foundedYear,
    trophies: [],
    hasEuropeanQualification: options?.hasEuropeanQualification ?? false,
    isReserveTeam: options?.isReserveTeam ?? false,
    parentClubId: options?.parentClubId,
    hasBTeam: options?.hasBTeam ?? false,
    bTeamId: options?.bTeamId,
    hasO21Team: options?.hasO21Team ?? false,
    o21TeamId: options?.o21TeamId,
    staffLevel,
    trainingFacilities,
    youthAcademy,
  }
}

export const DUTCH_CLUBS: Club[] = [
  // ==================== TIER 1: EREDIVISIE (18 Klub) ====================
  mkNlClub('nl-psv', 'PSV Eindhoven', 'PSV', 'nl_eredivisie', 'Eindhoven', 'Philips Stadion', 35119, 86, '#ed1c24', '#ffffff', 1913, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'nl-jong-psv' }),
  mkNlClub('nl-feyenoord', 'Feyenoord Rotterdam', 'FEY', 'nl_eredivisie', 'Rotterdam', 'De Kuip', 47500, 85, '#e30613', '#ffffff', 1908, { hasEuropeanQualification: true, hasO21Team: true, o21TeamId: 'nl-feyenoord-o21' }),
  mkNlClub('nl-ajax', 'AFC Ajax', 'AJA', 'nl_eredivisie', 'Amsterdam', 'Johan Cruijff ArenA', 55865, 85, '#d2122e', '#ffffff', 1900, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'nl-jong-ajax' }),
  mkNlClub('nl-az', 'AZ Alkmaar', 'AZ', 'nl_eredivisie', 'Alkmaar', 'AFAS Stadion', 19478, 82, '#db0029', '#ffffff', 1967, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'nl-jong-az' }),
  mkNlClub('nl-twente', 'FC Twente', 'TWE', 'nl_eredivisie', 'Enschede', 'De Grolsch Veste', 30205, 81, '#e30613', '#ffffff', 1965, { hasEuropeanQualification: true, hasO21Team: true, o21TeamId: 'nl-twente-o21' }),
  mkNlClub('nl-utrecht', 'FC Utrecht', 'UTR', 'nl_eredivisie', 'Utrecht', 'Stadion Galgenwaard', 23750, 79, '#da291c', '#ffffff', 1970, { hasBTeam: true, bTeamId: 'nl-jong-utrecht' }),
  mkNlClub('nl-go-ahead-eagles', 'Go Ahead Eagles', 'GAE', 'nl_eredivisie', 'Deventer', 'De Adelaarshorst', 10000, 77, '#d51f26', '#ffcb05', 1902, { hasEuropeanQualification: true }),
  mkNlClub('nl-sparta-rotterdam', 'Sparta Rotterdam', 'SPA', 'nl_eredivisie', 'Rotterdam', 'Sparta Stadion Het Kasteel', 11026, 76, '#d2122e', '#ffffff', 1888, { hasBTeam: true, bTeamId: 'nl-jong-sparta' }),
  mkNlClub('nl-nec', 'NEC Nijmegen', 'NEC', 'nl_eredivisie', 'Nijmegen', 'Goffertstadion', 12500, 76, '#e30613', '#009640', 1900, { hasO21Team: true, o21TeamId: 'nl-nec-o21' }),
  mkNlClub('nl-heerenveen', 'sc Heerenveen', 'HEE', 'nl_eredivisie', 'Heerenveen', 'Abe Lenstra Stadion', 27224, 76, '#005ca9', '#ffffff', 1920, { hasO21Team: true, o21TeamId: 'nl-heerenveen-o21' }),
  mkNlClub('nl-pec-zwolle', 'PEC Zwolle', 'PEC', 'nl_eredivisie', 'Zwolle', 'MAC³PARK Stadion', 14000, 74, '#005aa9', '#ffffff', 1910, { hasO21Team: true, o21TeamId: 'nl-pec-zwolle-o21' }),
  mkNlClub('nl-fortuna-sittard', 'Fortuna Sittard', 'FOR', 'nl_eredivisie', 'Sittard', 'Fortuna Sittard Stadion', 12500, 74, '#ffe600', '#007934', 1968),
  mkNlClub('nl-heracles', 'Heracles Almelo', 'HER', 'nl_eredivisie', 'Almelo', 'Asito Stadion', 12080, 74, '#111111', '#ffffff', 1903),
  mkNlClub('nl-nac-breda', 'NAC Breda', 'NAC', 'nl_eredivisie', 'Breda', 'Rat Verlegh Stadion', 19000, 74, '#ffd100', '#111111', 1912),
  mkNlClub('nl-groningen', 'FC Groningen', 'GRO', 'nl_eredivisie', 'Groningen', 'Euroborg', 22550, 75, '#008749', '#ffffff', 1971, { hasO21Team: true, o21TeamId: 'nl-groningen-o21' }),
  mkNlClub('nl-willem-ii', 'Willem II Tilburg', 'WIL', 'nl_eredivisie', 'Tilburg', 'Koning Willem II Stadion', 14700, 73, '#da121a', '#0033a0', 1896, { hasO21Team: true, o21TeamId: 'nl-willem-ii-o21' }),
  mkNlClub('nl-almere-city', 'Almere City FC', 'ALM', 'nl_eredivisie', 'Almere', 'Yanmar Stadion', 4501, 72, '#d51e25', '#ffffff', 2001, { hasBTeam: true, bTeamId: 'nl-jong-almere' }),
  mkNlClub('nl-rkc-waalwijk', 'RKC Waalwijk', 'RKC', 'nl_eredivisie', 'Waalwijk', 'Mandemakers Stadion', 7508, 72, '#ffe100', '#004b93', 1940),

  // ==================== TIER 2: EERSTE DIVISIE (20 Klub) ====================
  mkNlClub('nl-excelsior', 'Excelsior Rotterdam', 'EXC', 'nl_eerste_divisie', 'Rotterdam', 'Van Donge & De Roo Stadion', 4400, 71, '#e30613', '#111111', 1902),
  mkNlClub('nl-volendam', 'FC Volendam', 'VOL', 'nl_eerste_divisie', 'Volendam', 'Kras Stadion', 6984, 71, '#f36c21', '#111111', 1977),
  mkNlClub('nl-vitesse', 'Vitesse Arnhem', 'VIT', 'nl_eerste_divisie', 'Arnhem', 'GelreDome', 21248, 71, '#ffd100', '#111111', 1892),
  mkNlClub('nl-ado-den-haag', 'ADO Den Haag', 'ADO', 'nl_eerste_divisie', 'Den Haag', 'Bingoal Stadion', 15000, 70, '#008c45', '#ffd100', 1905, { hasO21Team: true, o21TeamId: 'nl-ado-o21' }),
  mkNlClub('nl-de-graafschap', 'De Graafschap', 'DGR', 'nl_eerste_divisie', 'Doetinchem', 'De Vijverberg', 12600, 70, '#006bb6', '#ffffff', 1954),
  mkNlClub('nl-emmen', 'FC Emmen', 'EMM', 'nl_eerste_divisie', 'Emmen', 'De Oude Meerdijk', 8600, 70, '#d2122e', '#ffffff', 1925),
  mkNlClub('nl-dordrecht', 'FC Dordrecht', 'DOR', 'nl_eerste_divisie', 'Dordrecht', 'Matchoholic Stadion', 4235, 69, '#00843d', '#ffffff', 1883),
  mkNlClub('nl-cambuur', 'SC Cambuur', 'CAM', 'nl_eerste_divisie', 'Leeuwarden', 'Kooi Stadion', 15000, 70, '#ffd100', '#0055a5', 1964),
  mkNlClub('nl-roda-jc', 'Roda JC Kerkrade', 'ROD', 'nl_eerste_divisie', 'Kerkrade', 'Parkstad Limburg Stadion', 19979, 69, '#ffd100', '#111111', 1962),
  mkNlClub('nl-vvv-venlo', 'VVV-Venlo', 'VVV', 'nl_eerste_divisie', 'Venlo', 'Covebo Stadion - De Koel', 8000, 68, '#ffd100', '#111111', 1903),
  mkNlClub('nl-mvv', 'MVV Maastricht', 'MVV', 'nl_eerste_divisie', 'Maastricht', 'Stadion De Geusselt', 10000, 67, '#e30613', '#ffffff', 1902),
  mkNlClub('nl-helmond-sport', 'Helmond Sport', 'HEL', 'nl_eerste_divisie', 'Helmond', 'GS Staalwerken Stadion', 4142, 67, '#e30613', '#111111', 1967),
  mkNlClub('nl-den-bosch', 'FC Den Bosch', 'FDB', 'nl_eerste_divisie', "'s-Hertogenbosch", 'Stadion De Vliert', 8500, 67, '#005ca9', '#ffffff', 1965),
  mkNlClub('nl-eindhoven', 'FC Eindhoven', 'FCE', 'nl_eerste_divisie', 'Eindhoven', 'Jan Louwers Stadion', 4200, 66, '#005aa9', '#ffffff', 1909),
  mkNlClub('nl-telstar', 'SC Telstar', 'TEL', 'nl_eerste_divisie', 'Velsen-Zuid', '711 Stadion', 5200, 66, '#ffffff', '#005ca9', 1963),
  mkNlClub('nl-top-oss', 'TOP Oss', 'OSS', 'nl_eerste_divisie', 'Oss', 'Frans Heesen Stadion', 4560, 65, '#e30613', '#ffffff', 1928),
  mkNlClub('nl-jong-ajax', 'Jong Ajax', 'JAJ', 'nl_eerste_divisie', 'Amsterdam', 'Sportcomplex De Toekomst', 2250, 68, '#d2122e', '#ffffff', 1900, { isReserveTeam: true, parentClubId: 'nl-ajax' }),
  mkNlClub('nl-jong-psv', 'Jong PSV', 'JPS', 'nl_eerste_divisie', 'Eindhoven', 'De Herdgang', 2500, 67, '#ed1c24', '#ffffff', 1913, { isReserveTeam: true, parentClubId: 'nl-psv' }),
  mkNlClub('nl-jong-az', 'Jong AZ', 'JAZ', 'nl_eerste_divisie', 'Wijdewormer', 'AFAS Trainingscomplex', 2000, 67, '#db0029', '#ffffff', 1967, { isReserveTeam: true, parentClubId: 'nl-az' }),
  mkNlClub('nl-jong-utrecht', 'Jong FC Utrecht', 'JUT', 'nl_eerste_divisie', 'Utrecht', 'Sportcomplex Zoudenbalch', 1500, 65, '#da291c', '#ffffff', 1970, { isReserveTeam: true, parentClubId: 'nl-utrecht' }),

  // ==================== TIER 3: TWEEDE DIVISIE (18 Klub) ====================
  mkNlClub('nl-spakenburg', 'SV Spakenburg', 'SPAK', 'nl_tweede_divisie', 'Bunschoten-Spakenburg', 'Sportpark De Westmaat', 8500, 61, '#005ca9', '#ffffff', 1931),
  mkNlClub('nl-katwijk', 'VV Katwijk', 'KAT', 'nl_tweede_divisie', 'Katwijk', 'Sportpark De Krom', 6000, 61, '#f36c21', '#111111', 1939),
  mkNlClub('nl-quick-boys', 'Quick Boys', 'QBO', 'nl_tweede_divisie', 'Katwijk aan Zee', 'Sportpark Nieuw Zuid', 8100, 61, '#005ca9', '#ffffff', 1920),
  mkNlClub('nl-rijnsburgse-boys', 'Rijnsburgse Boys', 'RBO', 'nl_tweede_divisie', 'Rijnsburg', 'Sportpark Middelmors', 6100, 60, '#ffd100', '#111111', 1930),
  mkNlClub('nl-afc-amsterdam', 'AFC Amsterdam', 'AFC', 'nl_tweede_divisie', 'Amsterdam', 'Sportpark Goed Genoeg', 3000, 60, '#e30613', '#111111', 1895),
  mkNlClub('nl-de-treffers', 'De Treffers', 'TRE', 'nl_tweede_divisie', 'Groesbeek', 'Sportpark Zuid', 4000, 59, '#e30613', '#111111', 1919),
  mkNlClub('nl-hardenberg', 'HHC Hardenberg', 'HHC', 'nl_tweede_divisie', 'Hardenberg', 'Sportpark De Boshoek', 4500, 59, '#f36c21', '#111111', 1954),
  mkNlClub('nl-koninklijke-hfc', 'Koninklijke HFC', 'HFC', 'nl_tweede_divisie', 'Haarlem', 'Sportpark Spanjaardslaan', 1500, 58, '#ffffff', '#005ca9', 1879),
  mkNlClub('nl-noordwijk', 'VV Noordwijk', 'NOO', 'nl_tweede_divisie', 'Noordwijk', 'Sportpark Duinwetering', 3500, 58, '#e30613', '#ffffff', 1933),
  mkNlClub('nl-scheveningen', 'SVV Scheveningen', 'SCH', 'nl_tweede_divisie', 'Den Haag', 'Sportpark Houtrust', 3500, 57, '#008c45', '#111111', 1919),
  mkNlClub('nl-barendrecht', 'BVV Barendrecht', 'BAR', 'nl_tweede_divisie', 'Barendrecht', 'Sportpark De Bongerd', 3000, 57, '#e30613', '#ffffff', 1926),
  mkNlClub('nl-gvvv', 'GVVV Veenendaal', 'GVV', 'nl_tweede_divisie', 'Veenendaal', 'Sportpark Panhuis', 4500, 57, '#005ca9', '#ffffff', 1947),
  mkNlClub('nl-ijsselmeervogels', 'VV IJsselmeervogels', 'IJS', 'nl_tweede_divisie', 'Bunschoten-Spakenburg', 'Sportpark De Westmaat', 9000, 58, '#e30613', '#ffffff', 1932),
  mkNlClub('nl-excelsior-maassluis', 'Excelsior Maassluis', 'EXM', 'nl_tweede_divisie', 'Maassluis', 'Sportpark Dijkpolder', 5000, 56, '#e30613', '#ffffff', 1918),
  mkNlClub('nl-rkav-volendam', 'RKAV Volendam', 'RKV', 'nl_tweede_divisie', 'Volendam', 'KWABO Stadion', 3000, 56, '#f36c21', '#ffffff', 1920),
  mkNlClub('nl-acv-assen', 'ACV Assen', 'ACV', 'nl_tweede_divisie', 'Assen', 'Univé Sportpark', 3000, 56, '#005ca9', '#111111', 1939),
  mkNlClub('nl-jong-sparta', 'Jong Sparta Rotterdam', 'JSP', 'nl_tweede_divisie', 'Rotterdam', 'Het Kasteel / Nieuw Terbregge', 1500, 60, '#d2122e', '#ffffff', 1888, { isReserveTeam: true, parentClubId: 'nl-sparta-rotterdam' }),
  mkNlClub('nl-jong-almere', 'Jong Almere City FC', 'JAL', 'nl_tweede_divisie', 'Almere', 'Yanmar Stadion', 1500, 58, '#d51e25', '#ffffff', 2001, { isReserveTeam: true, parentClubId: 'nl-almere-city' }),
]

export const DUTCH_O21_CLUBS: Club[] = [
  mkNlClub('nl-feyenoord-o21', 'Feyenoord O21', 'FEY O21', 'nl_o21', 'Rotterdam', 'Sportcomplex Varkenoord', 2500, 82, '#e30613', '#ffffff', 1908, { isReserveTeam: true, parentClubId: 'nl-feyenoord' }),
  mkNlClub('nl-twente-o21', 'FC Twente/Heracles O21', 'TWE O21', 'nl_o21', 'Enschede', 'Trainingscentrum Hengelo', 1500, 79, '#e30613', '#ffffff', 1965, { isReserveTeam: true, parentClubId: 'nl-twente' }),
  mkNlClub('nl-heerenveen-o21', 'sc Heerenveen O21', 'HEE O21', 'nl_o21', 'Heerenveen', 'Sportpark Skoatterwâld', 1500, 76, '#005ca9', '#ffffff', 1920, { isReserveTeam: true, parentClubId: 'nl-heerenveen' }),
  mkNlClub('nl-groningen-o21', 'FC Groningen O21', 'GRO O21', 'nl_o21', 'Groningen', 'Sportpark Corpus den Hoorn', 1500, 76, '#008749', '#ffffff', 1971, { isReserveTeam: true, parentClubId: 'nl-groningen' }),
  mkNlClub('nl-nec-o21', 'NEC Nijmegen O21', 'NEC O21', 'nl_o21', 'Nijmegen', 'De Eendracht', 1200, 75, '#e30613', '#009640', 1900, { isReserveTeam: true, parentClubId: 'nl-nec' }),
  mkNlClub('nl-pec-zwolle-o21', 'PEC Zwolle O21', 'PEC O21', 'nl_o21', 'Zwolle', 'Sportpark De Vegtlust', 1200, 74, '#005aa9', '#ffffff', 1910, { isReserveTeam: true, parentClubId: 'nl-pec-zwolle' }),
  mkNlClub('nl-willem-ii-o21', 'Willem II O21', 'WIL O21', 'nl_o21', 'Tilburg', 'Sportpark Prinsenhoeve', 1200, 74, '#da121a', '#0033a0', 1896, { isReserveTeam: true, parentClubId: 'nl-willem-ii' }),
  mkNlClub('nl-ado-o21', 'ADO Den Haag O21', 'ADO O21', 'nl_o21', 'Den Haag', 'Sportpark De Aftrap', 1200, 73, '#008c45', '#ffd100', 1905, { isReserveTeam: true, parentClubId: 'nl-ado-den-haag' }),
]
