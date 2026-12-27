import type { Club, LeagueTier } from '../types/game'

function mkBrClub(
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
  foundedYear = 1910
): Club {
  const isA = league === 'br_serie_a'
  const isB = league === 'br_serie_b'

  // Scaled above Asian/J1 leagues and below top European leagues (Premier League / LaLiga)
  const budgetIdr = isA
    ? 140_000_000_000 + Math.max(0, reputation - 70) * 14_000_000_000
    : isB
      ? 28_000_000_000 + Math.max(0, reputation - 60) * 2_800_000_000
      : 7_500_000_000 + Math.max(0, reputation - 50) * 850_000_000

  const wageBudgetWeeklyIdr = isA
    ? 4_200_000_000 + Math.max(0, reputation - 70) * 380_000_000
    : isB
      ? 950_000_000 + Math.max(0, reputation - 60) * 90_000_000
      : 280_000_000 + Math.max(0, reputation - 50) * 25_000_000

  const valuationIdr = isA ? budgetIdr * 6.5 : isB ? budgetIdr * 4.5 : budgetIdr * 3.2
  const staffLevel = isA ? (reputation >= 80 ? 5 : 4) : isB ? 3 : 2
  const trainingFacilities = isA ? (reputation >= 80 ? 4.5 : 3.5) : isB ? 3 : 2
  const youthAcademy = isA ? (reputation >= 78 ? 4.5 : 3.5) : isB ? 3 : 2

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
    fanLoyalty: isA ? 85 : isB ? 74 : 65,
    boardConfidence: 74,
    formation: '4-2-3-1',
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
  }
}

export interface CbfU20TeamConfig {
  id: string
  parentClubId: string
  name: string
  shortName: string
  city: string
  primaryColor: string
  secondaryColor: string
}

export const CBF_U20_TEAMS_CONFIG: CbfU20TeamConfig[] = [
  { id: 'br-flamengo-u20', parentClubId: 'br-flamengo', name: 'CR Flamengo U20', shortName: 'Flamengo U20', city: 'Rio de Janeiro', primaryColor: '#C52613', secondaryColor: '#111111' },
  { id: 'br-palmeiras-u20', parentClubId: 'br-palmeiras', name: 'SE Palmeiras U20', shortName: 'Palmeiras U20', city: 'São Paulo', primaryColor: '#006437', secondaryColor: '#FFFFFF' },
  { id: 'br-botafogo-u20', parentClubId: 'br-botafogo', name: 'Botafogo FR U20', shortName: 'Botafogo U20', city: 'Rio de Janeiro', primaryColor: '#111111', secondaryColor: '#FFFFFF' },
  { id: 'br-atletico-mg-u20', parentClubId: 'br-atletico-mg', name: 'Atlético Mineiro U20', shortName: 'Atlético-MG U20', city: 'Belo Horizonte', primaryColor: '#111111', secondaryColor: '#FFFFFF' },
  { id: 'br-sao-paulo-u20', parentClubId: 'br-sao-paulo', name: 'São Paulo FC U20', shortName: 'São Paulo U20', city: 'São Paulo', primaryColor: '#FF0000', secondaryColor: '#111111' },
  { id: 'br-internacional-u20', parentClubId: 'br-internacional', name: 'SC Internacional U20', shortName: 'Internacional U20', city: 'Porto Alegre', primaryColor: '#E30613', secondaryColor: '#FFFFFF' },
  { id: 'br-gremio-u20', parentClubId: 'br-gremio', name: 'Grêmio FBPA U20', shortName: 'Grêmio U20', city: 'Porto Alegre', primaryColor: '#0D80BF', secondaryColor: '#111111' },
  { id: 'br-corinthians-u20', parentClubId: 'br-corinthians', name: 'SC Corinthians U20', shortName: 'Corinthians U20', city: 'São Paulo', primaryColor: '#FFFFFF', secondaryColor: '#111111' },
  { id: 'br-fluminense-u20', parentClubId: 'br-fluminense', name: 'Fluminense FC U20', shortName: 'Fluminense U20', city: 'Rio de Janeiro', primaryColor: '#8A1538', secondaryColor: '#006A4E' },
  { id: 'br-cruzeiro-u20', parentClubId: 'br-cruzeiro', name: 'Cruzeiro EC U20', shortName: 'Cruzeiro U20', city: 'Belo Horizonte', primaryColor: '#003A70', secondaryColor: '#FFFFFF' },
  { id: 'br-bahia-u20', parentClubId: 'br-bahia', name: 'EC Bahia U20', shortName: 'Bahia U20', city: 'Salvador', primaryColor: '#0055A4', secondaryColor: '#E30613' },
  { id: 'br-fortaleza-u20', parentClubId: 'br-fortaleza', name: 'Fortaleza EC U20', shortName: 'Fortaleza U20', city: 'Fortaleza', primaryColor: '#004A99', secondaryColor: '#E30613' },
  { id: 'br-athletico-pr-u20', parentClubId: 'br-athletico-pr', name: 'Athletico-PR U20', shortName: 'Athletico-PR U20', city: 'Curitiba', primaryColor: '#C8102E', secondaryColor: '#111111' },
  { id: 'br-vasco-u20', parentClubId: 'br-vasco', name: 'CR Vasco da Gama U20', shortName: 'Vasco U20', city: 'Rio de Janeiro', primaryColor: '#111111', secondaryColor: '#FFFFFF' },
  { id: 'br-rb-bragantino-u20', parentClubId: 'br-rb-bragantino', name: 'RB Bragantino U20', shortName: 'Bragantino U20', city: 'Bragança Paulista', primaryColor: '#FFFFFF', secondaryColor: '#D31C2B' },
  { id: 'br-santos-u20', parentClubId: 'br-santos', name: 'Santos FC U20', shortName: 'Santos U20', city: 'Santos', primaryColor: '#FFFFFF', secondaryColor: '#111111' },
  { id: 'br-america-mg-u20', parentClubId: 'br-america-mg', name: 'América-MG U20', shortName: 'América-MG U20', city: 'Belo Horizonte', primaryColor: '#008037', secondaryColor: '#111111' },
  { id: 'br-goias-u20', parentClubId: 'br-goias', name: 'Goiás EC U20', shortName: 'Goiás U20', city: 'Goiânia', primaryColor: '#007A33', secondaryColor: '#FFFFFF' },
  { id: 'br-cuiaba-u20', parentClubId: 'br-cuiaba', name: 'Cuiabá EC U20', shortName: 'Cuiabá U20', city: 'Cuiabá', primaryColor: '#FFD100', secondaryColor: '#007A33' },
  { id: 'br-sport-recife-u20', parentClubId: 'br-sport-recife', name: 'Sport Recife U20', shortName: 'Sport U20', city: 'Recife', primaryColor: '#C8102E', secondaryColor: '#111111' },
]

export const CBF_U20_PARENT_IDS = new Set(CBF_U20_TEAMS_CONFIG.map((c) => c.parentClubId))

export function buildCbfU20Club(cfg: CbfU20TeamConfig, parent?: Club): Club {
  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    logoUrl: parent?.logoUrl ?? `/logos/${cfg.parentClubId}.png`,
    league: 'br_cbf_u20',
    city: cfg.city,
    clubStatus: 'Semi-Pro',
    stadium: parent?.stadium ?? 'Centro de Treinamento',
    capacity: 3000,
    reputation: Math.max(40, Math.min(54, Math.round((parent?.reputation ?? 72) * 0.62))),
    primaryColor: cfg.primaryColor,
    secondaryColor: cfg.secondaryColor,
    managerName: `Pelatih ${cfg.shortName}`,
    budgetIdr: 500_000_000,
    wageBudgetWeeklyIdr: 60_000_000,
    wageCapWeeklyIdr: 60_000_000,
    valuationIdr: 2_500_000_000,
    fanLoyalty: 60,
    boardConfidence: 70,
    formation: parent?.formation ?? '4-2-3-1',
    mentality: 'Balanced',
    tacticalStyle: 'Penguasaan Bola',
    tacticalTempo: 'Normal',
    defensiveLine: 'Sedang',
    foundedYear: parent?.foundedYear ?? 1920,
    staffLevel: 2,
    trainingFacilities: parent?.trainingFacilities ?? 3,
    youthAcademy: parent?.youthAcademy ?? 3,
    parentClubId: cfg.parentClubId,
    trophies: [],
    clubHistory: [],
  }
}

const RAW_BRAZILIAN_CLUBS: Club[] = [
  // ==================== TIER 1: SÉRIE A (20 KLUB) ====================
  mkBrClub('br-flamengo', 'CR Flamengo', 'Flamengo', 'br_serie_a', 'Rio de Janeiro', 'Maracanã', 78838, 84, '#C52613', '#111111', 1895),
  mkBrClub('br-palmeiras', 'SE Palmeiras', 'Palmeiras', 'br_serie_a', 'São Paulo', 'Allianz Parque', 43713, 83, '#006437', '#FFFFFF', 1914),
  mkBrClub('br-botafogo', 'Botafogo FR', 'Botafogo', 'br_serie_a', 'Rio de Janeiro', 'Nilton Santos', 44661, 80, '#111111', '#FFFFFF', 1904),
  mkBrClub('br-atletico-mg', 'Clube Atlético Mineiro', 'Atlético-MG', 'br_serie_a', 'Belo Horizonte', 'Arena MRV', 44892, 80, '#111111', '#FFFFFF', 1908),
  mkBrClub('br-sao-paulo', 'São Paulo FC', 'São Paulo', 'br_serie_a', 'São Paulo', 'Morumbis', 66795, 79, '#FF0000', '#111111', 1930),
  mkBrClub('br-internacional', 'SC Internacional', 'Internacional', 'br_serie_a', 'Porto Alegre', 'Beira-Rio', 50128, 79, '#E30613', '#FFFFFF', 1909),
  mkBrClub('br-gremio', 'Grêmio FBPA', 'Grêmio', 'br_serie_a', 'Porto Alegre', 'Arena do Grêmio', 55662, 78, '#0D80BF', '#111111', 1903),
  mkBrClub('br-corinthians', 'SC Corinthians Paulista', 'Corinthians', 'br_serie_a', 'São Paulo', 'Neo Química Arena', 49205, 78, '#FFFFFF', '#111111', 1910),
  mkBrClub('br-fluminense', 'Fluminense FC', 'Fluminense', 'br_serie_a', 'Rio de Janeiro', 'Maracanã', 78838, 77, '#8A1538', '#006A4E', 1902),
  mkBrClub('br-cruzeiro', 'Cruzeiro EC', 'Cruzeiro', 'br_serie_a', 'Belo Horizonte', 'Mineirão', 61846, 77, '#003A70', '#FFFFFF', 1921),
  mkBrClub('br-bahia', 'EC Bahia', 'Bahia', 'br_serie_a', 'Salvador', 'Arena Fonte Nova', 47907, 76, '#0055A4', '#E30613', 1931),
  mkBrClub('br-fortaleza', 'Fortaleza EC', 'Fortaleza', 'br_serie_a', 'Fortaleza', 'Castelão', 63903, 76, '#004A99', '#E30613', 1918),
  mkBrClub('br-athletico-pr', 'Club Athletico Paranaense', 'Athletico-PR', 'br_serie_a', 'Curitiba', 'Ligga Arena', 42372, 75, '#C8102E', '#111111', 1924),
  mkBrClub('br-vasco', 'CR Vasco da Gama', 'Vasco', 'br_serie_a', 'Rio de Janeiro', 'São Januário', 21880, 75, '#111111', '#FFFFFF', 1898),
  mkBrClub('br-rb-bragantino', 'Red Bull Bragantino', 'Bragantino', 'br_serie_a', 'Bragança Paulista', 'Nabi Abi Chedid', 15010, 75, '#FFFFFF', '#D31C2B', 1928),
  mkBrClub('br-santos', 'Santos FC', 'Santos', 'br_serie_a', 'Santos', 'Vila Belmiro', 16068, 76, '#FFFFFF', '#111111', 1912),
  mkBrClub('br-vitoria', 'EC Vitória', 'Vitória', 'br_serie_a', 'Salvador', 'Barradão', 30618, 72, '#E30613', '#111111', 1899),
  mkBrClub('br-juventude', 'EC Juventude', 'Juventude', 'br_serie_a', 'Caxias do Sul', 'Alfredo Jaconi', 19924, 71, '#00843D', '#FFFFFF', 1913),
  mkBrClub('br-mirassol', 'Mirassol FC', 'Mirassol', 'br_serie_a', 'Mirassol', 'Maião', 15000, 71, '#FFD100', '#007A33', 1925),
  mkBrClub('br-ceara', 'Ceará SC', 'Ceará', 'br_serie_a', 'Fortaleza', 'Castelão', 63903, 72, '#111111', '#FFFFFF', 1914),

  // ==================== TIER 2: SÉRIE B (20 KLUB) ====================
  mkBrClub('br-sport-recife', 'Sport Club do Recife', 'Sport', 'br_serie_b', 'Recife', 'Ilha do Retiro', 26418, 70, '#C8102E', '#111111', 1905),
  mkBrClub('br-coritiba', 'Coritiba Foot Ball Club', 'Coritiba', 'br_serie_b', 'Curitiba', 'Couto Pereira', 40502, 70, '#006633', '#FFFFFF', 1909),
  mkBrClub('br-goias', 'Goiás EC', 'Goiás', 'br_serie_b', 'Goiânia', 'Serrinha', 14450, 69, '#007A33', '#FFFFFF', 1943),
  mkBrClub('br-america-mg', 'América Futebol Clube', 'América-MG', 'br_serie_b', 'Belo Horizonte', 'Independência', 23018, 69, '#008037', '#111111', 1912),
  mkBrClub('br-atletico-go', 'Atlético Goianiense', 'Atlético-GO', 'br_serie_b', 'Goiânia', 'Antônio Accioly', 12500, 68, '#E30613', '#111111', 1937),
  mkBrClub('br-cuiaba', 'Cuiabá EC', 'Cuiabá', 'br_serie_b', 'Cuiabá', 'Arena Pantanal', 42968, 68, '#FFD100', '#007A33', 2001),
  mkBrClub('br-criciuma', 'Criciúma EC', 'Criciúma', 'br_serie_b', 'Criciúma', 'Heriberto Hülse', 19300, 68, '#FFD100', '#111111', 1947),
  mkBrClub('br-avai', 'Avaí FC', 'Avaí', 'br_serie_b', 'Florianópolis', 'Ressacada', 17800, 67, '#0055A4', '#FFFFFF', 1923),
  mkBrClub('br-chapecoense', 'Associação Chapecoense', 'Chapecoense', 'br_serie_b', 'Chapecó', 'Arena Condá', 20089, 66, '#00843D', '#FFFFFF', 1973),
  mkBrClub('br-vila-nova', 'Vila Nova FC', 'Vila Nova', 'br_serie_b', 'Goiânia', 'OBA', 11788, 66, '#E30613', '#FFFFFF', 1943),
  mkBrClub('br-novorizontino', 'Grêmio Novorizontino', 'Novorizontino', 'br_serie_b', 'Novo Horizonte', 'Jorjão', 12398, 67, '#FFD100', '#111111', 2010),
  mkBrClub('br-operario-pr', 'Operário Ferroviário', 'Operário-PR', 'br_serie_b', 'Ponta Grossa', 'Germano Krüger', 10632, 65, '#111111', '#FFFFFF', 1912),
  mkBrClub('br-crb', 'Clube de Regatas Brasil', 'CRB', 'br_serie_b', 'Maceió', 'Rei Pelé', 17126, 65, '#C8102E', '#FFFFFF', 1912),
  mkBrClub('br-amazonas', 'Amazonas FC', 'Amazonas', 'br_serie_b', 'Manaus', 'Arena da Amazônia', 44000, 64, '#FFD100', '#111111', 2019),
  mkBrClub('br-paysandu', 'Paysandu SC', 'Paysandu', 'br_serie_b', 'Belém', 'Curuzu', 16200, 64, '#008FD5', '#FFFFFF', 1914),
  mkBrClub('br-remo', 'Clube do Remo', 'Remo', 'br_serie_b', 'Belém', 'Baenão', 13792, 64, '#002855', '#FFFFFF', 1905),
  mkBrClub('br-athletic-mg', 'Athletic Club (MG)', 'Athletic-MG', 'br_serie_b', 'São João del-Rei', 'Arena Sicredi', 6000, 63, '#111111', '#FFFFFF', 1909),
  mkBrClub('br-ferroviaria', 'Associação Ferroviária', 'Ferroviária', 'br_serie_b', 'Araraquara', 'Fonte Luminosa', 20000, 63, '#6B1D2F', '#FFFFFF', 1950),
  mkBrClub('br-volta-redonda', 'Volta Redonda FC', 'Volta Redonda', 'br_serie_b', 'Volta Redonda', 'Raulino de Oliveira', 18230, 63, '#FFD100', '#111111', 1976),
  mkBrClub('br-botafogo-sp', 'Botafogo FC (SP)', 'Botafogo-SP', 'br_serie_b', 'Ribeirão Preto', 'Santa Cruz', 29292, 63, '#E30613', '#111111', 1918),

  // ==================== TIER 3: SÉRIE C (20 KLUB) ====================
  mkBrClub('br-guarani', 'Guarani FC', 'Guarani', 'br_serie_c', 'Campinas', 'Brinco de Ouro', 29130, 62, '#00843D', '#FFFFFF', 1911),
  mkBrClub('br-ponte-preta', 'AA Ponte Preta', 'Ponte Preta', 'br_serie_c', 'Campinas', 'Moisés Lucarelli', 19728, 62, '#111111', '#FFFFFF', 1900),
  mkBrClub('br-nautico', 'Clube Náutico Capibaribe', 'Náutico', 'br_serie_c', 'Recife', 'Aflitos', 22856, 61, '#E30613', '#FFFFFF', 1901),
  mkBrClub('br-figueirense', 'Figueirense FC', 'Figueirense', 'br_serie_c', 'Florianópolis', 'Orlando Scarpelli', 19584, 60, '#111111', '#FFFFFF', 1921),
  mkBrClub('br-ituano', 'Ituano FC', 'Ituano', 'br_serie_c', 'Itu', 'Novelli Júnior', 18560, 60, '#E30613', '#111111', 1947),
  mkBrClub('br-brusque', 'Brusque FC', 'Brusque', 'br_serie_c', 'Brusque', 'Augusto Bauer', 5000, 60, '#FFD100', '#008037', 1987),
  mkBrClub('br-londrina', 'Londrina EC', 'Londrina', 'br_serie_c', 'Londrina', 'Estádio do Café', 30000, 59, '#008FD5', '#FFFFFF', 1956),
  mkBrClub('br-csa', 'Centro Sportivo Alagoano', 'CSA', 'br_serie_c', 'Maceió', 'Rei Pelé', 17126, 59, '#0055A4', '#FFFFFF', 1913),
  mkBrClub('br-abc', 'ABC FC', 'ABC', 'br_serie_c', 'Natal', 'Frasqueirão', 18000, 58, '#111111', '#FFFFFF', 1915),
  mkBrClub('br-botafogo-pb', 'Botafogo FC (PB)', 'Botafogo-PB', 'br_serie_c', 'João Pessoa', 'Almeidão', 25770, 58, '#111111', '#E30613', 1931),
  mkBrClub('br-ypiranga-rs', 'Ypiranga FC', 'Ypiranga-RS', 'br_serie_c', 'Erechim', 'Colosso da Lagoa', 22000, 57, '#FFD100', '#00843D', 1924),
  mkBrClub('br-sao-bernardo', 'São Bernardo FC', 'São Bernardo', 'br_serie_c', 'São Bernardo', '1º de Maio', 15759, 58, '#FFD100', '#111111', 2004),
  mkBrClub('br-tombense', 'Tombense FC', 'Tombense', 'br_serie_c', 'Tombos', 'Almeidão', 6555, 57, '#E30613', '#FFFFFF', 1914),
  mkBrClub('br-confianca', 'AD Confiança', 'Confiança', 'br_serie_c', 'Aracaju', 'Batistão', 15586, 56, '#0055A4', '#FFFFFF', 1936),
  mkBrClub('br-floresta', 'Floresta EC', 'Floresta', 'br_serie_c', 'Fortaleza', 'Domingão', 10500, 55, '#008037', '#FFFFFF', 1954),
  mkBrClub('br-caxias', 'SER Caxias do Sul', 'Caxias', 'br_serie_c', 'Caxias do Sul', 'Centenário', 22132, 57, '#8A1538', '#FFFFFF', 1935),
  mkBrClub('br-retro', 'Retrô FC Brasil', 'Retrô', 'br_serie_c', 'Camaragibe', 'Arena Pernambuco', 44300, 56, '#003A70', '#FFD100', 2016),
  mkBrClub('br-maringa', 'Maringá FC', 'Maringá', 'br_serie_c', 'Maringá', 'Willie Davids', 16000, 56, '#00843D', '#111111', 2010),
  mkBrClub('br-anapolis', 'Anápolis FC', 'Anápolis', 'br_serie_c', 'Anápolis', 'Jonas Duarte', 20000, 54, '#E30613', '#FFFFFF', 1946),
  mkBrClub('br-itabaiana', 'AO Itabaiana', 'Itabaiana', 'br_serie_c', 'Itabaiana', 'Etelvino Mendonça', 10000, 54, '#0055A4', '#E30613', 1938),
]

export const BRAZILIAN_CLUBS: Club[] = RAW_BRAZILIAN_CLUBS.map((club) => {
  const u20Cfg = CBF_U20_TEAMS_CONFIG.find((t) => t.parentClubId === club.id)
  if (!u20Cfg) return club
  return {
    ...club,
    hasU20Team: true,
    u20TeamId: u20Cfg.id,
  }
})
