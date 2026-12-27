import type { Club, LeagueTier } from '../types/game'

function mkEsClub(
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
  foundedYear = 1920,
  options?: {
    hasEuropeanQualification?: boolean
    isReserveTeam?: boolean
    parentClubId?: string
    hasBTeam?: boolean
    bTeamId?: string
  }
): Club {
  const isLaLiga = league === 'es_laliga'
  const isLaLiga2 = league === 'es_laliga2'
  const isFed = league === 'es_primera_fed_g1' || league === 'es_primera_fed_g2'

  const budgetIdr = isLaLiga
    ? 650_000_000_000 + Math.max(0, reputation - 74) * 58_000_000_000
    : isLaLiga2
      ? 95_000_000_000 + Math.max(0, reputation - 62) * 9_500_000_000
      : 14_000_000_000 + Math.max(0, reputation - 48) * 1_800_000_000

  const wageBudgetWeeklyIdr = isLaLiga
    ? 16_000_000_000 + Math.max(0, reputation - 74) * 1_400_000_000
    : isLaLiga2
      ? 3_200_000_000 + Math.max(0, reputation - 62) * 280_000_000
      : 550_000_000 + Math.max(0, reputation - 48) * 55_000_000

  const valuationIdr = isLaLiga ? budgetIdr * 8 : isLaLiga2 ? budgetIdr * 5 : budgetIdr * 3.5
  const staffLevel = isLaLiga ? (reputation >= 84 ? 5 : 4) : isLaLiga2 ? 3 : 2
  const trainingFacilities = isLaLiga ? (reputation >= 84 ? 5 : 4) : isLaLiga2 ? 3 : 2
  const youthAcademy = isLaLiga ? (reputation >= 83 ? 5 : 4) : isLaLiga2 ? 3 : 2.5

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/${id}.png`,
    league,
    city,
    clubStatus: isFed ? 'Semi-Pro' : 'Profesional',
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
    fanLoyalty: isLaLiga ? 84 : isLaLiga2 ? 75 : 64,
    boardConfidence: 74,
    formation: '4-3-3',
    mentality: 'Balanced',
    tacticalStyle: 'Penguasaan Bola',
    tacticalTempo: 'Normal',
    defensiveLine: 'Sedang',
    foundedYear,
    staffLevel,
    trainingFacilities,
    youthAcademy,
    hasEuropeanQualification: options?.hasEuropeanQualification,
    isReserveTeam: options?.isReserveTeam,
    parentClubId: options?.parentClubId,
    hasBTeam: options?.hasBTeam,
    bTeamId: options?.bTeamId,
    trophies: [],
    clubHistory: [],
  }
}

const RAW_SPANISH_CLUBS: Club[] = [
  // ==================== TIER 1: LALIGA (20 KLUB) ====================
  mkEsClub('es-real-madrid', 'Real Madrid CF', 'Real Madrid', 'es_laliga', 'Madrid', 'Santiago Bernabéu', 81044, 93, '#FEBE10', '#FFFFFF', 1902, { hasEuropeanQualification: true }),
  mkEsClub('es-barcelona', 'FC Barcelona', 'Barcelona', 'es_laliga', 'Barcelona', 'Spotify Camp Nou', 99354, 91, '#004D98', '#A50044', 1899, { hasEuropeanQualification: true }),
  mkEsClub('es-atletico-madrid', 'Atlético de Madrid', 'Atlético', 'es_laliga', 'Madrid', 'Cívitas Metropolitano', 70460, 88, '#CB3524', '#FFFFFF', 1903, { hasEuropeanQualification: true }),
  mkEsClub('es-athletic-club', 'Athletic Club', 'Athletic', 'es_laliga', 'Bilbao', 'San Mamés', 53289, 83, '#EE2523', '#FFFFFF', 1898, { hasEuropeanQualification: true }),
  mkEsClub('es-villarreal', 'Villarreal CF', 'Villarreal', 'es_laliga', 'Villarreal', 'Estadio de la Cerámica', 23008, 82, '#FFE667', '#005187', 1923, { hasEuropeanQualification: true }),
  mkEsClub('es-real-betis', 'Real Betis Balompié', 'Real Betis', 'es_laliga', 'Sevilla', 'Benito Villamarín', 60721, 81, '#0BB363', '#FFFFFF', 1907, { hasEuropeanQualification: true }),
  mkEsClub('es-real-sociedad', 'Real Sociedad', 'Real Sociedad', 'es_laliga', 'San Sebastián', 'Reale Arena', 39313, 81, '#0067B1', '#FFFFFF', 1909, { hasEuropeanQualification: true }),
  mkEsClub('es-girona', 'Girona FC', 'Girona', 'es_laliga', 'Girona', 'Montilivi', 14624, 79, '#CD2534', '#FFFFFF', 1930),
  mkEsClub('es-sevilla', 'Sevilla FC', 'Sevilla', 'es_laliga', 'Sevilla', 'Ramón Sánchez-Pizjuán', 43883, 80, '#F43333', '#FFFFFF', 1890),
  mkEsClub('es-valencia', 'Valencia CF', 'Valencia', 'es_laliga', 'Valencia', 'Mestalla', 49430, 79, '#FFFFFF', '#FF6600', 1919),
  mkEsClub('es-celta-vigo', 'RC Celta de Vigo', 'Celta Vigo', 'es_laliga', 'Vigo', 'Balaídos', 24870, 78, '#8AC3EE', '#FFFFFF', 1923),
  mkEsClub('es-osasuna', 'CA Osasuna', 'Osasuna', 'es_laliga', 'Pamplona', 'El Sadar', 23576, 77, '#D91A21', '#0A346F', 1920),
  mkEsClub('es-mallorca', 'RCD Mallorca', 'Mallorca', 'es_laliga', 'Palma', 'Son Moix', 23142, 76, '#E20613', '#000000', 1916),
  mkEsClub('es-rayo-vallecano', 'Rayo Vallecano', 'Rayo Vallecano', 'es_laliga', 'Madrid', 'Estadio de Vallecas', 14708, 76, '#FFFFFF', '#E51B24', 1924),
  mkEsClub('es-getafe', 'Getafe CF', 'Getafe', 'es_laliga', 'Getafe', 'Coliseum', 16500, 76, '#005999', '#FFFFFF', 1983),
  mkEsClub('es-alaves', 'Deportivo Alavés', 'Alavés', 'es_laliga', 'Vitoria-Gasteiz', 'Mendizorrotza', 19840, 75, '#004B9C', '#FFFFFF', 1921),
  mkEsClub('es-espanyol', 'RCD Espanyol', 'Espanyol', 'es_laliga', 'Barcelona', 'RCDE Stadium', 40000, 76, '#007FC8', '#FFFFFF', 1900),
  mkEsClub('es-elche', 'Elche CF', 'Elche', 'es_laliga', 'Elche', 'Martínez Valero', 31388, 74, '#FFFFFF', '#007A33', 1923),
  mkEsClub('es-levante', 'Levante UD', 'Levante', 'es_laliga', 'Valencia', 'Ciutat de València', 26354, 74, '#004C99', '#A6192E', 1909),
  mkEsClub('es-real-oviedo', 'Real Oviedo', 'Real Oviedo', 'es_laliga', 'Oviedo', 'Carlos Tartiere', 30500, 74, '#0055A4', '#FFFFFF', 1926),

  // ==================== TIER 2: LALIGA2 (22 KLUB) ====================
  mkEsClub('es-las-palmas', 'UD Las Palmas', 'Las Palmas', 'es_laliga2', 'Las Palmas', 'Gran Canaria', 32392, 73, '#FFE400', '#00529F', 1949),
  mkEsClub('es-leganes', 'CD Leganés', 'Leganés', 'es_laliga2', 'Leganés', 'Butarque', 12454, 72, '#FFFFFF', '#005CA9', 1928),
  mkEsClub('es-real-valladolid', 'Real Valladolid', 'Valladolid', 'es_laliga2', 'Valladolid', 'José Zorrilla', 27618, 72, '#5F259F', '#FFFFFF', 1928),
  mkEsClub('es-real-zaragoza', 'Real Zaragoza', 'Zaragoza', 'es_laliga2', 'Zaragoza', 'La Romareda', 33608, 71, '#FFFFFF', '#005BAC', 1932),
  mkEsClub('es-racing-santander', 'Racing de Santander', 'Racing', 'es_laliga2', 'Santander', 'El Sardinero', 22222, 71, '#008B45', '#FFFFFF', 1913),
  mkEsClub('es-sporting-gijon', 'Sporting de Gijón', 'Sporting', 'es_laliga2', 'Gijón', 'El Molinón', 29371, 70, '#D61E24', '#FFFFFF', 1905),
  mkEsClub('es-eibar', 'SD Eibar', 'Eibar', 'es_laliga2', 'Eibar', 'Ipurua', 8164, 70, '#004A99', '#A81E2E', 1940),
  mkEsClub('es-granada', 'Granada CF', 'Granada', 'es_laliga2', 'Granada', 'Nuevo Los Cármenes', 19336, 71, '#C8102E', '#FFFFFF', 1931),
  mkEsClub('es-almeria', 'UD Almería', 'Almería', 'es_laliga2', 'Almería', 'Power Horse Stadium', 17400, 71, '#E30613', '#FFFFFF', 1989),
  mkEsClub('es-cadiz', 'Cádiz CF', 'Cádiz', 'es_laliga2', 'Cádiz', 'Nuevo Mirandilla', 20724, 70, '#FFDF00', '#004B93', 1910),
  mkEsClub('es-malaga', 'Málaga CF', 'Málaga', 'es_laliga2', 'Málaga', 'La Rosaleda', 30044, 69, '#008FD5', '#FFFFFF', 1948),
  mkEsClub('es-deportivo-coruna', 'Deportivo de La Coruña', 'Deportivo', 'es_laliga2', 'A Coruña', 'Riazor', 32490, 70, '#0055A4', '#FFFFFF', 1906),
  mkEsClub('es-burgos', 'Burgos CF', 'Burgos', 'es_laliga2', 'Burgos', 'El Plantío', 12642, 67, '#FFFFFF', '#111111', 1985),
  mkEsClub('es-cordoba', 'Córdoba CF', 'Córdoba', 'es_laliga2', 'Córdoba', 'Nuevo Arcángel', 21822, 67, '#00853E', '#FFFFFF', 1954),
  mkEsClub('es-albacete', 'Albacete Balompié', 'Albacete', 'es_laliga2', 'Albacete', 'Carlos Belmonte', 17524, 67, '#FFFFFF', '#C8102E', 1940),
  mkEsClub('es-castellon', 'CD Castellón', 'Castellón', 'es_laliga2', 'Castellón', 'Castalia', 15500, 66, '#000000', '#FFFFFF', 1922),
  mkEsClub('es-huesca', 'SD Huesca', 'Huesca', 'es_laliga2', 'Huesca', 'El Alcoraz', 9100, 67, '#003876', '#A61C31', 1960),
  mkEsClub('es-mirandes', 'CD Mirandés', 'Mirandés', 'es_laliga2', 'Miranda de Ebro', 'Anduva', 5759, 66, '#D92229', '#111111', 1927),
  mkEsClub('es-cultural-leonesa', 'Cultural Leonesa', 'Cultural', 'es_laliga2', 'León', 'Reino de León', 13451, 65, '#FFFFFF', '#9E1B32', 1923),
  mkEsClub('es-ceuta', 'AD Ceuta FC', 'Ceuta', 'es_laliga2', 'Ceuta', 'Alfonso Murube', 6500, 64, '#FFFFFF', '#111111', 1956),
  mkEsClub('es-andorra', 'FC Andorra', 'Andorra', 'es_laliga2', 'Andorra la Vella', 'Estadi Nacional', 3347, 65, '#003DA5', '#FEDD00', 1942),
  mkEsClub('es-real-sociedad-b', 'Real Sociedad B', 'R. Sociedad B', 'es_laliga2', 'San Sebastián', 'Zubieta', 2500, 64, '#0067B1', '#FFFFFF', 1951, { isReserveTeam: true, parentClubId: 'es-real-sociedad' }),

  // ==================== TIER 3: PRIMERA FEDERACIÓN - GRUPO I (20 KLUB) ====================
  mkEsClub('es-real-madrid-castilla', 'Real Madrid Castilla', 'Castilla', 'es_primera_fed_g1', 'Madrid', 'Alfredo Di Stéfano', 6000, 62, '#FEBE10', '#FFFFFF', 1930, { isReserveTeam: true, parentClubId: 'es-real-madrid' }),
  mkEsClub('es-bilbao-athletic', 'Bilbao Athletic', 'Bilbao Ath.', 'es_primera_fed_g1', 'Bilbao', 'Lezama', 3250, 60, '#EE2523', '#FFFFFF', 1964, { isReserveTeam: true, parentClubId: 'es-athletic-club' }),
  mkEsClub('es-celta-fortuna', 'Celta Fortuna', 'Celta B', 'es_primera_fed_g1', 'Vigo', 'Barreiro', 4500, 59, '#8AC3EE', '#FFFFFF', 1927, { isReserveTeam: true, parentClubId: 'es-celta-vigo' }),
  mkEsClub('es-osasuna-promesas', 'Osasuna Promesas', 'Osasuna B', 'es_primera_fed_g1', 'Pamplona', 'Tajonar', 4500, 58, '#D91A21', '#0A346F', 1962, { isReserveTeam: true, parentClubId: 'es-osasuna' }),
  mkEsClub('es-tenerife', 'CD Tenerife', 'Tenerife', 'es_primera_fed_g1', 'Santa Cruz', 'Heliodoro Rodríguez', 22824, 63, '#0055A4', '#FFFFFF', 1912),
  mkEsClub('es-racing-ferrol', 'Racing de Ferrol', 'Ferrol', 'es_primera_fed_g1', 'Ferrol', 'A Malata', 12043, 62, '#00843D', '#FFFFFF', 1919),
  mkEsClub('es-ponferradina', 'SD Ponferradina', 'Ponferradina', 'es_primera_fed_g1', 'Ponferrada', 'El Toralín', 8400, 61, '#005CA9', '#FFFFFF', 1922),
  mkEsClub('es-unionistas', 'Unionistas de Salamanca', 'Unionistas', 'es_primera_fed_g1', 'Salamanca', 'Reina Sofía', 4895, 58, '#111111', '#FFFFFF', 2013),
  mkEsClub('es-lugo', 'CD Lugo', 'Lugo', 'es_primera_fed_g1', 'Lugo', 'Anxo Carro', 7070, 59, '#E30613', '#FFFFFF', 1953),
  mkEsClub('es-barakaldo', 'Barakaldo CF', 'Barakaldo', 'es_primera_fed_g1', 'Barakaldo', 'Lasesarre', 7960, 57, '#FFD100', '#111111', 1917),
  mkEsClub('es-zamora', 'Zamora CF', 'Zamora', 'es_primera_fed_g1', 'Zamora', 'Ruta de la Plata', 7813, 56, '#C8102E', '#FFFFFF', 1968),
  mkEsClub('es-ourense', 'Ourense CF', 'Ourense', 'es_primera_fed_g1', 'Ourense', 'O Couto', 5659, 55, '#004A99', '#FFFFFF', 1977),
  mkEsClub('es-arenteio', 'CD Arenteiro', 'Arenteiro', 'es_primera_fed_g1', 'O Carballiño', 'Espiñedo', 4500, 55, '#008037', '#FFFFFF', 1958),
  mkEsClub('es-real-aviles', 'Real Avilés Industrial', 'Avilés', 'es_primera_fed_g1', 'Avilés', 'Román Suárez Puerta', 5400, 55, '#0055A4', '#FFFFFF', 1903),
  mkEsClub('es-pontevedra', 'Pontevedra CF', 'Pontevedra', 'es_primera_fed_g1', 'Pontevedra', 'Pasarón', 12000, 57, '#7A1C38', '#FFFFFF', 1941),
  mkEsClub('es-arenas-club', 'Arenas Club', 'Arenas', 'es_primera_fed_g1', 'Getxo', 'Gobela', 1200, 54, '#D91A21', '#111111', 1909),
  mkEsClub('es-guadalajara', 'CD Guadalajara', 'Guadalajara', 'es_primera_fed_g1', 'Guadalajara', 'Pedro Escartín', 7000, 54, '#6A1B9A', '#FFFFFF', 1947),
  mkEsClub('es-talavera', 'CF Talavera de la Reina', 'Talavera', 'es_primera_fed_g1', 'Talavera', 'El Prado', 5000, 54, '#0055A4', '#FFFFFF', 2011),
  mkEsClub('es-cacereno', 'CP Cacereño', 'Cacereño', 'es_primera_fed_g1', 'Cáceres', 'Príncipe Felipe', 7000, 55, '#008037', '#FFFFFF', 1919),
  mkEsClub('es-merida', 'Mérida AD', 'Mérida', 'es_primera_fed_g1', 'Mérida', 'Romano José Fouto', 14600, 56, '#FFFFFF', '#111111', 2013),

  // ==================== TIER 3: PRIMERA FEDERACIÓN - GRUPO II (20 KLUB) ====================
  mkEsClub('es-barca-atletic', 'Barça Atlètic', 'Barça B', 'es_primera_fed_g2', 'Barcelona', 'Johan Cruyff', 6000, 62, '#004D98', '#A50044', 1970, { isReserveTeam: true, parentClubId: 'es-barcelona' }),
  mkEsClub('es-atletico-b', 'Atlético de Madrid B', 'Atlético B', 'es_primera_fed_g2', 'Majadahonda', 'Cerro del Espino', 3800, 60, '#CB3524', '#FFFFFF', 1963, { isReserveTeam: true, parentClubId: 'es-atletico-madrid' }),
  mkEsClub('es-villarreal-b', 'Villarreal CF B', 'Villarreal B', 'es_primera_fed_g2', 'Villarreal', 'Ciudad Deportiva', 5000, 59, '#FFE667', '#005187', 1999, { isReserveTeam: true, parentClubId: 'es-villarreal' }),
  mkEsClub('es-betis-deportivo', 'Betis Deportivo', 'Betis B', 'es_primera_fed_g2', 'Sevilla', 'Luis del Sol', 3000, 58, '#0BB363', '#FFFFFF', 1942, { isReserveTeam: true, parentClubId: 'es-real-betis' }),
  mkEsClub('es-sevilla-atletico', 'Sevilla Atlético', 'Sevilla B', 'es_primera_fed_g2', 'Sevilla', 'Jesús Navas', 7500, 58, '#F43333', '#FFFFFF', 1958, { isReserveTeam: true, parentClubId: 'es-sevilla' }),
  mkEsClub('es-cartagena', 'FC Cartagena', 'Cartagena', 'es_primera_fed_g2', 'Cartagena', 'Cartagonova', 15105, 62, '#111111', '#FFFFFF', 1995),
  mkEsClub('es-eldense', 'CD Eldense', 'Eldense', 'es_primera_fed_g2', 'Elda', 'Nuevo Pepico Amat', 5776, 61, '#003876', '#C8102E', 1921),
  mkEsClub('es-real-murcia', 'Real Murcia CF', 'Real Murcia', 'es_primera_fed_g2', 'Murcia', 'Enrique Roca', 31179, 61, '#D31C2B', '#FFFFFF', 1920),
  mkEsClub('es-hercules', 'Hércules CF', 'Hércules', 'es_primera_fed_g2', 'Alicante', 'José Rico Pérez', 29500, 59, '#005CA9', '#FFFFFF', 1922),
  mkEsClub('es-ibiza', 'UD Ibiza', 'Ibiza', 'es_primera_fed_g2', 'Ibiza', 'Can Misses', 6500, 60, '#00A3E0', '#FFFFFF', 2015),
  mkEsClub('es-alcorcon', 'AD Alcorcón', 'Alcorcón', 'es_primera_fed_g2', 'Alcorcón', 'Santo Domingo', 5100, 59, '#FFD100', '#004B93', 1971),
  mkEsClub('es-sabadell', 'CE Sabadell', 'Sabadell', 'es_primera_fed_g2', 'Sabadell', 'Nova Creu Alta', 11908, 57, '#0055A4', '#FFFFFF', 1903),
  mkEsClub('es-gimnastic', 'Gimnàstic de Tarragona', 'Nàstic', 'es_primera_fed_g2', 'Tarragona', 'Nou Estadi', 14591, 60, '#C8102E', '#FFFFFF', 1886),
  mkEsClub('es-marbella', 'Marbella FC', 'Marbella', 'es_primera_fed_g2', 'Marbella', 'Banús Football Center', 4000, 57, '#FFFFFF', '#003876', 1997),
  mkEsClub('es-antequera', 'Antequera CF', 'Antequera', 'es_primera_fed_g2', 'Antequera', 'El Maulí', 4500, 56, '#008037', '#FFFFFF', 1992),
  mkEsClub('es-algeciras', 'Algeciras CF', 'Algeciras', 'es_primera_fed_g2', 'Algeciras', 'Nuevo Mirador', 7200, 56, '#E30613', '#FFFFFF', 1909),
  mkEsClub('es-torremolinos', 'Juventud Torremolinos', 'Torremolinos', 'es_primera_fed_g2', 'Torremolinos', 'El Pozuelo', 3000, 54, '#008037', '#FFFFFF', 1958),
  mkEsClub('es-europa', 'CE Europa', 'Europa', 'es_primera_fed_g2', 'Barcelona', 'Nou Sardenya', 4000, 55, '#004D98', '#FFFFFF', 1907),
  mkEsClub('es-tarazona', 'SD Tarazona', 'Tarazona', 'es_primera_fed_g2', 'Tarazona', 'Municipal de Tarazona', 2500, 55, '#C8102E', '#004B93', 1969),
  mkEsClub('es-teruel', 'CD Teruel', 'Teruel', 'es_primera_fed_g2', 'Teruel', 'Pinilla', 4500, 54, '#D91A21', '#004B93', 1954),
]

// Bidirectional linking between parent clubs and their satellite/B-teams
const B_TEAM_BY_PARENT = new Map<string, string>()
for (const c of RAW_SPANISH_CLUBS) {
  if (c.isReserveTeam && c.parentClubId) {
    B_TEAM_BY_PARENT.set(c.parentClubId, c.id)
  }
}

export const SPANISH_CLUBS: Club[] = RAW_SPANISH_CLUBS.map((club) => {
  const bId = B_TEAM_BY_PARENT.get(club.id)
  if (!bId) return club
  return {
    ...club,
    hasBTeam: true,
    bTeamId: bId,
  }
})
