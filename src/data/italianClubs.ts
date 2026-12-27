import type { Club, LeagueTier } from '../types/game'

function mkItClub(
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
  foundedYear = 1907
): Club {
  const isA = league === 'it_serie_a'
  const isB = league === 'it_serie_b'

  // Serie A aligned with Premier League / LaLiga European top tier; stepped down to Serie B & Serie C
  const budgetIdr = isA
    ? 340_000_000_000 + Math.max(0, reputation - 74) * 32_000_000_000
    : isB
      ? 45_000_000_000 + Math.max(0, reputation - 64) * 4_500_000_000
      : 9_500_000_000 + Math.max(0, reputation - 52) * 950_000_000

  const wageBudgetWeeklyIdr = isA
    ? 9_500_000_000 + Math.max(0, reputation - 74) * 850_000_000
    : isB
      ? 1_350_000_000 + Math.max(0, reputation - 64) * 140_000_000
      : 320_000_000 + Math.max(0, reputation - 52) * 28_000_000

  const valuationIdr = isA ? budgetIdr * 8.5 : isB ? budgetIdr * 4.8 : budgetIdr * 3.2
  const staffLevel = isA ? (reputation >= 82 ? 5 : 4) : isB ? 3 : 2
  const trainingFacilities = isA ? (reputation >= 82 ? 5 : 4) : isB ? 3 : 2
  const youthAcademy = isA ? (reputation >= 80 ? 5 : 4) : isB ? 3.5 : 2.5

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/it/${id}.png`,
    league,
    city,
    clubStatus: 'Profesional',
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    managerName: `Allenatore ${shortName}`,
    budgetIdr,
    wageBudgetWeeklyIdr,
    wageCapWeeklyIdr: wageBudgetWeeklyIdr,
    valuationIdr,
    fanLoyalty: isA ? 86 : isB ? 75 : 66,
    boardConfidence: 74,
    formation: '3-5-2',
    mentality: 'Balanced',
    tacticalStyle: 'Penguasaan Bola',
    tacticalTempo: 'Normal',
    defensiveLine: 'Sedang',
    foundedYear,
    staffLevel,
    trainingFacilities,
    youthAcademy,
    trophies: [],
    clubHistory: [],
    nonEuSignedThisSeason: 0,
  }
}

export const ITALIAN_CLUBS: Club[] = [
  // ==================== SERIE A (20 KLUB) ====================
  mkItClub('it-inter', 'FC Internazionale Milano', 'INT', 'it_serie_a', 'Milano', 'Stadio Giuseppe Meazza', 75817, 90, '#010E80', '#000000', 1908),
  mkItClub('it-napoli', 'SSC Napoli', 'NAP', 'it_serie_a', 'Napoli', 'Stadio Diego Armando Maradona', 54726, 87, '#12A0D7', '#FFFFFF', 1926),
  mkItClub('it-atalanta', 'Atalanta BC', 'ATA', 'it_serie_a', 'Bergamo', 'Gewiss Stadium', 24950, 86, '#1E71B8', '#000000', 1907),
  mkItClub('it-juventus', 'Juventus FC', 'JUV', 'it_serie_a', 'Torino', 'Allianz Stadium', 41507, 88, '#000000', '#FFFFFF', 1897),
  mkItClub('it-milan', 'AC Milan', 'MIL', 'it_serie_a', 'Milano', 'Stadio Giuseppe Meazza', 75817, 87, '#FB090B', '#000000', 1899),
  mkItClub('it-lazio', 'SS Lazio', 'LAZ', 'it_serie_a', 'Roma', 'Stadio Olimpico', 70634, 84, '#87D8F7', '#FFFFFF', 1900),
  mkItClub('it-bologna', 'Bologna FC 1909', 'BOL', 'it_serie_a', 'Bologna', 'Stadio Renato Dall’Ara', 36462, 82, '#A21C26', '#1B2D4F', 1909),
  mkItClub('it-fiorentina', 'ACF Fiorentina', 'FIO', 'it_serie_a', 'Firenze', 'Stadio Artemio Franchi', 43147, 83, '#482E92', '#FFFFFF', 1926),
  mkItClub('it-roma', 'AS Roma', 'ROM', 'it_serie_a', 'Roma', 'Stadio Olimpico', 70634, 84, '#8E1F2F', '#F0BC42', 1927),
  mkItClub('it-udinese', 'Udinese Calcio', 'UDI', 'it_serie_a', 'Udine', 'Bluenergy Stadium', 25144, 78, '#000000', '#FFFFFF', 1896),
  mkItClub('it-torino', 'Torino FC', 'TOR', 'it_serie_a', 'Torino', 'Stadio Olimpico Grande Torino', 28177, 79, '#8A1E03', '#FFFFFF', 1906),
  mkItClub('it-genoa', 'Genoa CFC', 'GEN', 'it_serie_a', 'Genova', 'Stadio Luigi Ferraris', 33205, 78, '#AD1927', '#042A5E', 1893),
  mkItClub('it-como', 'Como 1907', 'COM', 'it_serie_a', 'Como', 'Stadio Giuseppe Sinigaglia', 13602, 77, '#0056A3', '#FFFFFF', 1907),
  mkItClub('it-cagliari', 'Cagliari Calcio', 'CAG', 'it_serie_a', 'Cagliari', 'Unipol Domus', 16416, 76, '#A31F34', '#002350', 1920),
  mkItClub('it-verona', 'Hellas Verona FC', 'VER', 'it_serie_a', 'Verona', 'Stadio Marcantonio Bentegodi', 31045, 76, '#003875', '#FFD700', 1903),
  mkItClub('it-parma', 'Parma Calcio 1913', 'PAR', 'it_serie_a', 'Parma', 'Stadio Ennio Tardini', 22352, 77, '#FFED00', '#003B79', 1913),
  mkItClub('it-lecce', 'US Lecce', 'LEC', 'it_serie_a', 'Lecce', 'Stadio Via del Mare', 31533, 75, '#E2001A', '#FFED00', 1908),
  mkItClub('it-empoli', 'Empoli FC', 'EMP', 'it_serie_a', 'Empoli', 'Stadio Carlo Castellani', 16284, 76, '#00579C', '#FFFFFF', 1920),
  mkItClub('it-venezia', 'Venezia FC', 'VEN', 'it_serie_a', 'Venezia', 'Stadio Pier Luigi Penzo', 11150, 74, '#FF6600', '#006847', 1907),
  mkItClub('it-monza', 'AC Monza', 'MON', 'it_serie_a', 'Monza', 'U-Power Stadium', 17102, 75, '#E30613', '#FFFFFF', 1912),

  // ==================== SERIE B (20 KLUB) ====================
  mkItClub('it-sassuolo', 'US Sassuolo Calcio', 'SAS', 'it_serie_b', 'Sassuolo', 'Mapei Stadium', 21525, 73, '#009E49', '#000000', 1920),
  mkItClub('it-pisa', 'Pisa SC', 'PIS', 'it_serie_b', 'Pisa', 'Arena Garibaldi', 14000, 71, '#004A99', '#000000', 1909),
  mkItClub('it-spezia', 'Spezia Calcio', 'SPE', 'it_serie_b', 'La Spezia', 'Stadio Alberto Picco', 11968, 70, '#FFFFFF', '#000000', 1906),
  mkItClub('it-cremonese', 'US Cremonese', 'CRE', 'it_serie_b', 'Cremona', 'Stadio Giovanni Zini', 15191, 71, '#D32F2F', '#757575', 1903),
  mkItClub('it-juve-stabia', 'SS Juve Stabia', 'JVS', 'it_serie_b', 'Castellammare di Stabia', 'Stadio Romeo Menti', 7642, 67, '#FFCC00', '#003399', 1907),
  mkItClub('it-catanzaro', 'US Catanzaro 1929', 'CAT', 'it_serie_b', 'Catanzaro', 'Stadio Nicola Ceravolo', 14650, 68, '#D61E27', '#FFCC00', 1929),
  mkItClub('it-palermo', 'Palermo FC', 'PAL', 'it_serie_b', 'Palermo', 'Stadio Renzo Barbera', 36365, 71, '#F59BB2', '#000000', 1900),
  mkItClub('it-bari', 'SSC Bari', 'BAR', 'it_serie_b', 'Bari', 'Stadio San Nicola', 58270, 70, '#E30613', '#FFFFFF', 1908),
  mkItClub('it-cesena', 'Cesena FC', 'CES', 'it_serie_b', 'Cesena', 'Orogel Stadium', 20194, 68, '#000000', '#FFFFFF', 1940),
  mkItClub('it-modena', 'Modena FC 2018', 'MOD', 'it_serie_b', 'Modena', 'Stadio Alberto Braglia', 21151, 68, '#FFD700', '#003399', 1912),
  mkItClub('it-carrarese', 'Carrarese Calcio 1908', 'CAR', 'it_serie_b', 'Carrara', 'Stadio dei Marmi', 4194, 65, '#004B96', '#FFDE00', 1908),
  mkItClub('it-reggiana', 'AC Reggiana 1919', 'REG', 'it_serie_b', 'Reggio Emilia', 'Mapei Stadium', 21525, 67, '#7A1C24', '#FFFFFF', 1919),
  mkItClub('it-brescia', 'Brescia Calcio', 'BRE', 'it_serie_b', 'Brescia', 'Stadio Mario Rigamonti', 19550, 69, '#004A99', '#FFFFFF', 1911),
  mkItClub('it-sudtirol', 'FC Südtirol', 'SUD', 'it_serie_b', 'Bolzano', 'Stadio Druso', 5539, 66, '#FFFFFF', '#D81E27', 1974),
  mkItClub('it-mantova', 'Mantova 1911', 'MAN', 'it_serie_b', 'Mantova', 'Stadio Danilo Martelli', 11219, 66, '#E30613', '#FFFFFF', 1911),
  mkItClub('it-sampdoria', 'UC Sampdoria', 'SAM', 'it_serie_b', 'Genova', 'Stadio Luigi Ferraris', 33205, 72, '#005CA9', '#FFFFFF', 1946),
  mkItClub('it-cittadella', 'AS Cittadella', 'CIT', 'it_serie_b', 'Cittadella', 'Stadio Pier Cesare Tombolato', 7623, 66, '#7C1D26', '#FFFFFF', 1973),
  mkItClub('it-frosinone', 'Frosinone Calcio', 'FRO', 'it_serie_b', 'Frosinone', 'Stadio Benito Stirpe', 16227, 69, '#FFD200', '#0055A4', 1906),
  mkItClub('it-salernitana', 'US Salernitana 1919', 'SAL', 'it_serie_b', 'Salerno', 'Stadio Arechi', 31300, 70, '#7B1113', '#FFFFFF', 1919),
  mkItClub('it-cosenza', 'Cosenza Calcio', 'COS', 'it_serie_b', 'Cosenza', 'Stadio San Vito-Gigi Marulla', 20987, 65, '#003C88', '#D32F2F', 1914),

  // ==================== SERIE C - GIRONE A (20 KLUB) ====================
  mkItClub('it-padova', 'Calcio Padova', 'PAD', 'it_serie_c_a', 'Padova', 'Stadio Euganeo', 32420, 62, '#D81E27', '#FFFFFF', 1910),
  mkItClub('it-vicenza', 'LR Vicenza', 'VIC', 'it_serie_c_a', 'Vicenza', 'Stadio Romeo Menti', 13173, 62, '#D81E27', '#FFFFFF', 1902),
  mkItClub('it-feralpisalo', 'FeralpiSalò', 'FER', 'it_serie_c_a', 'Salò', 'Stadio Lino Turina', 2364, 59, '#006847', '#004A99', 2009),
  mkItClub('it-albinoleffe', 'UC AlbinoLeffe', 'ALB', 'it_serie_c_a', 'Zanica', 'AlbinoLeffe Stadium', 1791, 57, '#0066B3', '#FFFFFF', 1998),
  mkItClub('it-renate', 'AC Renate', 'REN', 'it_serie_c_a', 'Renate', 'Stadio Città di Meda', 2500, 56, '#0055A4', '#000000', 1947),
  mkItClub('it-giana-erminio', 'AS Giana Erminio', 'GIA', 'it_serie_c_a', 'Gorgonzola', 'Stadio Città di Gorgonzola', 3766, 56, '#0056A3', '#FFFFFF', 1909),
  mkItClub('it-trento', 'AC Trento 1921', 'TRE', 'it_serie_c_a', 'Trento', 'Stadio Briamasco', 4200, 57, '#FFCC00', '#003399', 1921),
  mkItClub('it-atalanta-u23', 'Atalanta U23', 'ATU', 'it_serie_c_a', 'Caravaggio', 'Stadio Comunale', 2180, 58, '#1E71B8', '#000000', 2023),
  mkItClub('it-virtus-verona', 'Virtus Verona', 'VVR', 'it_serie_c_a', 'Verona', 'Stadio Gavagnin-Nocini', 1500, 55, '#D81E27', '#003399', 1921),
  mkItClub('it-alcione-milano', 'Alcione Milano', 'ALC', 'it_serie_c_a', 'Milano', 'Arena Civica', 10000, 56, '#FF6600', '#003399', 1952),
  mkItClub('it-arzignano', 'FC Arzignano Valchiampo', 'ARZ', 'it_serie_c_a', 'Arzignano', 'Stadio Tommaso Dal Molin', 1690, 55, '#FFCC00', '#0072BC', 2011),
  mkItClub('it-novara', 'Novara FC', 'NOV', 'it_serie_c_a', 'Novara', 'Stadio Silvio Piola', 17875, 58, '#0072BC', '#FFFFFF', 1908),
  mkItClub('it-lumezzane', 'FC Lumezzane', 'LUM', 'it_serie_c_a', 'Lumezzane', 'Stadio Tullio Saleri', 4150, 56, '#D81E27', '#003399', 1948),
  mkItClub('it-pergolettese', 'US Pergolettese 1932', 'PER', 'it_serie_c_a', 'Crema', 'Stadio Giuseppe Voltini', 4095, 54, '#FFCC00', '#003399', 1932),
  mkItClub('it-pro-vercelli', 'FC Pro Vercelli 1892', 'PVE', 'it_serie_c_a', 'Vercelli', 'Stadio Silvio Piola', 5505, 56, '#FFFFFF', '#000000', 1892),
  mkItClub('it-lecco', 'Calcio Lecco 1912', 'LEC', 'it_serie_c_a', 'Lecco', 'Stadio Rigamonti-Ceppi', 5508, 58, '#0072BC', '#003399', 1912),
  mkItClub('it-triestina', 'US Triestina Calcio 1918', 'TRI', 'it_serie_c_a', 'Trieste', 'Stadio Nereo Rocco', 26566, 59, '#D81E27', '#FFFFFF', 1918),
  mkItClub('it-pro-patria', 'Aurora Pro Patria 1919', 'PPA', 'it_serie_c_a', 'Busto Arsizio', 'Stadio Carlo Speroni', 5867, 55, '#003399', '#FFFFFF', 1919),
  mkItClub('it-caldiero', 'Calcio Caldiero Terme', 'CAL', 'it_serie_c_a', 'Caldiero', 'Stadio Mario Berti', 1500, 53, '#FFCC00', '#006847', 1934),
  mkItClub('it-union-clodiense', 'Union Clodiense Chioggia', 'UCC', 'it_serie_c_a', 'Chioggia', 'Stadio Aldo e Dino Ballarin', 3622, 53, '#7C1D26', '#FFFFFF', 1971),

  // ==================== SERIE C - GIRONE B (20 KLUB) ====================
  mkItClub('it-virtus-entella', 'Virtus Entella', 'ENT', 'it_serie_c_b', 'Chiavari', 'Stadio Comunale', 5587, 61, '#009FE3', '#FFFFFF', 1914),
  mkItClub('it-ternana', 'Ternana Calcio', 'TER', 'it_serie_c_b', 'Terni', 'Stadio Libero Liberati', 22000, 62, '#D81E27', '#00843D', 1925),
  mkItClub('it-torres', 'Torres', 'TOR', 'it_serie_c_b', 'Sassari', 'Stadio Vanni Sanna', 7480, 59, '#D81E27', '#003399', 1903),
  mkItClub('it-pescara', 'Delfino Pescara 1936', 'PES', 'it_serie_c_b', 'Pescara', 'Stadio Adriatico', 20515, 61, '#009FE3', '#FFFFFF', 1936),
  mkItClub('it-vis-pesaro', 'Vis Pesaro 1898', 'VPE', 'it_serie_c_b', 'Pesaro', 'Stadio Tonino Benelli', 4898, 57, '#D81E27', '#FFFFFF', 1898),
  mkItClub('it-arezzo', 'SS Arezzo', 'ARE', 'it_serie_c_b', 'Arezzo', 'Stadio Città di Arezzo', 13128, 58, '#7B1113', '#FFFFFF', 1923),
  mkItClub('it-pianese', 'US Pianese', 'PIA', 'it_serie_c_b', 'Piancastagnaio', 'Stadio Comunale', 1500, 54, '#FFFFFF', '#000000', 1930),
  mkItClub('it-rimini', 'Rimini FC', 'RIM', 'it_serie_c_b', 'Rimini', 'Stadio Romeo Neri', 9768, 57, '#D81E27', '#FFFFFF', 1912),
  mkItClub('it-pineto', 'Pineto Calcio', 'PIN', 'it_serie_c_b', 'Pineto', 'Stadio Pavone-Mariani', 1500, 55, '#0072BC', '#FFFFFF', 1962),
  mkItClub('it-gubbio', 'AS Gubbio 1910', 'GUB', 'it_serie_c_b', 'Gubbio', 'Stadio Pietro Barbetti', 4939, 57, '#D81E27', '#003399', 1910),
  mkItClub('it-perugia', 'AC Perugia Calcio', 'PRG', 'it_serie_c_b', 'Perugia', 'Stadio Renato Curi', 23625, 60, '#D81E27', '#FFFFFF', 1905),
  mkItClub('it-carpi', 'AC Carpi', 'CRP', 'it_serie_c_b', 'Carpi', 'Stadio Sandro Cabassi', 5510, 56, '#D81E27', '#FFFFFF', 1909),
  mkItClub('it-pontedera', 'US Città di Pontedera', 'PON', 'it_serie_c_b', 'Pontedera', 'Stadio Ettore Mannucci', 4014, 55, '#7B1113', '#FFFFFF', 1912),
  mkItClub('it-campobasso', 'Campobasso FC', 'CAM', 'it_serie_c_b', 'Campobasso', 'Stadio Antonio Molinari', 7500, 56, '#D81E27', '#003399', 1919),
  mkItClub('it-ascoli', 'Ascoli Calcio 1898 FC', 'ASC', 'it_serie_c_b', 'Ascoli Piceno', 'Stadio Cino e Lillo Del Duca', 11326, 60, '#000000', '#FFFFFF', 1898),
  mkItClub('it-lucchese', 'Lucchese 1905', 'LUC', 'it_serie_c_b', 'Lucca', 'Stadio Porta Elisa', 12800, 56, '#D81E27', '#000000', 1905),
  mkItClub('it-spal', 'SPAL', 'SPA', 'it_serie_c_b', 'Ferrara', 'Stadio Paolo Mazza', 16134, 59, '#009FE3', '#FFFFFF', 1907),
  mkItClub('it-milan-futuro', 'Milan Futuro', 'MIF', 'it_serie_c_b', 'Solbiate Arno', 'Stadio Felice Chinetti', 4500, 57, '#FB090B', '#000000', 2024),
  mkItClub('it-sestri-levante', 'US Sestri Levante 1919', 'SES', 'it_serie_c_b', 'Sestri Levante', 'Stadio Giuseppe Sivori', 1500, 53, '#D81E27', '#003399', 1919),
  mkItClub('it-legnago', 'FC Legnago Salus', 'LEG', 'it_serie_c_b', 'Legnago', 'Stadio Mario Sandrini', 2152, 53, '#0072BC', '#FFFFFF', 1921),

  // ==================== SERIE C - GIRONE C (20 KLUB) ====================
  mkItClub('it-audace-cerignola', 'Audace Cerignola', 'CER', 'it_serie_c_c', 'Cerignola', 'Stadio Domenico Monterisi', 7453, 60, '#009FE3', '#FFCC00', 1912),
  mkItClub('it-avellino', 'US Avellino 1912', 'AVE', 'it_serie_c_c', 'Avellino', 'Stadio Partenio-Adriano Lombardi', 10215, 62, '#00843D', '#FFFFFF', 1912),
  mkItClub('it-monopoli', 'SS Monopoli 1966', 'MNP', 'it_serie_c_c', 'Monopoli', 'Stadio Vito Simone Veneziani', 6880, 58, '#00843D', '#FFFFFF', 1966),
  mkItClub('it-benevento', 'Benevento Calcio', 'BEN', 'it_serie_c_c', 'Benevento', 'Stadio Ciro Vigorito', 16867, 62, '#FFCC00', '#D81E27', 1929),
  mkItClub('it-crotone', 'FC Crotone', 'CRO', 'it_serie_c_c', 'Crotone', 'Stadio Ezio Scida', 16640, 60, '#D81E27', '#003399', 1910),
  mkItClub('it-catania', 'Catania FC', 'CTN', 'it_serie_c_c', 'Catania', 'Stadio Angelo Massimino', 20204, 61, '#D81E27', '#0072BC', 1946),
  mkItClub('it-potenza', 'Potenza Calcio', 'POT', 'it_serie_c_c', 'Potenza', 'Stadio Alfredo Viviani', 4977, 57, '#D81E27', '#003399', 1919),
  mkItClub('it-picerno', 'AZ Picerno', 'PIC', 'it_serie_c_c', 'Picerno', 'Stadio Donato Curcio', 1500, 57, '#D81E27', '#003399', 1973),
  mkItClub('it-giugliano', 'Giugliano Calcio 1928', 'GIU', 'it_serie_c_c', 'Giugliano in Campania', 'Stadio Alberto De Cristofaro', 6044, 56, '#FFCC00', '#003399', 1928),
  mkItClub('it-juventus-ng', 'Juventus Next Gen', 'JNG', 'it_serie_c_c', 'Biella', 'Stadio Pozzo-La Marmora', 5000, 58, '#000000', '#FFFFFF', 2018),
  mkItClub('it-trapani', 'FC Trapani 1905', 'TRA', 'it_serie_c_c', 'Trapani', 'Stadio Provinciale', 7787, 58, '#7B1113', '#FFFFFF', 1905),
  mkItClub('it-sorrento', 'Sorrento Calcio 1945', 'SOR', 'it_serie_c_c', 'Sorrento', 'Stadio Italia', 3600, 55, '#D81E27', '#000000', 1945),
  mkItClub('it-cavese', 'Cavese 1919', 'CAV', 'it_serie_c_c', 'Cava de’ Tirreni', 'Stadio Simonetta Lamberti', 7000, 55, '#003399', '#FFFFFF', 1919),
  mkItClub('it-altamura', 'Team Altamura', 'ALT', 'it_serie_c_c', 'Altamura', 'Stadio Tonino D’Angelo', 3500, 54, '#D81E27', '#FFFFFF', 2003),
  mkItClub('it-latina', 'Latina Calcio 1932', 'LAT', 'it_serie_c_c', 'Latina', 'Stadio Domenico Francioni', 9398, 56, '#003399', '#000000', 1932),
  mkItClub('it-foggia', 'Calcio Foggia 1920', 'FOG', 'it_serie_c_c', 'Foggia', 'Stadio Pino Zaccheria', 25085, 58, '#D81E27', '#000000', 1920),
  mkItClub('it-casertana', 'Casertana FC', 'CAS', 'it_serie_c_c', 'Caserta', 'Stadio Alberto Pinto', 12000, 56, '#D81E27', '#003399', 1908),
  mkItClub('it-messina', 'ACR Messina', 'MES', 'it_serie_c_c', 'Messina', 'Stadio San Filippo', 38722, 55, '#FFCC00', '#D81E27', 1900),
  mkItClub('it-taranto', 'Taranto FC 1927', 'TAR', 'it_serie_c_c', 'Taranto', 'Stadio Erasmo Iacovone', 27584, 54, '#D81E27', '#003399', 1927),
  mkItClub('it-turris', 'SS Turris Calcio', 'TUR', 'it_serie_c_c', 'Torre del Greco', 'Stadio Amerigo Liguori', 3566, 53, '#D81E27', '#FFFFFF', 1944),
]

export interface Primavera1Config {
  id: string
  parentClubId: string
  name: string
  shortName: string
}

export const PRIMAVERA_1_TEAMS_CONFIG: Primavera1Config[] = [
  { id: 'it-inter-u20', parentClubId: 'it-inter', name: 'Inter Primavera', shortName: 'INT' },
  { id: 'it-roma-u20', parentClubId: 'it-roma', name: 'Roma Primavera', shortName: 'ROM' },
  { id: 'it-fiorentina-u20', parentClubId: 'it-fiorentina', name: 'Fiorentina Primavera', shortName: 'FIO' },
  { id: 'it-sassuolo-u20', parentClubId: 'it-sassuolo', name: 'Sassuolo Primavera', shortName: 'SAS' },
  { id: 'it-juventus-u20', parentClubId: 'it-juventus', name: 'Juventus Primavera', shortName: 'JUV' },
  { id: 'it-milan-u20', parentClubId: 'it-milan', name: 'Milan Primavera', shortName: 'MIL' },
  { id: 'it-atalanta-u20', parentClubId: 'it-atalanta', name: 'Atalanta Primavera', shortName: 'ATA' },
  { id: 'it-lazio-u20', parentClubId: 'it-lazio', name: 'Lazio Primavera', shortName: 'LAZ' },
  { id: 'it-torino-u20', parentClubId: 'it-torino', name: 'Torino Primavera', shortName: 'TOR' },
  { id: 'it-bologna-u20', parentClubId: 'it-bologna', name: 'Bologna Primavera', shortName: 'BOL' },
  { id: 'it-genoa-u20', parentClubId: 'it-genoa', name: 'Genoa Primavera', shortName: 'GEN' },
  { id: 'it-cagliari-u20', parentClubId: 'it-cagliari', name: 'Cagliari Primavera', shortName: 'CAG' },
  { id: 'it-empoli-u20', parentClubId: 'it-empoli', name: 'Empoli Primavera', shortName: 'EMP' },
  { id: 'it-lecce-u20', parentClubId: 'it-lecce', name: 'Lecce Primavera', shortName: 'LEC' },
  { id: 'it-monza-u20', parentClubId: 'it-monza', name: 'Monza Primavera', shortName: 'MON' },
  { id: 'it-udinese-u20', parentClubId: 'it-udinese', name: 'Udinese Primavera', shortName: 'UDI' },
  { id: 'it-verona-u20', parentClubId: 'it-verona', name: 'Hellas Verona Primavera', shortName: 'VER' },
  { id: 'it-sampdoria-u20', parentClubId: 'it-sampdoria', name: 'Sampdoria Primavera', shortName: 'SAM' },
  { id: 'it-cremonese-u20', parentClubId: 'it-cremonese', name: 'Cremonese Primavera', shortName: 'CRE' },
  { id: 'it-cesena-u20', parentClubId: 'it-cesena', name: 'Cesena Primavera', shortName: 'CES' },
]

export const PRIMAVERA_1_PARENT_IDS = new Set(PRIMAVERA_1_TEAMS_CONFIG.map((c) => c.parentClubId))

export function buildPrimavera1Club(cfg: Primavera1Config, parent?: Club): Club {
  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    logoUrl: parent?.logoUrl ?? `/logos/it/${cfg.parentClubId}.png`,
    managerName: `Allenatore ${cfg.name}`,
    city: parent?.city ?? 'Italia',
    stadium: parent?.stadium ?? 'Centro Sportivo',
    capacity: 2500,
    league: 'it_primavera_1',
    clubStatus: 'Profesional',
    reputation: Math.max(45, (parent?.reputation ?? 72) - 22),
    primaryColor: parent?.primaryColor ?? '#0056A3',
    secondaryColor: parent?.secondaryColor ?? '#FFFFFF',
    budgetIdr: 0,
    wageBudgetWeeklyIdr: 0,
    wageCapWeeklyIdr: 0,
    valuationIdr: 0,
    fanLoyalty: parent?.fanLoyalty ?? 70,
    boardConfidence: 75,
    formation: parent?.formation ?? '3-5-2',
    mentality: parent?.mentality ?? 'Balanced',
    tacticalStyle: parent?.tacticalStyle ?? 'Penguasaan Bola',
    tacticalTempo: parent?.tacticalTempo ?? 'Normal',
    defensiveLine: parent?.defensiveLine ?? 'Sedang',
    staffLevel: parent?.staffLevel ?? 3,
    trainingFacilities: parent?.trainingFacilities ?? 3,
    youthAcademy: parent?.youthAcademy ?? 4,
    parentClubId: cfg.parentClubId,
    trophies: [],
    clubHistory: [],
  }
}
