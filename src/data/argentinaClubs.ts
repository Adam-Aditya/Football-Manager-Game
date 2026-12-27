import type { ArgentinaPromediosRecord, Club, LeagueTier } from '../types/game'

function mkArClub(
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
  foundedYear = 1905
): Club {
  const isLPF = league === 'ar_liga_profesional'

  const budgetIdr = isLPF
    ? 48_000_000_000 + Math.max(0, reputation - 68) * 14_500_000_000
    : 11_000_000_000 + Math.max(0, reputation - 56) * 1_900_000_000

  const wageBudgetWeeklyIdr = isLPF
    ? 1_350_000_000 + Math.max(0, reputation - 68) * 320_000_000
    : 320_000_000 + Math.max(0, reputation - 56) * 48_000_000

  const valuationIdr = isLPF ? budgetIdr * 6.2 : budgetIdr * 4.0
  const staffLevel = isLPF ? (reputation >= 80 ? 5 : reputation >= 73 ? 4 : 3) : 2
  const trainingFacilities = isLPF ? (reputation >= 80 ? 5 : reputation >= 73 ? 4 : 3) : 2
  const youthAcademy = isLPF ? (reputation >= 78 ? 5 : reputation >= 72 ? 4 : 3) : 2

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
    fanLoyalty: isLPF ? 84 : 72,
    boardConfidence: isLPF ? 78 : 72,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    foundedYear,
    trophies: [],
    staffLevel,
    trainingFacilities,
    youthAcademy,
  }
}

export const ARGENTINA_LPF_ZONA_A_IDS: string[] = [
  'ar-argentinos-juniors',
  'ar-boca-juniors',
  'ar-racing-club',
  'ar-huracan',
  'ar-gimnasia-lp',
  'ar-independiente-rivadavia',
  'ar-lanus',
  'ar-talleres',
  'ar-tigre',
  'ar-union-santa-fe',
  'ar-central-cordoba',
  'ar-deportivo-riestra',
  'ar-barracas-central',
  'ar-gimnasia-mendoza',
  'ar-newells-old-boys',
]

export const ARGENTINA_LPF_ZONA_B_IDS: string[] = [
  'ar-river-plate',
  'ar-independiente',
  'ar-san-lorenzo',
  'ar-rosario-central',
  'ar-estudiantes-lp',
  'ar-banfield',
  'ar-belgrano',
  'ar-platense',
  'ar-velez-sarsfield',
  'ar-instituto',
  'ar-atletico-tucuman',
  'ar-defensa-y-justicia',
  'ar-sarmiento',
  'ar-aldosivi',
  'ar-estudiantes-rc',
]

export const ARGENTINA_PN_ZONA_A_IDS: string[] = [
  'ar-godoy-cruz',
  'ar-ferro-carril-oeste',
  'ar-deportivo-moron',
  'ar-deportivo-madryn',
  'ar-colon',
  'ar-almirante-brown',
  'ar-ciudad-bolivar',
  'ar-estudiantes-ba',
  'ar-chaco-for-ever',
  'ar-los-andes',
  'ar-all-boys',
  'ar-san-telmo',
  'ar-mitre-sde',
  'ar-racing-cordoba',
  'ar-defensores-belgrano',
  'ar-central-norte',
  'ar-acassuso',
  'ar-san-miguel',
]

export const ARGENTINA_PN_ZONA_B_IDS: string[] = [
  'ar-tristan-suarez',
  'ar-atlanta',
  'ar-temperley',
  'ar-gimnasia-jujuy',
  'ar-ferrocarril-midland',
  'ar-deportivo-maipu',
  'ar-colegiales',
  'ar-gimnasia-tiro',
  'ar-san-martin-sj',
  'ar-san-martin-tucuman',
  'ar-atletico-rafaela',
  'ar-agropecuario',
  'ar-quilmes',
  'ar-chacarita-juniors',
  'ar-almagro',
  'ar-patronato',
  'ar-nueva-chicago',
  'ar-guemes',
]

export const ARGENTINA_ZONE_MAP: Record<string, 'A' | 'B'> = {
  ...Object.fromEntries(ARGENTINA_LPF_ZONA_A_IDS.map((id) => [id, 'A' as const])),
  ...Object.fromEntries(ARGENTINA_LPF_ZONA_B_IDS.map((id) => [id, 'B' as const])),
  ...Object.fromEntries(ARGENTINA_PN_ZONA_A_IDS.map((id) => [id, 'A' as const])),
  ...Object.fromEntries(ARGENTINA_PN_ZONA_B_IDS.map((id) => [id, 'B' as const])),
}

export interface ArgentinaProyeccionTeamConfig {
  id: string
  parentClubId: string
  name: string
  shortName: string
  zone: 'A' | 'B'
}

const RAW_ARGENTINA_CLUBS: Club[] = [
  // ==================== TIER 1: LIGA PROFESIONAL DE FÚTBOL (30 KLUB) ====================
  // Zona A (15)
  mkArClub('ar-boca-juniors', 'CA Boca Juniors', 'Boca', 'ar_liga_profesional', 'Buenos Aires', 'La Bombonera', 54000, 84, '#003876', '#F3B200', 1905),
  mkArClub('ar-racing-club', 'Racing Club', 'Racing', 'ar_liga_profesional', 'Avellaneda', 'El Cilindro', 51389, 82, '#6CABDD', '#FFFFFF', 1903),
  mkArClub('ar-argentinos-juniors', 'AA Argentinos Juniors', 'Argentinos', 'ar_liga_profesional', 'Buenos Aires', 'Diego Armando Maradona', 26000, 77, '#E30613', '#FFFFFF', 1904),
  mkArClub('ar-huracan', 'CA Huracán', 'Huracán', 'ar_liga_profesional', 'Buenos Aires', 'Tomás A. Ducó', 48314, 76, '#FFFFFF', '#E30613', 1908),
  mkArClub('ar-talleres', 'CA Talleres (C)', 'Talleres', 'ar_liga_profesional', 'Córdoba', 'Mario Alberto Kempes', 57000, 78, '#002855', '#FFFFFF', 1913),
  mkArClub('ar-lanus', 'CA Lanús', 'Lanús', 'ar_liga_profesional', 'Lanús', 'La Fortaleza', 47027, 77, '#7A1C24', '#FFFFFF', 1915),
  mkArClub('ar-tigre', 'CA Tigre', 'Tigre', 'ar_liga_profesional', 'Victoria', 'José Dellagiovanna', 26282, 74, '#0055A4', '#E30613', 1902),
  mkArClub('ar-gimnasia-lp', 'Gimnasia y Esgrima (LP)', 'Gimnasia LP', 'ar_liga_profesional', 'La Plata', 'Juan Carmelo Zerillo', 24544, 73, '#002855', '#FFFFFF', 1887),
  mkArClub('ar-union-santa-fe', 'CA Unión (Santa Fe)', 'Unión', 'ar_liga_profesional', 'Santa Fe', '15 de Abril', 30000, 73, '#E30613', '#FFFFFF', 1907),
  mkArClub('ar-newells-old-boys', "CA Newell's Old Boys", "Newell's", 'ar_liga_profesional', 'Rosario', 'Marcelo Bielsa', 42000, 75, '#E30613', '#111111', 1903),
  mkArClub('ar-independiente-rivadavia', 'Independiente Rivadavia', 'Ind. Rivadavia', 'ar_liga_profesional', 'Mendoza', 'Bautista Gargantini', 24000, 72, '#003A70', '#FFFFFF', 1913),
  mkArClub('ar-central-cordoba', 'Central Córdoba (SdE)', 'Central Córdoba', 'ar_liga_profesional', 'Santiago del Estero', 'Único Madre de Ciudades', 30000, 72, '#111111', '#FFFFFF', 1919),
  mkArClub('ar-barracas-central', 'CA Barracas Central', 'Barracas', 'ar_liga_profesional', 'Buenos Aires', 'Claudio Tapia', 4400, 71, '#E30613', '#FFFFFF', 1904),
  mkArClub('ar-deportivo-riestra', 'Deportivo Riestra', 'Riestra', 'ar_liga_profesional', 'Buenos Aires', 'Guillermo Laza', 3000, 70, '#111111', '#FFFFFF', 1931),
  mkArClub('ar-gimnasia-mendoza', 'Gimnasia y Esgrima (M)', 'Gimnasia Mza', 'ar_liga_profesional', 'Mendoza', 'Víctor Legrotaglie', 14000, 69, '#111111', '#FFFFFF', 1908),

  // Zona B (15)
  mkArClub('ar-river-plate', 'CA River Plate', 'River', 'ar_liga_profesional', 'Buenos Aires', 'Mâs Monumental', 84567, 85, '#E30613', '#FFFFFF', 1901),
  mkArClub('ar-estudiantes-lp', 'Estudiantes de La Plata', 'Estudiantes', 'ar_liga_profesional', 'La Plata', 'UNO Jorge Luis Hirschi', 32530, 80, '#E30613', '#FFFFFF', 1905),
  mkArClub('ar-velez-sarsfield', 'CA Vélez Sarsfield', 'Vélez', 'ar_liga_profesional', 'Buenos Aires', 'José Amalfitani', 49540, 80, '#003A70', '#FFFFFF', 1910),
  mkArClub('ar-rosario-central', 'CA Rosario Central', 'Rosario Central', 'ar_liga_profesional', 'Rosario', 'Gigante de Arroyito', 46955, 79, '#002855', '#FFD100', 1889),
  mkArClub('ar-independiente', 'CA Independiente', 'Independiente', 'ar_liga_profesional', 'Avellaneda', 'Libertadores de América', 42069, 78, '#E30613', '#FFFFFF', 1905),
  mkArClub('ar-san-lorenzo', 'CA San Lorenzo de Almagro', 'San Lorenzo', 'ar_liga_profesional', 'Buenos Aires', 'Pedro Bidegain', 47964, 77, '#002855', '#E30613', 1908),
  mkArClub('ar-belgrano', 'CA Belgrano', 'Belgrano', 'ar_liga_profesional', 'Córdoba', 'Julio César Villagra', 34830, 75, '#5BC2E7', '#FFFFFF', 1905),
  mkArClub('ar-defensa-y-justicia', 'Defensa y Justicia', 'Defensa', 'ar_liga_profesional', 'Florencio Varela', 'Norberto Tomaghello', 20000, 75, '#00843D', '#FFD100', 1935),
  mkArClub('ar-platense', 'CA Platense', 'Platense', 'ar_liga_profesional', 'Vicente López', 'Ciudad de Vicente López', 34530, 74, '#6B4226', '#FFFFFF', 1905),
  mkArClub('ar-atletico-tucuman', 'CA Atlético Tucumán', 'Atl. Tucumán', 'ar_liga_profesional', 'San Miguel de Tucumán', 'Monumental José Fierro', 35200, 74, '#5BC2E7', '#FFFFFF', 1902),
  mkArClub('ar-instituto', 'Instituto ACC', 'Instituto', 'ar_liga_profesional', 'Córdoba', 'Juan Domingo Perón', 26000, 73, '#E30613', '#FFFFFF', 1918),
  mkArClub('ar-banfield', 'CA Banfield', 'Banfield', 'ar_liga_profesional', 'Banfield', 'Florencio Sola', 34901, 72, '#00843D', '#FFFFFF', 1896),
  mkArClub('ar-sarmiento', 'CA Sarmiento (J)', 'Sarmiento', 'ar_liga_profesional', 'Junín', 'Eva Perón', 22000, 70, '#00843D', '#FFFFFF', 1911),
  mkArClub('ar-aldosivi', 'CA Aldosivi', 'Aldosivi', 'ar_liga_profesional', 'Mar del Plata', 'José María Minella', 35354, 70, '#00843D', '#FFD100', 1913),
  mkArClub('ar-estudiantes-rc', 'AA Estudiantes (RC)', 'Estudiantes RC', 'ar_liga_profesional', 'Río Cuarto', 'Antonio Candini', 12000, 68, '#5BC2E7', '#FFFFFF', 1912),

  // ==================== TIER 2: PRIMERA NACIONAL (36 KLUB) ====================
  // Zona A (18)
  mkArClub('ar-godoy-cruz', 'CD Godoy Cruz', 'Godoy Cruz', 'ar_primera_nacional', 'Godoy Cruz', 'Feliciano Gambarte', 18000, 69, '#0055A4', '#FFFFFF', 1921),
  mkArClub('ar-colon', 'CA Colón', 'Colón', 'ar_primera_nacional', 'Santa Fe', 'Brigadier Estanislao López', 40000, 68, '#E30613', '#111111', 1905),
  mkArClub('ar-ferro-carril-oeste', 'Ferro Carril Oeste', 'Ferro', 'ar_primera_nacional', 'Buenos Aires', 'Arquitecto Etcheverri', 24442, 66, '#00843D', '#FFFFFF', 1904),
  mkArClub('ar-deportivo-moron', 'CD Morón', 'Dep. Morón', 'ar_primera_nacional', 'Morón', 'Nuevo Francisco Urbano', 32000, 65, '#FFFFFF', '#E30613', 1947),
  mkArClub('ar-deportivo-madryn', 'Deportivo Madryn', 'Dep. Madryn', 'ar_primera_nacional', 'Puerto Madryn', 'Abel Sastre', 8000, 65, '#FFD100', '#111111', 1924),
  mkArClub('ar-estudiantes-ba', 'CA Estudiantes (BA)', 'Estudiantes BA', 'ar_primera_nacional', 'Caseros', 'Ciudad de Caseros', 16740, 65, '#111111', '#FFFFFF', 1898),
  mkArClub('ar-defensores-belgrano', 'Defensores de Belgrano', 'Def. de Belgrano', 'ar_primera_nacional', 'Buenos Aires', 'Juan Pasquale', 10000, 64, '#E30613', '#111111', 1906),
  mkArClub('ar-all-boys', 'CA All Boys', 'All Boys', 'ar_primera_nacional', 'Buenos Aires', 'Islas Malvinas', 21500, 64, '#FFFFFF', '#111111', 1913),
  mkArClub('ar-almirante-brown', 'Club Almirante Brown', 'Alm. Brown', 'ar_primera_nacional', 'Isidro Casanova', 'Fragata Sarmiento', 25000, 64, '#FFD100', '#111111', 1922),
  mkArClub('ar-chaco-for-ever', 'CA Chaco For Ever', 'Chaco For Ever', 'ar_primera_nacional', 'Resistencia', 'Juan Alberto García', 25000, 63, '#111111', '#FFFFFF', 1913),
  mkArClub('ar-racing-cordoba', 'Racing de Córdoba', 'Racing (C)', 'ar_primera_nacional', 'Córdoba', 'Miguel Sancho', 22000, 63, '#5BC2E7', '#FFFFFF', 1924),
  mkArClub('ar-san-telmo', 'CA San Telmo', 'San Telmo', 'ar_primera_nacional', 'Dock Sud', 'Dr. Osvaldo Baletto', 10500, 63, '#0055A4', '#5BC2E7', 1904),
  mkArClub('ar-mitre-sde', 'CA Mitre (SdE)', 'Mitre (SdE)', 'ar_primera_nacional', 'Santiago del Estero', 'Doctores Castiglione', 16500, 62, '#FFD100', '#111111', 1907),
  mkArClub('ar-los-andes', 'CA Los Andes', 'Los Andes', 'ar_primera_nacional', 'Lomas de Zamora', 'Eduardo Gallardón', 36942, 62, '#E30613', '#FFFFFF', 1917),
  mkArClub('ar-san-miguel', 'CA San Miguel', 'San Miguel', 'ar_primera_nacional', 'Los Polvorines', 'Malvinas Argentinas', 9000, 62, '#00843D', '#FFFFFF', 1922),
  mkArClub('ar-central-norte', 'CA Central Norte', 'Central Norte', 'ar_primera_nacional', 'Salta', 'Padre Ernesto Martearena', 21000, 61, '#111111', '#FFFFFF', 1921),
  mkArClub('ar-ciudad-bolivar', 'Club Ciudad de Bolívar', 'Ciudad Bolívar', 'ar_primera_nacional', 'San Carlos de Bolívar', 'Municipal Eva Perón', 4000, 59, '#0055A4', '#FFFFFF', 2002),
  mkArClub('ar-acassuso', 'CA Acassuso', 'Acassuso', 'ar_primera_nacional', 'Boulogne', 'La Quema', 1500, 59, '#5BC2E7', '#FFFFFF', 1922),

  // Zona B (18)
  mkArClub('ar-san-martin-sj', 'CA San Martín (SJ)', 'San Martín SJ', 'ar_primera_nacional', 'San Juan', 'Ingeniero Hilario Sánchez', 26500, 68, '#00843D', '#111111', 1907),
  mkArClub('ar-san-martin-tucuman', 'CA San Martín (T)', 'San Martín T', 'ar_primera_nacional', 'San Miguel de Tucumán', 'La Ciudadela', 30500, 68, '#E30613', '#FFFFFF', 1909),
  mkArClub('ar-atlanta', 'CA Atlanta', 'Atlanta', 'ar_primera_nacional', 'Buenos Aires', 'Don León Kolbowski', 14000, 66, '#FFD100', '#003A70', 1904),
  mkArClub('ar-gimnasia-jujuy', 'Gimnasia y Esgrima (J)', 'Gimnasia J', 'ar_primera_nacional', 'San Salvador de Jujuy', '23 de Agosto', 24000, 66, '#5BC2E7', '#FFFFFF', 1931),
  mkArClub('ar-temperley', 'CA Temperley', 'Temperley', 'ar_primera_nacional', 'Temperley', 'Alfredo Beranger', 25000, 65, '#5BC2E7', '#FFFFFF', 1912),
  mkArClub('ar-quilmes', 'Quilmes AC', 'Quilmes', 'ar_primera_nacional', 'Quilmes', 'Centenario', 30200, 66, '#FFFFFF', '#003A70', 1887),
  mkArClub('ar-chacarita-juniors', 'CA Chacarita Juniors', 'Chacarita', 'ar_primera_nacional', 'Villa Maipú', 'Chacarita Juniors', 20844, 65, '#E30613', '#111111', 1906),
  mkArClub('ar-patronato', 'CA Patronato', 'Patronato', 'ar_primera_nacional', 'Paraná', 'Presbítero Bartolomé Grella', 22000, 65, '#E30613', '#111111', 1914),
  mkArClub('ar-atletico-rafaela', 'Atlético de Rafaela', 'Atl. Rafaela', 'ar_primera_nacional', 'Rafaela', 'Nuevo Monumental', 20660, 64, '#5BC2E7', '#FFFFFF', 1907),
  mkArClub('ar-nueva-chicago', 'CA Nueva Chicago', 'Nueva Chicago', 'ar_primera_nacional', 'Buenos Aires', 'República de Mataderos', 28500, 64, '#00843D', '#111111', 1911),
  mkArClub('ar-deportivo-maipu', 'CD Maipú', 'Dep. Maipú', 'ar_primera_nacional', 'Maipú', 'Omar Higinio Sperdutti', 8000, 64, '#E30613', '#111111', 1927),
  mkArClub('ar-tristan-suarez', 'CSyD Tristán Suárez', 'Tristán Suárez', 'ar_primera_nacional', 'Tristán Suárez', '20 de Octubre', 15000, 63, '#5BC2E7', '#FFFFFF', 1929),
  mkArClub('ar-agropecuario', 'Club Agropecuario', 'Agropecuario', 'ar_primera_nacional', 'Carlos Casares', 'Ofelia Rosenzuaig', 8000, 63, '#00843D', '#E30613', 2011),
  mkArClub('ar-gimnasia-tiro', 'Gimnasia y Tiro (S)', 'Gimnasia y Tiro', 'ar_primera_nacional', 'Salta', 'Gigante del Norte', 24300, 63, '#5BC2E7', '#FFFFFF', 1902),
  mkArClub('ar-almagro', 'Club Almagro', 'Almagro', 'ar_primera_nacional', 'José Ingenieros', 'Tres de Febrero', 19000, 62, '#0055A4', '#111111', 1911),
  mkArClub('ar-guemes', 'CA Güemes (SdE)', 'Güemes', 'ar_primera_nacional', 'Santiago del Estero', 'Arturo Miranda', 12000, 61, '#0055A4', '#E30613', 1932),
  mkArClub('ar-colegiales', 'CA Colegiales', 'Colegiales', 'ar_primera_nacional', 'Munro', 'Libertarios Unidos', 6500, 60, '#003A70', '#FFD100', 1908),
  mkArClub('ar-ferrocarril-midland', 'CA Ferrocarril Midland', 'Midland', 'ar_primera_nacional', 'Libertad', 'Ciudad de Libertad', 6000, 59, '#FFFFFF', '#0055A4', 1914),
]

export const ARGENTINA_PROYECCION_TEAMS_CONFIG: ArgentinaProyeccionTeamConfig[] = RAW_ARGENTINA_CLUBS
  .filter((c) => c.league === 'ar_liga_profesional')
  .map((c) => ({
    id: `${c.id}-proyeccion`,
    parentClubId: c.id,
    name: `${c.name} Proyección`,
    shortName: `${c.shortName} Res.`,
    zone: ARGENTINA_ZONE_MAP[c.id] ?? 'A',
  }))

export const ARGENTINA_PROYECCION_PARENT_IDS = new Set(
  ARGENTINA_PROYECCION_TEAMS_CONFIG.map((c) => c.parentClubId)
)

export function buildArgentinaProyeccionClub(
  cfg: ArgentinaProyeccionTeamConfig,
  parentClub?: Club
): Club {
  const baseRep = parentClub ? Math.max(52, parentClub.reputation - 18) : 56
  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    logoUrl: parentClub?.logoUrl ?? `/logos/${cfg.parentClubId}.png`,
    league: 'ar_proyeccion',
    city: parentClub?.city ?? 'Buenos Aires',
    clubStatus: 'Profesional',
    stadium: parentClub ? `Predio ${parentClub.shortName}` : 'Predio Deportivo',
    capacity: 2500,
    reputation: baseRep,
    primaryColor: parentClub?.primaryColor ?? '#0055A4',
    secondaryColor: parentClub?.secondaryColor ?? '#FFFFFF',
    managerName: `DT ${cfg.shortName}`,
    budgetIdr: 2_500_000_000,
    wageBudgetWeeklyIdr: 95_000_000,
    wageCapWeeklyIdr: 95_000_000,
    valuationIdr: 8_000_000_000,
    fanLoyalty: 60,
    boardConfidence: 70,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    foundedYear: parentClub?.foundedYear ?? 1920,
    trophies: [],
    staffLevel: 3,
    trainingFacilities: parentClub?.trainingFacilities ?? 3,
    youthAcademy: parentClub?.youthAcademy ?? 4,
    isReserveTeam: true,
    parentClubId: cfg.parentClubId,
  }
}

export const ARGENTINA_CLUBS: Club[] = RAW_ARGENTINA_CLUBS.map((club) => {
  const resCfg = ARGENTINA_PROYECCION_TEAMS_CONFIG.find((t) => t.parentClubId === club.id)
  if (!resCfg) return club
  return {
    ...club,
    hasU20Team: true,
    u20TeamId: resCfg.id,
  }
})

export function createInitialArgentinaPromedios(
  clubs: Club[]
): Record<string, ArgentinaPromediosRecord> {
  const out: Record<string, ArgentinaPromediosRecord> = {}
  const lpfClubs = clubs.filter((c) => c.league === 'ar_liga_profesional')
  for (const club of lpfClubs) {
    // Newly promoted clubs start with 0 prior points/played so their promedio reflects current season
    if (club.id === 'ar-gimnasia-mendoza' || club.id === 'ar-estudiantes-rc') {
      out[club.id] = { points: 0, played: 0 }
      continue
    }
    const priorPlayed = 60
    const avgPtsPerGame = Math.min(2.05, Math.max(0.95, 1.0 + (club.reputation - 68) * 0.058))
    out[club.id] = {
      points: Math.round(priorPlayed * avgPtsPerGame),
      played: priorPlayed,
    }
  }
  return out
}
