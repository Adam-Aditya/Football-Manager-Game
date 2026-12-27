import type { Club, LeagueTier } from '../types/game'

function mkEnClub(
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
  foundedYear = 1885
): Club {
  const isPL = league === 'en_premier_league'
  const isCh = league === 'en_championship'
  const isL1 = league === 'en_league_one'
  const isL2 = league === 'en_league_two'
  const isNL = league === 'en_national_league'
  const isSemiPro = isNL || league === 'en_national_league_north' || league === 'en_national_league_south'
  const budgetIdr = isPL
    ? 800_000_000_000 + (reputation - 74) * 60_000_000_000
    : isCh
      ? 150_000_000_000 + (reputation - 64) * 12_000_000_000
      : isL1
        ? 40_000_000_000 + (reputation - 56) * 3_000_000_000
        : isL2
          ? 12_000_000_000 + (reputation - 48) * 1_500_000_000
          : isNL
            ? 2_500_000_000 + Math.max(0, reputation - 44) * 350_000_000
            : 1_100_000_000 + Math.max(0, reputation - 38) * 180_000_000

  const valuationIdr = isPL
    ? budgetIdr * 8
    : isCh
      ? budgetIdr * 5
      : isL1
        ? budgetIdr * 4
        : budgetIdr * 3

  const staffLevel = isPL ? (reputation >= 84 ? 5 : 4) : isCh ? 3 : isL1 ? 2 : 1

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/${id}.png`,
    managerName: `Pelatih ${shortName}`,
    league,
    clubStatus: isSemiPro ? 'Semi-Pro' : 'Profesional',
    city,
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    budgetIdr: Math.max(4_000_000_000, budgetIdr),
    wageBudgetWeeklyIdr: Math.round(Math.max(4_000_000_000, budgetIdr) / 25),
    valuationIdr: Math.max(20_000_000_000, valuationIdr),
    fanLoyalty: 78,
    boardConfidence: 75,
    formation: '4-2-3-1',
    mentality: 'Balanced',
    tacticalStyle: 'Penguasaan Bola',
    tacticalTempo: 'Normal',
    defensiveLine: 'Sedang',
    foundedYear,
    staffLevel,
    trainingFacilities: staffLevel,
    youthAcademy: staffLevel,
    trophies: [],
    clubHistory: [],
  }
}

export const ENGLISH_CLUBS_DATA: Club[] = [
  // ==================== PREMIER LEAGUE (20 KLUB) ====================
  mkEnClub('en-arsenal', 'Arsenal', 'ARS', 'en_premier_league', 'London', 'Emirates Stadium', 60704, 88, '#EF0107', '#FFFFFF', 1886),
  mkEnClub('en-aston-villa', 'Aston Villa', 'AVL', 'en_premier_league', 'Birmingham', 'Villa Park', 42657, 83, '#670E36', '#95BFE5', 1874),
  mkEnClub('en-bournemouth', 'AFC Bournemouth', 'BOU', 'en_premier_league', 'Bournemouth', 'Vitality Stadium', 11307, 77, '#DA291C', '#000000', 1899),
  mkEnClub('en-brentford', 'Brentford', 'BRE', 'en_premier_league', 'London', 'Gtech Community Stadium', 17250, 77, '#E30613', '#FFFFFF', 1889),
  mkEnClub('en-brighton', 'Brighton & Hove Albion', 'BHA', 'en_premier_league', 'Brighton', 'Amex Stadium', 31876, 80, '#0057B8', '#FFFFFF', 1901),
  mkEnClub('en-burnley', 'Burnley', 'BUR', 'en_premier_league', 'Burnley', 'Turf Moor', 21944, 75, '#6C1D45', '#99D6EA', 1882),
  mkEnClub('en-chelsea', 'Chelsea', 'CHE', 'en_premier_league', 'London', 'Stamford Bridge', 40343, 86, '#034694', '#FFFFFF', 1905),
  mkEnClub('en-crystal-palace', 'Crystal Palace', 'CRY', 'en_premier_league', 'London', 'Selhurst Park', 25486, 78, '#1B458F', '#C4122E', 1905),
  mkEnClub('en-everton', 'Everton', 'EVE', 'en_premier_league', 'Liverpool', 'Goodison Park', 39414, 78, '#003399', '#FFFFFF', 1878),
  mkEnClub('en-fulham', 'Fulham', 'FUL', 'en_premier_league', 'London', 'Craven Cottage', 25700, 78, '#FFFFFF', '#000000', 1879),
  mkEnClub('en-leeds', 'Leeds United', 'LEE', 'en_premier_league', 'Leeds', 'Elland Road', 37608, 77, '#FFCD00', '#1D428A', 1919),
  mkEnClub('en-liverpool', 'Liverpool', 'LIV', 'en_premier_league', 'Liverpool', 'Anfield', 61276, 90, '#C8102E', '#FFFFFF', 1892),
  mkEnClub('en-man-city', 'Manchester City', 'MCI', 'en_premier_league', 'Manchester', 'Etihad Stadium', 53400, 90, '#6CABDD', '#1C2C5B', 1880),
  mkEnClub('en-man-utd', 'Manchester United', 'MUN', 'en_premier_league', 'Manchester', 'Old Trafford', 74310, 85, '#DA291C', '#FBE122', 1878),
  mkEnClub('en-newcastle', 'Newcastle United', 'NEW', 'en_premier_league', 'Newcastle', 'St James Park', 52305, 84, '#241F20', '#FFFFFF', 1892),
  mkEnClub('en-nottm-forest', 'Nottingham Forest', 'NFO', 'en_premier_league', 'Nottingham', 'City Ground', 30445, 79, '#DD0000', '#FFFFFF', 1865),
  mkEnClub('en-sunderland', 'Sunderland', 'SUN', 'en_premier_league', 'Sunderland', 'Stadium of Light', 49000, 75, '#EB172B', '#FFFFFF', 1879),
  mkEnClub('en-tottenham', 'Tottenham Hotspur', 'TOT', 'en_premier_league', 'London', 'Tottenham Hotspur Stadium', 62850, 84, '#132257', '#FFFFFF', 1882),
  mkEnClub('en-west-ham', 'West Ham United', 'WHU', 'en_premier_league', 'London', 'London Stadium', 62500, 79, '#7A263A', '#1BB1E7', 1895),
  mkEnClub('en-wolves', 'Wolverhampton Wanderers', 'WOL', 'en_premier_league', 'Wolverhampton', 'Molineux Stadium', 31750, 77, '#FDB913', '#231F20', 1877),

  // ==================== EFL CHAMPIONSHIP (24 KLUB) ====================
  mkEnClub('en-birmingham', 'Birmingham City', 'BIR', 'en_championship', 'Birmingham', 'St Andrews', 29409, 69, '#0000FF', '#FFFFFF', 1875),
  mkEnClub('en-blackburn', 'Blackburn Rovers', 'BLB', 'en_championship', 'Blackburn', 'Ewood Park', 31367, 69, '#009EE0', '#FFFFFF', 1875),
  mkEnClub('en-bristol-city', 'Bristol City', 'BRC', 'en_championship', 'Bristol', 'Ashton Gate', 27000, 69, '#E21836', '#FFFFFF', 1894),
  mkEnClub('en-charlton', 'Charlton Athletic', 'CHA', 'en_championship', 'London', 'The Valley', 27111, 66, '#D4001B', '#FFFFFF', 1905),
  mkEnClub('en-coventry', 'Coventry City', 'COV', 'en_championship', 'Coventry', 'CBS Arena', 32609, 71, '#77B5FE', '#FFFFFF', 1883),
  mkEnClub('en-derby', 'Derby County', 'DER', 'en_championship', 'Derby', 'Pride Park', 33597, 68, '#FFFFFF', '#000000', 1884),
  mkEnClub('en-hull', 'Hull City', 'HUL', 'en_championship', 'Hull', 'MKM Stadium', 25586, 68, '#F5A12D', '#000000', 1904),
  mkEnClub('en-ipswich', 'Ipswich Town', 'IPS', 'en_championship', 'Ipswich', 'Portman Road', 30056, 73, '#3A64A3', '#FFFFFF', 1878),
  mkEnClub('en-leicester', 'Leicester City', 'LEI', 'en_championship', 'Leicester', 'King Power Stadium', 32261, 74, '#003090', '#FDBE11', 1884),
  mkEnClub('en-middlesbrough', 'Middlesbrough', 'MID', 'en_championship', 'Middlesbrough', 'Riverside Stadium', 34742, 71, '#E11B22', '#FFFFFF', 1876),
  mkEnClub('en-millwall', 'Millwall', 'MIL', 'en_championship', 'London', 'The Den', 20146, 68, '#001D5E', '#FFFFFF', 1885),
  mkEnClub('en-norwich', 'Norwich City', 'NOR', 'en_championship', 'Norwich', 'Carrow Road', 27359, 70, '#FFF200', '#00A650', 1902),
  mkEnClub('en-oxford', 'Oxford United', 'OXF', 'en_championship', 'Oxford', 'Kassam Stadium', 12500, 65, '#F5EB16', '#00205B', 1893),
  mkEnClub('en-portsmouth', 'Portsmouth', 'POR', 'en_championship', 'Portsmouth', 'Fratton Park', 20899, 67, '#001489', '#FFFFFF', 1898),
  mkEnClub('en-preston', 'Preston North End', 'PNE', 'en_championship', 'Preston', 'Deepdale', 23404, 68, '#FFFFFF', '#002B5C', 1880),
  mkEnClub('en-qpr', 'Queens Park Rangers', 'QPR', 'en_championship', 'London', 'Loftus Road', 18439, 68, '#1D5BA4', '#FFFFFF', 1882),
  mkEnClub('en-sheff-utd', 'Sheffield United', 'SHU', 'en_championship', 'Sheffield', 'Bramall Lane', 32050, 73, '#EE2737', '#FFFFFF', 1889),
  mkEnClub('en-sheff-wed', 'Sheffield Wednesday', 'SHW', 'en_championship', 'Sheffield', 'Hillsborough', 39732, 68, '#003399', '#FFFFFF', 1867),
  mkEnClub('en-southampton', 'Southampton', 'SOU', 'en_championship', 'Southampton', 'St Marys Stadium', 32384, 73, '#D71920', '#FFFFFF', 1885),
  mkEnClub('en-stoke', 'Stoke City', 'STK', 'en_championship', 'Stoke-on-Trent', 'bet365 Stadium', 30089, 68, '#E03A3E', '#FFFFFF', 1863),
  mkEnClub('en-swansea', 'Swansea City', 'SWA', 'en_championship', 'Swansea', 'Swansea.com Stadium', 21088, 68, '#FFFFFF', '#000000', 1912),
  mkEnClub('en-watford', 'Watford', 'WAT', 'en_championship', 'Watford', 'Vicarage Road', 22200, 70, '#FBEE23', '#ED2127', 1881),
  mkEnClub('en-west-brom', 'West Bromwich Albion', 'WBA', 'en_championship', 'West Bromwich', 'The Hawthorns', 26688, 71, '#122F67', '#FFFFFF', 1878),
  mkEnClub('en-wrexham', 'Wrexham', 'WRE', 'en_championship', 'Wrexham', 'Racecourse Ground', 12600, 67, '#E21A22', '#FFFFFF', 1864),

  // ==================== EFL LEAGUE ONE (24 KLUB) ====================
  mkEnClub('en-afc-wimbledon', 'AFC Wimbledon', 'WIM', 'en_league_one', 'London', 'Plough Lane', 9215, 58, '#002B7F', '#FFD100', 2002),
  mkEnClub('en-barnsley', 'Barnsley', 'BAR', 'en_league_one', 'Barnsley', 'Oakwell', 23287, 62, '#E61C2B', '#FFFFFF', 1887),
  mkEnClub('en-blackpool', 'Blackpool', 'BPL', 'en_league_one', 'Blackpool', 'Bloomfield Road', 16616, 61, '#F68712', '#FFFFFF', 1887),
  mkEnClub('en-bolton', 'Bolton Wanderers', 'BOL', 'en_league_one', 'Bolton', 'Toughsheet Stadium', 28723, 63, '#FFFFFF', '#263C7E', 1874),
  mkEnClub('en-bradford', 'Bradford City', 'BRA', 'en_league_one', 'Bradford', 'Valley Parade', 24840, 59, '#7A263A', '#FDB913', 1903),
  mkEnClub('en-burton', 'Burton Albion', 'BRT', 'en_league_one', 'Burton', 'Pirelli Stadium', 6912, 57, '#FFF200', '#000000', 1950),
  mkEnClub('en-cardiff', 'Cardiff City', 'CAR', 'en_league_one', 'Cardiff', 'Cardiff City Stadium', 33280, 64, '#0070B5', '#FFFFFF', 1899),
  mkEnClub('en-doncaster', 'Doncaster Rovers', 'DON', 'en_league_one', 'Doncaster', 'Eco-Power Stadium', 15231, 59, '#E21A22', '#FFFFFF', 1879),
  mkEnClub('en-exeter', 'Exeter City', 'EXE', 'en_league_one', 'Exeter', 'St James Park', 8720, 59, '#EE1C25', '#FFFFFF', 1901),
  mkEnClub('en-huddersfield', 'Huddersfield Town', 'HUD', 'en_league_one', 'Huddersfield', 'John Smiths Stadium', 24121, 63, '#0E63AD', '#FFFFFF', 1908),
  mkEnClub('en-leyton-orient', 'Leyton Orient', 'LEY', 'en_league_one', 'London', 'Brisbane Road', 9271, 60, '#E30613', '#FFFFFF', 1881),
  mkEnClub('en-lincoln', 'Lincoln City', 'LIN', 'en_league_one', 'Lincoln', 'Sincil Bank', 10780, 60, '#E30613', '#FFFFFF', 1884),
  mkEnClub('en-luton', 'Luton Town', 'LUT', 'en_league_one', 'Luton', 'Kenilworth Road', 12000, 64, '#F78F1E', '#002D62', 1885),
  mkEnClub('en-mansfield', 'Mansfield Town', 'MAN', 'en_league_one', 'Mansfield', 'Field Mill', 9186, 59, '#FDB913', '#0038A8', 1897),
  mkEnClub('en-northampton', 'Northampton Town', 'NOR2', 'en_league_one', 'Northampton', 'Sixfields Stadium', 7798, 58, '#6B1D2F', '#FFFFFF', 1897),
  mkEnClub('en-peterborough', 'Peterborough United', 'PET', 'en_league_one', 'Peterborough', 'London Road', 15314, 61, '#0055A5', '#FFFFFF', 1934),
  mkEnClub('en-plymouth', 'Plymouth Argyle', 'PLY', 'en_league_one', 'Plymouth', 'Home Park', 17900, 63, '#004E2E', '#FFFFFF', 1886),
  mkEnClub('en-port-vale', 'Port Vale', 'PVA', 'en_league_one', 'Stoke-on-Trent', 'Vale Park', 15695, 58, '#FFFFFF', '#000000', 1876),
  mkEnClub('en-reading', 'Reading', 'REA', 'en_league_one', 'Reading', 'Select Car Leasing Stadium', 24161, 61, '#004494', '#FFFFFF', 1871),
  mkEnClub('en-rotherham', 'Rotherham United', 'ROT', 'en_league_one', 'Rotherham', 'New York Stadium', 12021, 61, '#E11B22', '#FFFFFF', 1925),
  mkEnClub('en-stevenage', 'Stevenage', 'STE', 'en_league_one', 'Stevenage', 'Lamex Stadium', 7800, 59, '#E30613', '#FFFFFF', 1976),
  mkEnClub('en-stockport', 'Stockport County', 'STO', 'en_league_one', 'Stockport', 'Edgeley Park', 10852, 62, '#004695', '#FFFFFF', 1883),
  mkEnClub('en-wigan', 'Wigan Athletic', 'WIG', 'en_league_one', 'Wigan', 'Brick Community Stadium', 25133, 61, '#0055A5', '#FFFFFF', 1932),
  mkEnClub('en-wycombe', 'Wycombe Wanderers', 'WYC', 'en_league_one', 'High Wycombe', 'Adams Park', 9448, 62, '#00B2E3', '#002F6C', 1887),

  // ==================== EFL LEAGUE TWO (24 KLUB) ====================
  mkEnClub('en-accrington', 'Accrington Stanley', 'ACC', 'en_league_two', 'Accrington', 'Crown Ground', 5450, 51, '#E30613', '#FFFFFF', 1968),
  mkEnClub('en-barnet', 'Barnet', 'BNT', 'en_league_two', 'London', 'The Hive Stadium', 6500, 50, '#F58220', '#000000', 1888),
  mkEnClub('en-barrow', 'Barrow', 'BRW', 'en_league_two', 'Barrow', 'Holker Street', 6500, 52, '#0055A5', '#FFFFFF', 1901),
  mkEnClub('en-bristol-rovers', 'Bristol Rovers', 'BRR', 'en_league_two', 'Bristol', 'Memorial Stadium', 12534, 54, '#0055A5', '#FFFFFF', 1883),
  mkEnClub('en-bromley', 'Bromley', 'BRO', 'en_league_two', 'London', 'Hayes Lane', 5300, 51, '#FFFFFF', '#000000', 1892),
  mkEnClub('en-cambridge', 'Cambridge United', 'CAM', 'en_league_two', 'Cambridge', 'Abbey Stadium', 8127, 54, '#FDB913', '#000000', 1912),
  mkEnClub('en-cheltenham', 'Cheltenham Town', 'CHE2', 'en_league_two', 'Cheltenham', 'Whaddon Road', 7066, 52, '#E30613', '#FFFFFF', 1887),
  mkEnClub('en-chesterfield', 'Chesterfield', 'CHS', 'en_league_two', 'Chesterfield', 'SMH Group Stadium', 10504, 54, '#0055A5', '#FFFFFF', 1867),
  mkEnClub('en-colchester', 'Colchester United', 'COL', 'en_league_two', 'Colchester', 'JobServe Community Stadium', 10105, 52, '#0055A5', '#FFFFFF', 1937),
  mkEnClub('en-crawley', 'Crawley Town', 'CRA', 'en_league_two', 'Crawley', 'Broadfield Stadium', 5996, 53, '#E30613', '#FFFFFF', 1896),
  mkEnClub('en-crewe', 'Crewe Alexandra', 'CRE', 'en_league_two', 'Crewe', 'Gresty Road', 10153, 53, '#E30613', '#FFFFFF', 1877),
  mkEnClub('en-fleetwood', 'Fleetwood Town', 'FLE', 'en_league_two', 'Fleetwood', 'Highbury Stadium', 5327, 53, '#E30613', '#FFFFFF', 1908),
  mkEnClub('en-gillingham', 'Gillingham', 'GIL', 'en_league_two', 'Gillingham', 'Priestfield Stadium', 11582, 53, '#0055A5', '#FFFFFF', 1893),
  mkEnClub('en-grimsby', 'Grimsby Town', 'GRI', 'en_league_two', 'Grimsby', 'Blundell Park', 9052, 52, '#000000', '#FFFFFF', 1878),
  mkEnClub('en-harrogate', 'Harrogate Town', 'HAR', 'en_league_two', 'Harrogate', 'Wetherby Road', 5000, 50, '#FDB913', '#000000', 1914),
  mkEnClub('en-mk-dons', 'Milton Keynes Dons', 'MKD', 'en_league_two', 'Milton Keynes', 'Stadium MK', 30500, 55, '#FFFFFF', '#C8A357', 2004),
  mkEnClub('en-newport', 'Newport County', 'NPT', 'en_league_two', 'Newport', 'Rodney Parade', 7850, 51, '#FDB913', '#000000', 1912),
  mkEnClub('en-notts-county', 'Notts County', 'NOT', 'en_league_two', 'Nottingham', 'Meadow Lane', 19841, 55, '#000000', '#FFFFFF', 1862),
  mkEnClub('en-oldham', 'Oldham Athletic', 'OLD', 'en_league_two', 'Oldham', 'Boundary Park', 13513, 52, '#0055A5', '#FFFFFF', 1895),
  mkEnClub('en-salford', 'Salford City', 'SAL', 'en_league_two', 'Salford', 'Peninsula Stadium', 5108, 53, '#E30613', '#FFFFFF', 1940),
  mkEnClub('en-shrewsbury', 'Shrewsbury Town', 'SHR', 'en_league_two', 'Shrewsbury', 'New Meadow', 9875, 53, '#0038A8', '#FDB913', 1886),
  mkEnClub('en-swindon', 'Swindon Town', 'SWI', 'en_league_two', 'Swindon', 'County Ground', 15728, 53, '#E30613', '#FFFFFF', 1879),
  mkEnClub('en-tranmere', 'Tranmere Rovers', 'TRA', 'en_league_two', 'Birkenhead', 'Prenton Park', 16587, 52, '#FFFFFF', '#0055A5', 1884),
  mkEnClub('en-walsall', 'Walsall', 'WAL', 'en_league_two', 'Walsall', 'Bescot Stadium', 11300, 54, '#E30613', '#FFFFFF', 1888),

  // Tier 5: National League (24 clubs, Semi-Pro)
  mkEnClub('en-boreham-wood', 'Boreham Wood', 'BOR', 'en_national_league', 'Borehamwood', 'Meadow Park', 4502, 48, '#FFFFFF', '#000000', 1948),
  mkEnClub('en-southend', 'Southend United', 'STD', 'en_national_league', 'Southend-on-Sea', 'Roots Hall', 12392, 49, '#002F6C', '#FFFFFF', 1906),
  mkEnClub('en-york-city', 'York City', 'YOR', 'en_national_league', 'York', 'LNER Community Stadium', 8500, 50, '#D71920', '#002B5C', 1922),
  mkEnClub('en-forest-green', 'Forest Green Rovers', 'FGR', 'en_national_league', 'Nailsworth', 'The New Lawn', 5147, 49, '#00A651', '#111111', 1889),
  mkEnClub('en-rochdale', 'Rochdale', 'ROC', 'en_national_league', 'Rochdale', 'Spotland Stadium', 10249, 49, '#003399', '#FFFFFF', 1907),
  mkEnClub('en-carlisle', 'Carlisle United', 'CAR', 'en_national_league', 'Carlisle', 'Brunton Park', 17949, 49, '#0055A5', '#FFFFFF', 1904),
  mkEnClub('en-scunthorpe', 'Scunthorpe United', 'SCU', 'en_national_league', 'Scunthorpe', 'Glanford Park', 9088, 48, '#6B1D2F', '#7BC1E8', 1899),
  mkEnClub('en-morecambe', 'Morecambe', 'MOR', 'en_national_league', 'Morecambe', 'Mazuma Mobile Stadium', 6476, 48, '#C8102E', '#FFFFFF', 1920),
  mkEnClub('en-hartlepool', 'Hartlepool United', 'HAR', 'en_national_league', 'Hartlepool', 'Victoria Park', 7856, 48, '#0057B8', '#FFFFFF', 1908),
  mkEnClub('en-halifax', 'FC Halifax Town', 'HAL', 'en_national_league', 'Halifax', 'The Shay', 10401, 47, '#0033A0', '#FFFFFF', 2008),
  mkEnClub('en-altrincham', 'Altrincham', 'ALT', 'en_national_league', 'Altrincham', 'Moss Lane', 7700, 47, '#C8102E', '#FFFFFF', 1891),
  mkEnClub('en-solihull', 'Solihull Moors', 'SOL', 'en_national_league', 'Solihull', 'Damson Park', 5500, 47, '#FDB913', '#003399', 2007),
  mkEnClub('en-eastleigh', 'Eastleigh', 'EAS', 'en_national_league', 'Eastleigh', 'Silverlake Stadium', 5500, 47, '#0033A0', '#FFFFFF', 1946),
  mkEnClub('en-aldership', 'Aldershot Town', 'ALD', 'en_national_league', 'Aldershot', 'Recreation Ground', 7100, 46, '#D71920', '#0033A0', 1992),
  mkEnClub('en-woking', 'Woking', 'WOK', 'en_national_league', 'Woking', 'Kingfield Stadium', 6036, 46, '#D71920', '#FFFFFF', 1887),
  mkEnClub('en-yeovil', 'Yeovil Town', 'YEO', 'en_national_league', 'Yeovil', 'Huish Park', 9565, 47, '#00853E', '#FFFFFF', 1895),
  mkEnClub('en-gateshead', 'Gateshead', 'GAT', 'en_national_league', 'Gateshead', 'Gateshead International Stadium', 11800, 47, '#111111', '#FFFFFF', 1977),
  mkEnClub('en-boston-utd', 'Boston United', 'BOS', 'en_national_league', 'Boston', 'Jakemans Community Stadium', 5061, 46, '#FDB913', '#111111', 1933),
  mkEnClub('en-tamworth', 'Tamworth', 'TAM', 'en_national_league', 'Tamworth', 'The Lamb Ground', 4963, 45, '#D71920', '#111111', 1933),
  mkEnClub('en-sutton', 'Sutton United', 'SUT', 'en_national_league', 'Sutton', 'Gander Green Lane', 5013, 47, '#FDB913', '#5C3A21', 1898),
  mkEnClub('en-wealdstone', 'Wealdstone', 'WEA', 'en_national_league', 'Ruislip', 'Grosvenor Vale', 4085, 45, '#0033A0', '#FFFFFF', 1899),
  mkEnClub('en-braintree', 'Braintree Town', 'BRA', 'en_national_league', 'Braintree', 'Cressing Road', 4222, 45, '#FF6600', '#0033A0', 1898),
  mkEnClub('en-truro', 'Truro City', 'TRU', 'en_national_league', 'Truro', 'Truro Sports Hub', 3000, 45, '#D71920', '#111111', 1889),
  mkEnClub('en-brackley', 'Brackley Town', 'BRC', 'en_national_league', 'Brackley', 'St. James Park', 3500, 45, '#D71920', '#FFFFFF', 1890),

  // Tier 6: National League North (24 clubs, Semi-Pro)
  mkEnClub('en-kidderminster', 'Kidderminster Harriers', 'KID', 'en_national_league_north', 'Kidderminster', 'Aggborough', 6238, 44, '#D71920', '#FFFFFF', 1886),
  mkEnClub('en-chester', 'Chester', 'CHE', 'en_national_league_north', 'Chester', 'Deva Stadium', 6500, 44, '#0033A0', '#FFFFFF', 2010),
  mkEnClub('en-chorley', 'Chorley', 'CHO', 'en_national_league_north', 'Chorley', 'Victory Park', 4300, 43, '#111111', '#FFFFFF', 1883),
  mkEnClub('en-spennymoor', 'Spennymoor Town', 'SPE', 'en_national_league_north', 'Spennymoor', 'The Brewery Field', 4300, 43, '#111111', '#FFFFFF', 2005),
  mkEnClub('en-darlington', 'Darlington', 'DAR', 'en_national_league_north', 'Darlington', 'Blackwell Meadows', 3300, 43, '#111111', '#FFFFFF', 1883),
  mkEnClub('en-curzon', 'Curzon Ashton', 'CUR', 'en_national_league_north', 'Ashton-under-Lyne', 'Tameside Stadium', 4000, 42, '#0033A0', '#FFFFFF', 1963),
  mkEnClub('en-afc-fylde', 'AFC Fylde', 'FYL', 'en_national_league_north', 'Wesham', 'Mill Farm', 6000, 44, '#111111', '#FFFFFF', 1988),
  mkEnClub('en-hereford', 'Hereford', 'HER', 'en_national_league_north', 'Hereford', 'Edgar Street', 5250, 43, '#FFFFFF', '#111111', 2014),
  mkEnClub('en-buxton', 'Buxton', 'BUX', 'en_national_league_north', 'Buxton', 'The Silverlands', 5200, 42, '#0055A5', '#FFFFFF', 1877),
  mkEnClub('en-scarborough', 'Scarborough Athletic', 'SCA', 'en_national_league_north', 'Scarborough', 'Flamingo Land Stadium', 3251, 42, '#D71920', '#FFFFFF', 2007),
  mkEnClub('en-south-shields', 'South Shields', 'SSH', 'en_national_league_north', 'South Shields', '1st Cloud Arena', 4000, 43, '#8B0000', '#FFFFFF', 1889),
  mkEnClub('en-king-lynn', 'King\'s Lynn Town', 'KLT', 'en_national_league_north', 'King\'s Lynn', 'The Walks', 8200, 43, '#0033A0', '#FDB913', 2010),
  mkEnClub('en-marine', 'Marine', 'MAR', 'en_national_league_north', 'Crosby', 'Rossett Park', 3185, 41, '#111111', '#FFFFFF', 1894),
  mkEnClub('en-radcliffe', 'Radcliffe', 'RAD', 'en_national_league_north', 'Radcliffe', 'Stainton Park', 3500, 41, '#0033A0', '#FDB913', 1949),
  mkEnClub('en-leamington', 'Leamington', 'LEA', 'en_national_league_north', 'Leamington Spa', 'New Windmill Ground', 3000, 41, '#FDB913', '#111111', 1891),
  mkEnClub('en-peterborough-sports', 'Peterborough Sports', 'PSP', 'en_national_league_north', 'Peterborough', 'Lincoln Road', 2300, 41, '#FDB913', '#0033A0', 1908),
  mkEnClub('en-oxford-city', 'Oxford City', 'OXC', 'en_national_league_north', 'Oxford', 'RAW Charging Stadium', 3500, 42, '#0033A0', '#FFFFFF', 1882),
  mkEnClub('en-alfreton', 'Alfreton Town', 'ALF', 'en_national_league_north', 'Alfreton', 'North Street', 3600, 41, '#D71920', '#FFFFFF', 1959),
  mkEnClub('en-southport', 'Southport', 'SOU', 'en_national_league_north', 'Southport', 'Haig Avenue', 6008, 42, '#FDB913', '#111111', 1881),
  mkEnClub('en-mersey-afc-telford', 'AFC Telford United', 'TEL', 'en_national_league_north', 'Telford', 'New Bucks Head', 6300, 42, '#FFFFFF', '#111111', 2004),
  mkEnClub('en-bedford-town', 'Bedford Town', 'BED', 'en_national_league_north', 'Bedford', 'The Eyrie', 3000, 40, '#0033A0', '#FFFFFF', 1908),
  mkEnClub('en-kempston-farsley', 'Farsley Celtic', 'FAR', 'en_national_league_north', 'Farsley', 'The Citadel', 3900, 40, '#00853E', '#FFFFFF', 1908),
  mkEnClub('en-needham', 'Needham Market', 'NEE', 'en_national_league_north', 'Needham Market', 'Bloomfields', 4000, 40, '#D71920', '#FFFFFF', 1919),
  mkEnClub('en-rushall', 'Rushall Olympic', 'RUS', 'en_national_league_north', 'Walsall', 'Dales Lane', 2000, 40, '#FDB913', '#111111', 1893),

  // Tier 6: National League South (24 clubs, Semi-Pro)
  mkEnClub('en-torquay', 'Torquay United', 'TOR', 'en_national_league_south', 'Torquay', 'Plainmoor', 6500, 44, '#FDB913', '#0033A0', 1899),
  mkEnClub('en-ebbsfleet', 'Ebbsfleet United', 'EBB', 'en_national_league_south', 'Northfleet', 'Kuflink Stadium', 4769, 44, '#D71920', '#FFFFFF', 1946),
  mkEnClub('en-dorking', 'Dorking Wanderers', 'DOR', 'en_national_league_south', 'Dorking', 'Meadowbank', 4200, 43, '#D71920', '#FFFFFF', 1999),
  mkEnClub('en-maidstone', 'Maidstone United', 'MAI', 'en_national_league_south', 'Maidstone', 'Gallagher Stadium', 4200, 43, '#FDB913', '#111111', 1897),
  mkEnClub('en-worthing', 'Worthing', 'WOR', 'en_national_league_south', 'Worthing', 'Woodside Road', 4000, 43, '#D71920', '#FFFFFF', 1886),
  mkEnClub('en-chelmsford', 'Chelmsford City', 'CHL', 'en_national_league_south', 'Chelmsford', 'Melbourne Stadium', 3019, 43, '#8B0000', '#FFFFFF', 1878),
  mkEnClub('en-bath-city', 'Bath City', 'BAT', 'en_national_league_south', 'Bath', 'Twerton Park', 3528, 42, '#111111', '#FFFFFF', 1889),
  mkEnClub('en-weston', 'Weston-super-Mare', 'WSM', 'en_national_league_south', 'Weston-super-Mare', 'Woodspring Stadium', 3500, 42, '#FFFFFF', '#111111', 1887),
  mkEnClub('en-eastbourne', 'Eastbourne Borough', 'EBO', 'en_national_league_south', 'Eastbourne', 'Priory Lane', 4151, 42, '#D71920', '#111111', 1964),
  mkEnClub('en-hornchurch', 'Hornchurch', 'HOR', 'en_national_league_south', 'Hornchurch', 'Hornchurch Stadium', 3500, 42, '#D71920', '#FFFFFF', 1923),
  mkEnClub('en-farnborough', 'Farnborough', 'FAN', 'en_national_league_south', 'Farnborough', 'Cherrywood Road', 7000, 42, '#FDB913', '#0033A0', 1967),
  mkEnClub('en-hampton', 'Hampton & Richmond', 'HAM', 'en_national_league_south', 'Hampton', 'Beveree Stadium', 3500, 41, '#D71920', '#0033A0', 1921),
  mkEnClub('en-slough', 'Slough Town', 'SLO', 'en_national_league_south', 'Slough', 'Arbour Park', 2500, 41, '#FDB913', '#0033A0', 1890),
  mkEnClub('en-tonbridge', 'Tonbridge Angels', 'TON', 'en_national_league_south', 'Tonbridge', 'Longmead Stadium', 3000, 41, '#0033A0', '#FFFFFF', 1947),
  mkEnClub('en-hemel', 'Hemel Hempstead Town', 'HEM', 'en_national_league_south', 'Hemel Hempstead', 'Vauxhall Road', 3152, 41, '#D71920', '#FFFFFF', 1885),
  mkEnClub('en-chippenham', 'Chippenham Town', 'CHI', 'en_national_league_south', 'Chippenham', 'Hardenhuish Park', 3000, 41, '#0033A0', '#FFFFFF', 1873),
  mkEnClub('en-salisbury', 'Salisbury', 'SAL', 'en_national_league_south', 'Salisbury', 'Raymond McEnhill Stadium', 5000, 41, '#FFFFFF', '#111111', 2015),
  mkEnClub('en-chesham', 'Chesham United', 'CHS', 'en_national_league_south', 'Chesham', 'The Meadow', 5000, 40, '#8B0000', '#7BC1E8', 1917),
  mkEnClub('en-enfield', 'Enfield Town', 'ENF', 'en_national_league_south', 'Enfield', 'Queen Elizabeth II Stadium', 2500, 40, '#FFFFFF', '#0033A0', 2001),
  mkEnClub('en-welling', 'Welling United', 'WEL', 'en_national_league_south', 'Welling', 'Park View Road', 4000, 40, '#D71920', '#FFFFFF', 1963),
  mkEnClub('en-st-albans', 'St Albans City', 'STA', 'en_national_league_south', 'St Albans', 'Clarence Park', 4500, 41, '#FDB913', '#0033A0', 1908),
  mkEnClub('en-weymouth', 'Weymouth', 'WEY', 'en_national_league_south', 'Weymouth', 'Bob Lucas Stadium', 6600, 40, '#8B0000', '#7BC1E8', 1890),
  mkEnClub('en-aveley', 'Aveley', 'AVE', 'en_national_league_south', 'Aveley', 'Parkside', 3500, 40, '#0033A0', '#FFFFFF', 1927),
  mkEnClub('en-horsham', 'Horsham', 'HRS', 'en_national_league_south', 'Horsham', 'The Camping World Community Stadium', 1900, 40, '#FDB913', '#00853E', 1881),
]

// 6 Reserve Clubs (Tier 7 Pool) for National League North & South relegation/promotion rotation
export const ENGLISH_NORTH_RESERVE_CLUBS_DATA: Club[] = [
  mkEnClub('en-worksop', 'Worksop Town', 'WRK', 'en_national_league_north', 'Worksop', 'Sandy Lane', 2500, 39, '#FDB913', '#111111', 1861),
  mkEnClub('en-stockton', 'Stockton Town', 'STK', 'en_national_league_north', 'Stockton-on-Tees', 'Bishopton Road West', 1800, 39, '#FDB913', '#0033A0', 1979),
  mkEnClub('en-macclesfield', 'Macclesfield FC', 'MAC', 'en_national_league_north', 'Macclesfield', 'Moss Rose', 5300, 41, '#0033A0', '#FFFFFF', 2020),
]

export const ENGLISH_SOUTH_RESERVE_CLUBS_DATA: Club[] = [
  mkEnClub('en-afc-totton', 'AFC Totton', 'TOT', 'en_national_league_south', 'Totton', 'Testwood Stadium', 3000, 39, '#0033A0', '#FFFFFF', 1886),
  mkEnClub('en-billericay', 'Billericay Town', 'BIL', 'en_national_league_south', 'Billericay', 'New Lodge', 3500, 40, '#0033A0', '#FFFFFF', 1880),
  mkEnClub('en-merthyr', 'Merthyr Town', 'MER', 'en_national_league_south', 'Merthyr Tydfil', 'Penydarren Park', 4000, 39, '#FFFFFF', '#111111', 1909),
]
