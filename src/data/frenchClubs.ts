import type { Club, FrenchU19GroupKey, LeagueTier, NusantaraGroup } from '../types/game'

function mkFrClub(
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
    group?: NusantaraGroup
    hasEuropeanQualification?: boolean
    isReserveTeam?: boolean
    parentClubId?: string
    hasBTeam?: boolean
    bTeamId?: string
  }
): Club {
  const isL1 = league === 'fr_ligue_1'
  const isL2 = league === 'fr_ligue_2'
  const isL3 = league === 'fr_ligue_3'
  const isN1 = league === 'fr_national_1'

  const budgetIdr = isL1
    ? id === 'fr-psg'
      ? 3_200_000_000_000
      : 280_000_000_000 + Math.max(0, reputation - 74) * 38_000_000_000
    : isL2
      ? 42_000_000_000 + Math.max(0, reputation - 66) * 4_500_000_000
      : isL3
        ? 10_000_000_000 + Math.max(0, reputation - 58) * 1_100_000_000
        : 2_500_000_000 + Math.max(0, reputation - 46) * 300_000_000

  const wageBudgetWeeklyIdr = isL1
    ? id === 'fr-psg'
      ? 22_000_000_000
      : 3_200_000_000 + Math.max(0, reputation - 74) * 480_000_000
    : isL2
      ? 650_000_000 + Math.max(0, reputation - 66) * 75_000_000
      : isL3
        ? 180_000_000 + Math.max(0, reputation - 58) * 20_000_000
        : 45_000_000 + Math.max(0, reputation - 46) * 5_000_000

  const valuationIdr = isL1 ? budgetIdr * 7.5 : isL2 ? budgetIdr * 4.8 : isL3 ? budgetIdr * 3.2 : budgetIdr * 2.5
  const staffLevel = isL1 ? (reputation >= 83 ? 5 : 4) : isL2 ? 3 : isL3 ? 2 : 1
  const trainingFacilities = isL1 ? (reputation >= 83 ? 5 : 4) : isL2 ? 3.5 : isL3 ? 2.5 : 2
  const youthAcademy = isL1 ? (reputation >= 80 ? 5 : 4) : isL2 ? 3.5 : isL3 ? 2.5 : 2

  return {
    id,
    name,
    shortName,
    logoUrl: `/logos/fr/${options?.parentClubId ?? id}.png`,
    league,
    group: options?.group,
    city,
    clubStatus: isN1 ? 'Semi-Pro' : 'Profesional',
    stadium,
    capacity,
    reputation,
    primaryColor,
    secondaryColor,
    managerName: `Entraîneur ${shortName}`,
    budgetIdr,
    wageBudgetWeeklyIdr,
    wageCapWeeklyIdr: wageBudgetWeeklyIdr,
    valuationIdr,
    fanLoyalty: isL1 ? 82 : isL2 ? 73 : isL3 ? 65 : 56,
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

export const FRENCH_CLUBS: Club[] = [
  // ==================== LIGUE 1 (18 KLUB) ====================
  mkFrClub('fr-psg', 'Paris Saint-Germain', 'PSG', 'fr_ligue_1', 'Paris', 'Parc des Princes', 47929, 93, '#004170', '#da291c', 1970, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-psg-b' }),
  mkFrClub('fr-marseille', 'Olympique de Marseille', 'OM', 'fr_ligue_1', 'Marseille', 'Orange Vélodrome', 67394, 85, '#2faee0', '#ffffff', 1899, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-marseille-b' }),
  mkFrClub('fr-monaco', 'AS Monaco', 'Monaco', 'fr_ligue_1', 'Monaco', 'Stade Louis-II', 18523, 85, '#e2011b', '#ffffff', 1924, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-monaco-b' }),
  mkFrClub('fr-lille', 'LOSC Lille', 'Lille', 'fr_ligue_1', 'Villeneuve-d\'Ascq', 'Stade Pierre-Mauroy', 50186, 84, '#e01e13', '#1e2c52', 1944, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-lille-b' }),
  mkFrClub('fr-lyon', 'Olympique Lyonnais', 'Lyon', 'fr_ligue_1', 'Décines-Charpieu', 'Groupama Stadium', 59186, 83, '#14387f', '#da291c', 1950, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-lyon-b' }),
  mkFrClub('fr-nice', 'OGC Nice', 'Nice', 'fr_ligue_1', 'Nice', 'Allianz Riviera', 36178, 81, '#cc0000', '#000000', 1904, { hasEuropeanQualification: true, hasBTeam: true, bTeamId: 'fr-nice-b' }),
  mkFrClub('fr-lens', 'RC Lens', 'Lens', 'fr_ligue_1', 'Lens', 'Stade Bollaert-Delelis', 38223, 81, '#ec1c24', '#ffed00', 1906, { hasBTeam: true, bTeamId: 'fr-lens-b' }),
  mkFrClub('fr-rennes', 'Stade Rennais FC', 'Rennes', 'fr_ligue_1', 'Rennes', 'Roazhon Park', 29778, 80, '#d81920', '#000000', 1901, { hasBTeam: true, bTeamId: 'fr-rennes-b' }),
  mkFrClub('fr-brest', 'Stade Brestois 29', 'Brest', 'fr_ligue_1', 'Brest', 'Stade Francis-Le Blé', 15220, 79, '#e2001a', '#ffffff', 1950),
  mkFrClub('fr-strasbourg', 'RC Strasbourg Alsace', 'Strasbourg', 'fr_ligue_1', 'Strasbourg', 'Stade de la Meinau', 26109, 78, '#009fe3', '#ffffff', 1906, { hasBTeam: true, bTeamId: 'fr-strasbourg-b' }),
  mkFrClub('fr-toulouse', 'Toulouse FC', 'Toulouse', 'fr_ligue_1', 'Toulouse', 'Stadium de Toulouse', 33150, 77, '#644c9e', '#ffffff', 1970, { hasBTeam: true, bTeamId: 'fr-toulouse-b' }),
  mkFrClub('fr-nantes', 'FC Nantes', 'Nantes', 'fr_ligue_1', 'Nantes', 'Stade de la Beaujoire', 35322, 77, '#ffe000', '#009944', 1943, { hasBTeam: true, bTeamId: 'fr-nantes-b' }),
  mkFrClub('fr-auxerre', 'AJ Auxerre', 'Auxerre', 'fr_ligue_1', 'Auxerre', 'Stade de l\'Abbé-Deschamps', 18541, 76, '#0055a4', '#ffffff', 1905, { hasBTeam: true, bTeamId: 'fr-auxerre-b' }),
  mkFrClub('fr-angers', 'Angers SCO', 'Angers', 'fr_ligue_1', 'Angers', 'Stade Raymond-Kopa', 19800, 75, '#0f172a', '#ffffff', 1919),
  mkFrClub('fr-le-havre', 'Le Havre AC', 'Le Havre', 'fr_ligue_1', 'Le Havre', 'Stade Océane', 25178, 75, '#6cb4ee', '#00205b', 1872),
  mkFrClub('fr-paris-fc', 'Paris FC', 'Paris FC', 'fr_ligue_1', 'Paris', 'Stade Charléty', 19151, 76, '#002b5c', '#ffffff', 1969),
  mkFrClub('fr-lorient', 'FC Lorient', 'Lorient', 'fr_ligue_1', 'Lorient', 'Stade du Moustoir', 18110, 75, '#f26522', '#000000', 1926),
  mkFrClub('fr-metz', 'FC Metz', 'Metz', 'fr_ligue_1', 'Metz', 'Stade Saint-Symphorien', 28786, 75, '#800020', '#ffffff', 1932),

  // ==================== LIGUE 2 (18 KLUB) ====================
  mkFrClub('fr-reims', 'Stade de Reims', 'Reims', 'fr_ligue_2', 'Reims', 'Stade Auguste-Delaune', 21029, 74, '#d71920', '#ffffff', 1911),
  mkFrClub('fr-saint-etienne', 'AS Saint-Étienne', 'Saint-Étienne', 'fr_ligue_2', 'Saint-Étienne', 'Stade Geoffroy-Guichard', 41965, 74, '#008751', '#ffffff', 1919),
  mkFrClub('fr-montpellier', 'Montpellier HSC', 'Montpellier', 'fr_ligue_2', 'Montpellier', 'Stade de la Mosson', 22000, 73, '#003a70', '#f37021', 1919),
  mkFrClub('fr-guingamp', 'EA Guingamp', 'Guingamp', 'fr_ligue_2', 'Guingamp', 'Stade de Roudourou', 19060, 70, '#e30613', '#000000', 1912),
  mkFrClub('fr-dunkerque', 'USL Dunkerque', 'Dunkerque', 'fr_ligue_2', 'Dunkerque', 'Stade Marcel-Tribut', 4933, 70, '#0072ce', '#ffffff', 1909),
  mkFrClub('fr-laval', 'Stade Lavallois', 'Laval', 'fr_ligue_2', 'Laval', 'Stade Francis-Le Basser', 11107, 69, '#f36f21', '#000000', 1902),
  mkFrClub('fr-annecy', 'FC Annecy', 'Annecy', 'fr_ligue_2', 'Annecy', 'Parc des Sports', 15714, 69, '#e30613', '#ffffff', 1927),
  mkFrClub('fr-pau', 'Pau FC', 'Pau', 'fr_ligue_2', 'Pau', 'Nouste Camp', 4031, 68, '#ffdd00', '#004f9f', 1920),
  mkFrClub('fr-grenoble', 'Grenoble Foot 38', 'Grenoble', 'fr_ligue_2', 'Grenoble', 'Stade des Alpes', 20068, 69, '#004f9f', '#ffffff', 1997),
  mkFrClub('fr-bastia', 'SC Bastia', 'Bastia', 'fr_ligue_2', 'Bastia', 'Stade Armand-Cesari', 16048, 69, '#0055a4', '#ffffff', 1905),
  mkFrClub('fr-amiens', 'Amiens SC', 'Amiens', 'fr_ligue_2', 'Amiens', 'Stade de la Licorne', 12999, 69, '#ffffff', '#0f172a', 1901),
  mkFrClub('fr-troyes', 'ESTAC Troyes', 'Troyes', 'fr_ligue_2', 'Troyes', 'Stade de l\'Aube', 20400, 69, '#0055a4', '#ffffff', 1986),
  mkFrClub('fr-rodez', 'Rodez AF', 'Rodez', 'fr_ligue_2', 'Rodez', 'Stade Paul-Lignon', 6800, 68, '#e30613', '#ffed00', 1929),
  mkFrClub('fr-red-star', 'Red Star FC', 'Red Star', 'fr_ligue_2', 'Saint-Ouen', 'Stade Bauer', 10000, 68, '#00843d', '#ffffff', 1897),
  mkFrClub('fr-clermont', 'Clermont Foot 63', 'Clermont', 'fr_ligue_2', 'Clermont-Ferrand', 'Stade Gabriel-Montpied', 11980, 69, '#a6192e', '#00205b', 1990),
  mkFrClub('fr-nancy', 'AS Nancy-Lorraine', 'Nancy', 'fr_ligue_2', 'Tomblaine', 'Stade Marcel-Picot', 20087, 68, '#e30613', '#ffffff', 1967),
  mkFrClub('fr-le-mans', 'Le Mans FC', 'Le Mans', 'fr_ligue_2', 'Le Mans', 'Stade Marie-Marvingt', 25064, 68, '#e30613', '#ffed00', 1985),
  mkFrClub('fr-boulogne', 'US Boulogne CO', 'Boulogne', 'fr_ligue_2', 'Boulogne-sur-Mer', 'Stade de la Libération', 9534, 67, '#e30613', '#000000', 1898),

  // ==================== LIGUE 3 / NATIONAL (18 KLUB) ====================
  mkFrClub('fr-caen', 'SM Caen', 'Caen', 'fr_ligue_3', 'Caen', 'Stade Michel-d\'Ornano', 20300, 66, '#003a70', '#e30613', 1913),
  mkFrClub('fr-martigues', 'FC Martigues', 'Martigues', 'fr_ligue_3', 'Martigues', 'Stade Francis-Turcan', 11500, 63, '#ffdd00', '#e30613', 1921),
  mkFrClub('fr-valenciennes', 'Valenciennes FC', 'Valenciennes', 'fr_ligue_3', 'Valenciennes', 'Stade du Hainaut', 25172, 64, '#e30613', '#ffffff', 1913),
  mkFrClub('fr-sochaux', 'FC Sochaux-Montbéliard', 'Sochaux', 'fr_ligue_3', 'Montbéliard', 'Stade Auguste-Bonal', 20005, 65, '#ffdd00', '#003399', 1928),
  mkFrClub('fr-dijon', 'Dijon FCO', 'Dijon', 'fr_ligue_3', 'Dijon', 'Stade Gaston-Gérard', 15459, 64, '#e30613', '#000000', 1998),
  mkFrClub('fr-orleans', 'US Orléans', 'Orléans', 'fr_ligue_3', 'Orléans', 'Stade de la Source', 7533, 62, '#ffdd00', '#e30613', 1976),
  mkFrClub('fr-quevilly', 'Quevilly-Rouen Métropole', 'QRM', 'fr_ligue_3', 'Le Petit-Quevilly', 'Stade Robert-Diochon', 8372, 62, '#e30613', '#ffdd00', 1902),
  mkFrClub('fr-versailles', 'FC Versailles 78', 'Versailles', 'fr_ligue_3', 'Versailles', 'Stade Montbauron', 7545, 61, '#003399', '#ffffff', 1989),
  mkFrClub('fr-aubagne', 'Aubagne FC', 'Aubagne', 'fr_ligue_3', 'Aubagne', 'Stade de Lattre-de-Tassigny', 1500, 60, '#ffdd00', '#003399', 1989),
  mkFrClub('fr-bourg', 'Bourg-en-Bresse Péronnas', 'Bourg', 'fr_ligue_3', 'Bourg-en-Bresse', 'Stade Marcel-Verchère', 8840, 60, '#0055a4', '#ffffff', 1942),
  mkFrClub('fr-paris-13', 'Paris 13 Atletico', 'Paris 13', 'fr_ligue_3', 'Paris', 'Stade Pelé', 1500, 59, '#000000', '#00843d', 1968),
  mkFrClub('fr-concarneau', 'US Concarneau', 'Concarneau', 'fr_ligue_3', 'Concarneau', 'Stade Guy-Piriou', 5800, 61, '#004f9f', '#ffffff', 1911),
  mkFrClub('fr-villefranche', 'FC Villefranche Beaujolais', 'Villefranche', 'fr_ligue_3', 'Villefranche-sur-Saône', 'Stade Armand-Chouffet', 3500, 60, '#004f9f', '#ffffff', 1927),
  mkFrClub('fr-chateauroux', 'LB Châteauroux', 'Châteauroux', 'fr_ligue_3', 'Châteauroux', 'Stade Gaston-Petit', 17072, 61, '#003a70', '#e30613', 1883),
  mkFrClub('fr-rouen', 'FC Rouen 1899', 'Rouen', 'fr_ligue_3', 'Rouen', 'Stade Robert-Diochon', 8372, 61, '#e30613', '#ffffff', 1899),
  mkFrClub('fr-nimes', 'Nîmes Olympique', 'Nîmes', 'fr_ligue_3', 'Nîmes', 'Stade des Antonins', 8033, 62, '#e30613', '#ffffff', 1937),
  mkFrClub('fr-saint-brieuc', 'Stade Briochin', 'Saint-Brieuc', 'fr_ligue_3', 'Saint-Brieuc', 'Stade Fred-Aubert', 10600, 59, '#ffdd00', '#003399', 1904),
  mkFrClub('fr-fleury', 'FC Fleury 91', 'Fleury', 'fr_ligue_3', 'Fleury-Mérogis', 'Stade Walter-Felder', 1500, 59, '#e30613', '#000000', 1968),

  // ==================== CHAMPIONNAT NATIONAL 1 — GRUP A (16 KLUB, SEMI-PRO) ====================
  mkFrClub('fr-avranches', 'US Avranches', 'Avranches', 'fr_national_1', 'Avranches', 'Stade René-Fenouillère', 2650, 56, '#004f9f', '#ffffff', 1897, { group: 'Grup A' }),
  mkFrClub('fr-granville', 'US Granville', 'Granville', 'fr_national_1', 'Granville', 'Stade Louis-Dior', 3200, 53, '#004f9f', '#ffffff', 1918, { group: 'Grup A' }),
  mkFrClub('fr-saint-malo', 'US Saint-Malo', 'Saint-Malo', 'fr_national_1', 'Saint-Malo', 'Stade de Marville', 2500, 55, '#ffdd00', '#000000', 1902, { group: 'Grup A' }),
  mkFrClub('fr-chateaubriant', 'Voltigeurs de Châteaubriant', 'Châteaubriant', 'fr_national_1', 'Châteaubriant', 'Stade de la Ville-en-Bois', 3000, 53, '#000000', '#ffffff', 1907, { group: 'Grup A' }),
  mkFrClub('fr-les-herbiers', 'Les Herbiers VF', 'Les Herbiers', 'fr_national_1', 'Les Herbiers', 'Stade Massabielle', 5000, 55, '#e30613', '#000000', 1919, { group: 'Grup A' }),
  mkFrClub('fr-la-roche', 'La Roche VF', 'La Roche', 'fr_national_1', 'La Roche-sur-Yon', 'Stade Henri-Desgrange', 9000, 54, '#e30613', '#ffffff', 1947, { group: 'Grup A' }),
  mkFrClub('fr-bordeaux', 'FC Girondins de Bordeaux', 'Bordeaux', 'fr_national_1', 'Bordeaux', 'Matmut Atlantique', 42115, 58, '#001b49', '#ffffff', 1881, { group: 'Grup A' }),
  mkFrClub('fr-blois', 'Blois Foot 41', 'Blois', 'fr_national_1', 'Blois', 'Stade des Allées Jean-Leroi', 5000, 52, '#ffdd00', '#003399', 1995, { group: 'Grup A' }),
  mkFrClub('fr-bourges', 'Bourges Foot 18', 'Bourges', 'fr_national_1', 'Bourges', 'Stade Jacques-Rimbault', 7500, 53, '#e30613', '#ffffff', 2021, { group: 'Grup A' }),
  mkFrClub('fr-saumur', 'Olympique Saumur FC', 'Saumur', 'fr_national_1', 'Saumur', 'Stade des Rives du Thouet', 3000, 52, '#004f9f', '#ffffff', 2000, { group: 'Grup A' }),
  mkFrClub('fr-dinan-lehon', 'Dinan Léhon FC', 'Dinan', 'fr_national_1', 'Dinan', 'Stade du Clos Gastel', 2000, 52, '#e30613', '#ffdd00', 2003, { group: 'Grup A' }),
  mkFrClub('fr-locmine', 'Saint-Colomban Locminé', 'Locminé', 'fr_national_1', 'Locminé', 'Stade du Pigeon-Blanc', 2000, 51, '#00843d', '#ffffff', 1947, { group: 'Grup A' }),
  mkFrClub('fr-rennes-b', 'Stade Rennais B', 'Rennes B', 'fr_national_1', 'Rennes', 'La Piverdière', 1500, 54, '#d81920', '#000000', 1901, { group: 'Grup A', isReserveTeam: true, parentClubId: 'fr-rennes' }),
  mkFrClub('fr-nantes-b', 'FC Nantes B', 'Nantes B', 'fr_national_1', 'Nantes', 'Stade Marcel-Saupin', 1880, 53, '#ffe000', '#009944', 1943, { group: 'Grup A', isReserveTeam: true, parentClubId: 'fr-nantes' }),
  mkFrClub('fr-psg-b', 'Paris Saint-Germain B', 'PSG B', 'fr_national_1', 'Poissy', 'Campus PSG', 2000, 55, '#004170', '#da291c', 1970, { group: 'Grup A', isReserveTeam: true, parentClubId: 'fr-psg' }),
  mkFrClub('fr-lille-b', 'LOSC Lille B', 'Lille B', 'fr_national_1', 'Camphin-en-Pévèle', 'Domaine de Luchin', 1500, 54, '#e01e13', '#1e2c52', 1944, { group: 'Grup A', isReserveTeam: true, parentClubId: 'fr-lille' }),

  // ==================== CHAMPIONNAT NATIONAL 1 — GRUP B (16 KLUB, SEMI-PRO) ====================
  mkFrClub('fr-epinal', 'SAS Épinal', 'Épinal', 'fr_national_1', 'Épinal', 'Stade de la Colombière', 7200, 56, '#ffdd00', '#003399', 1941, { group: 'Grup B' }),
  mkFrClub('fr-chambly', 'FC Chambly Oise', 'Chambly', 'fr_national_1', 'Chambly', 'Stade Walter-Luzi', 4500, 55, '#003399', '#000000', 1989, { group: 'Grup B' }),
  mkFrClub('fr-beauvais', 'AS Beauvais Oise', 'Beauvais', 'fr_national_1', 'Beauvais', 'Stade Pierre-Brisson', 10178, 55, '#e30613', '#ffffff', 1945, { group: 'Grup B' }),
  mkFrClub('fr-creteil', 'US Créteil-Lusitanos', 'Créteil', 'fr_national_1', 'Créteil', 'Stade Dominique-Duvauchelle', 12150, 56, '#004f9f', '#ffdd00', 1936, { group: 'Grup B' }),
  mkFrClub('fr-bobigny', 'FC 93 Bobigny', 'Bobigny', 'fr_national_1', 'Bobigny', 'Stade Auguste-Delaune', 2500, 54, '#000000', '#ffffff', 2013, { group: 'Grup B' }),
  mkFrClub('fr-thionville', 'US Thionville Lusitanos', 'Thionville', 'fr_national_1', 'Thionville', 'Stade de Guentrange', 3000, 53, '#004f9f', '#ffffff', 1905, { group: 'Grup B' }),
  mkFrClub('fr-biesheim', 'ASC Biesheim', 'Biesheim', 'fr_national_1', 'Biesheim', 'Stade Municipal de Biesheim', 2000, 52, '#004f9f', '#ffffff', 1968, { group: 'Grup B' }),
  mkFrClub('fr-haguenau', 'FCSR Haguenau', 'Haguenau', 'fr_national_1', 'Haguenau', 'Parc des Sports', 7000, 52, '#e30613', '#ffffff', 1987, { group: 'Grup B' }),
  mkFrClub('fr-colmar', 'SR Colmar', 'Colmar', 'fr_national_1', 'Colmar', 'Colmar Stadium', 2300, 53, '#00843d', '#ffffff', 1920, { group: 'Grup B' }),
  mkFrClub('fr-feurs', 'US Feignies-Aulnoye', 'Feignies', 'fr_national_1', 'Feignies', 'Complexe Didier-Eloy', 1500, 52, '#00843d', '#ffffff', 1951, { group: 'Grup B' }),
  mkFrClub('fr-furiani', 'AS Furiani-Agliani', 'Furiani', 'fr_national_1', 'Furiani', 'Stade Erbajolo', 2000, 53, '#00843d', '#ffffff', 1987, { group: 'Grup B' }),
  mkFrClub('fr-wasquehal', 'Wasquehal Football', 'Wasquehal', 'fr_national_1', 'Wasquehal', 'Stade Lucien-Montagne', 500, 51, '#ffdd00', '#000000', 1924, { group: 'Grup B' }),
  mkFrClub('fr-lens-b', 'RC Lens B', 'Lens B', 'fr_national_1', 'Avion', 'Stade François-Blin', 5228, 53, '#ec1c24', '#ffed00', 1906, { group: 'Grup B', isReserveTeam: true, parentClubId: 'fr-lens' }),
  mkFrClub('fr-strasbourg-b', 'RC Strasbourg B', 'Strasbourg B', 'fr_national_1', 'Strasbourg', 'Parc des Sports Molsheim', 2000, 53, '#009fe3', '#ffffff', 1906, { group: 'Grup B', isReserveTeam: true, parentClubId: 'fr-strasbourg' }),
  mkFrClub('fr-auxerre-b', 'AJ Auxerre B', 'Auxerre B', 'fr_national_1', 'Auxerre', 'Stade Abbé-Deschamps B', 2000, 53, '#0055a4', '#ffffff', 1905, { group: 'Grup B', isReserveTeam: true, parentClubId: 'fr-auxerre' }),
  mkFrClub('fr-chantilly', 'US Chantilly', 'Chantilly', 'fr_national_1', 'Chantilly', 'Stade des Bourgognes', 2000, 51, '#004f9f', '#ffffff', 1902, { group: 'Grup B' }),

  // ==================== CHAMPIONNAT NATIONAL 1 — GRUP C (17 KLUB, SEMI-PRO) ====================
  mkFrClub('fr-goal', 'GOAL FC', 'GOAL FC', 'fr_national_1', 'Chasselay', 'Stade Ludovic-Giuly', 5000, 56, '#d4af37', '#000000', 2000, { group: 'Grup C' }),
  mkFrClub('fr-marignane', 'Marignane Gignac Côte Bleue', 'Marignane', 'fr_national_1', 'Marignane', 'Stade Saint-Exupéry', 1500, 55, '#004f9f', '#ffffff', 1924, { group: 'Grup C' }),
  mkFrClub('fr-frejus', 'Étoile Fréjus Saint-Raphaël', 'Fréjus', 'fr_national_1', 'Saint-Raphaël', 'Stade Louis-Hon', 3000, 55, '#e30613', '#004f9f', 2009, { group: 'Grup C' }),
  mkFrClub('fr-hyeres', 'Hyères FC', 'Hyères', 'fr_national_1', 'Hyères', 'Stade Perruc', 1820, 54, '#ffdd00', '#000000', 1912, { group: 'Grup C' }),
  mkFrClub('fr-cannes', 'AS Cannes', 'Cannes', 'fr_national_1', 'Cannes', 'Stade Pierre-de-Coubertin', 9819, 57, '#e30613', '#ffffff', 1902, { group: 'Grup C' }),
  mkFrClub('fr-toulon', 'SC Toulon', 'Toulon', 'fr_national_1', 'Toulon', 'Stade de Bon Rencontre', 8200, 56, '#ffdd00', '#003399', 1944, { group: 'Grup C' }),
  mkFrClub('fr-grasse', 'RC Pays de Grasse', 'Grasse', 'fr_national_1', 'Grasse', 'Stade de la Paoute', 3500, 54, '#e30613', '#004f9f', 1959, { group: 'Grup C' }),
  mkFrClub('fr-andrezieux', 'Andrézieux-Bouthéon FC', 'Andrézieux', 'fr_national_1', 'Andrézieux-Bouthéon', 'Envol Stadium', 5000, 54, '#e30613', '#004f9f', 1947, { group: 'Grup C' }),
  mkFrClub('fr-le-puy', 'Le Puy Foot 43', 'Le Puy', 'fr_national_1', 'Le Puy-en-Velay', 'Stade Charles-Massot', 4800, 56, '#6cb4ee', '#ffffff', 1903, { group: 'Grup C' }),
  mkFrClub('fr-bergerac', 'Bergerac Périgord FC', 'Bergerac', 'fr_national_1', 'Bergerac', 'Stade de Campréal', 2500, 54, '#e30613', '#004f9f', 1916, { group: 'Grup C' }),
  mkFrClub('fr-angouleme', 'Angoulême Charente FC', 'Angoulême', 'fr_national_1', 'Angoulême', 'Stade Camille-Lebon', 6500, 53, '#004f9f', '#ffffff', 1920, { group: 'Grup C' }),
  mkFrClub('fr-saint-priest', 'AS Saint-Priest', 'Saint-Priest', 'fr_national_1', 'Saint-Priest', 'Stade Jacques-Joly', 2000, 53, '#ffdd00', '#e30613', 1945, { group: 'Grup C' }),
  mkFrClub('fr-lyon-b', 'Olympique Lyonnais B', 'Lyon B', 'fr_national_1', 'Meyzieu', 'GOLTC', 1500, 55, '#14387f', '#da291c', 1950, { group: 'Grup C', isReserveTeam: true, parentClubId: 'fr-lyon' }),
  mkFrClub('fr-monaco-b', 'AS Monaco B', 'Monaco B', 'fr_national_1', 'La Turbie', 'Centre de Performance', 1500, 54, '#e2011b', '#ffffff', 1924, { group: 'Grup C', isReserveTeam: true, parentClubId: 'fr-monaco' }),
  mkFrClub('fr-marseille-b', 'Olympique de Marseille B', 'OM B', 'fr_national_1', 'Marseille', 'OM Campus', 1500, 54, '#2faee0', '#ffffff', 1899, { group: 'Grup C', isReserveTeam: true, parentClubId: 'fr-marseille' }),
  mkFrClub('fr-nice-b', 'OGC Nice B', 'Nice B', 'fr_national_1', 'Nice', 'Centre OGC Nice', 1500, 53, '#cc0000', '#000000', 1904, { group: 'Grup C', isReserveTeam: true, parentClubId: 'fr-nice' }),
  mkFrClub('fr-toulouse-b', 'Toulouse FC B', 'Toulouse B', 'fr_national_1', 'Toulouse', 'Stade Annexe Toulouse', 1500, 53, '#644c9e', '#ffffff', 1970, { group: 'Grup C', isReserveTeam: true, parentClubId: 'fr-toulouse' }),
]

// Cadangan rotasi degradasi dari Championnat National 1 (Tier 4 -> Tier 5)
export const FRENCH_N1_RESERVE_POOL: Club[] = [
  mkFrClub('fr-poitiers', 'Stade Poitevin FC', 'Poitiers', 'fr_national_1', 'Poitiers', 'Stade Michel-Amand', 12000, 51, '#000000', '#ffffff', 1921, { group: 'Grup A' }),
  mkFrClub('fr-vannes', 'Vannes OC', 'Vannes', 'fr_national_1', 'Vannes', 'Stade de la Rabine', 9500, 52, '#000000', '#ffffff', 1998, { group: 'Grup A' }),
  mkFrClub('fr-belfort', 'ASM Belfort', 'Belfort', 'fr_national_1', 'Belfort', 'Stade Roger-Serzian', 5500, 52, '#e30613', '#004f9f', 1947, { group: 'Grup B' }),
  mkFrClub('fr-sedan', 'CS Sedan Ardennes', 'Sedan', 'fr_national_1', 'Sedan', 'Stade Louis-Dugauguez', 24389, 53, '#00843d', '#e30613', 1919, { group: 'Grup B' }),
  mkFrClub('fr-istres', 'Istres FC', 'Istres', 'fr_national_1', 'Istres', 'Stade Parsemain', 17170, 52, '#644c9e', '#000000', 1920, { group: 'Grup C' }),
  mkFrClub('fr-jura-sud', 'Jura Sud Foot', 'Jura Sud', 'fr_national_1', 'Moirans-en-Montagne', 'Stade Municipal de Moirans', 2000, 51, '#00843d', '#ffffff', 1991, { group: 'Grup C' }),
]

// ==================== CHAMPIONNAT NATIONAL U19 (56 TIM = 4 GRUP x 14 TIM) ====================
export interface FrenchU19TeamConfig {
  id: string
  parentClubId?: string
  name: string
  shortName: string
  group: FrenchU19GroupKey
  city: string
  primaryColor: string
  secondaryColor: string
  reputation: number
}

export const FRENCH_U19_TEAMS_CONFIG: FrenchU19TeamConfig[] = [
  // GRUP A (14 TIM)
  { id: 'fr-psg-u19', parentClubId: 'fr-psg', name: 'Paris Saint-Germain U19', shortName: 'PSG U19', group: 'Grup A', city: 'Paris', primaryColor: '#004170', secondaryColor: '#da291c', reputation: 86 },
  { id: 'fr-lille-u19', parentClubId: 'fr-lille', name: 'LOSC Lille U19', shortName: 'LIL U19', group: 'Grup A', city: 'Lille', primaryColor: '#e01e13', secondaryColor: '#1e2c52', reputation: 82 },
  { id: 'fr-lens-u19', parentClubId: 'fr-lens', name: 'RC Lens U19', shortName: 'LEN U19', group: 'Grup A', city: 'Lens', primaryColor: '#ec1c24', secondaryColor: '#ffed00', reputation: 80 },
  { id: 'fr-le-havre-u19', parentClubId: 'fr-le-havre', name: 'Le Havre AC U19', shortName: 'HAC U19', group: 'Grup A', city: 'Le Havre', primaryColor: '#6cb4ee', secondaryColor: '#00205b', reputation: 79 },
  { id: 'fr-amiens-u19', parentClubId: 'fr-amiens', name: 'Amiens SC U19', shortName: 'AMI U19', group: 'Grup A', city: 'Amiens', primaryColor: '#ffffff', secondaryColor: '#0f172a', reputation: 75 },
  { id: 'fr-valenciennes-u19', parentClubId: 'fr-valenciennes', name: 'Valenciennes FC U19', shortName: 'VAL U19', group: 'Grup A', city: 'Valenciennes', primaryColor: '#e30613', secondaryColor: '#ffffff', reputation: 74 },
  { id: 'fr-dunkerque-u19', parentClubId: 'fr-dunkerque', name: 'USL Dunkerque U19', shortName: 'DNK U19', group: 'Grup A', city: 'Dunkerque', primaryColor: '#0072ce', secondaryColor: '#ffffff', reputation: 72 },
  { id: 'fr-caen-u19', parentClubId: 'fr-caen', name: 'SM Caen U19', shortName: 'CAE U19', group: 'Grup A', city: 'Caen', primaryColor: '#003a70', secondaryColor: '#e30613', reputation: 75 },
  { id: 'fr-quevilly-u19', parentClubId: 'fr-quevilly', name: 'Quevilly-Rouen U19', shortName: 'QRM U19', group: 'Grup A', city: 'Le Petit-Quevilly', primaryColor: '#e30613', secondaryColor: '#ffdd00', reputation: 71 },
  { id: 'fr-paris-fc-u19', parentClubId: 'fr-paris-fc', name: 'Paris FC U19', shortName: 'PFC U19', group: 'Grup A', city: 'Paris', primaryColor: '#002b5c', secondaryColor: '#ffffff', reputation: 76 },
  { id: 'fr-chambly-u19', parentClubId: 'fr-chambly', name: 'FC Chambly U19', shortName: 'CHB U19', group: 'Grup A', city: 'Chambly', primaryColor: '#003399', secondaryColor: '#000000', reputation: 68 },
  { id: 'fr-creteil-u19', parentClubId: 'fr-creteil', name: 'US Créteil U19', shortName: 'CRE U19', group: 'Grup A', city: 'Créteil', primaryColor: '#004f9f', secondaryColor: '#ffdd00', reputation: 69 },
  { id: 'fr-racing-cfo-u19', name: 'Racing Club de France U19', shortName: 'RCF U19', group: 'Grup A', city: 'Colombes', primaryColor: '#6cb4ee', secondaryColor: '#ffffff', reputation: 70 },
  { id: 'fr-montfermeil-u19', name: 'FC Montfermeil U19', shortName: 'MTF U19', group: 'Grup A', city: 'Montfermeil', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 68 },

  // GRUP B (14 TIM)
  { id: 'fr-lyon-u19', parentClubId: 'fr-lyon', name: 'Olympique Lyonnais U19', shortName: 'OL U19', group: 'Grup B', city: 'Lyon', primaryColor: '#14387f', secondaryColor: '#da291c', reputation: 85 },
  { id: 'fr-strasbourg-u19', parentClubId: 'fr-strasbourg', name: 'RC Strasbourg U19', shortName: 'RCS U19', group: 'Grup B', city: 'Strasbourg', primaryColor: '#009fe3', secondaryColor: '#ffffff', reputation: 79 },
  { id: 'fr-reims-u19', parentClubId: 'fr-reims', name: 'Stade de Reims U19', shortName: 'SDR U19', group: 'Grup B', city: 'Reims', primaryColor: '#d71920', secondaryColor: '#ffffff', reputation: 78 },
  { id: 'fr-auxerre-u19', parentClubId: 'fr-auxerre', name: 'AJ Auxerre U19', shortName: 'AJA U19', group: 'Grup B', city: 'Auxerre', primaryColor: '#0055a4', secondaryColor: '#ffffff', reputation: 79 },
  { id: 'fr-metz-u19', parentClubId: 'fr-metz', name: 'FC Metz U19', shortName: 'MET U19', group: 'Grup B', city: 'Metz', primaryColor: '#800020', secondaryColor: '#ffffff', reputation: 78 },
  { id: 'fr-troyes-u19', parentClubId: 'fr-troyes', name: 'ESTAC Troyes U19', shortName: 'TRO U19', group: 'Grup B', city: 'Troyes', primaryColor: '#0055a4', secondaryColor: '#ffffff', reputation: 75 },
  { id: 'fr-sochaux-u19', parentClubId: 'fr-sochaux', name: 'FC Sochaux U19', shortName: 'SOC U19', group: 'Grup B', city: 'Montbéliard', primaryColor: '#ffdd00', secondaryColor: '#003399', reputation: 76 },
  { id: 'fr-dijon-u19', parentClubId: 'fr-dijon', name: 'Dijon FCO U19', shortName: 'DIJ U19', group: 'Grup B', city: 'Dijon', primaryColor: '#e30613', secondaryColor: '#000000', reputation: 74 },
  { id: 'fr-nancy-u19', parentClubId: 'fr-nancy', name: 'AS Nancy-Lorraine U19', shortName: 'NAN U19', group: 'Grup B', city: 'Nancy', primaryColor: '#e30613', secondaryColor: '#ffffff', reputation: 74 },
  { id: 'fr-clermont-u19', parentClubId: 'fr-clermont', name: 'Clermont Foot U19', shortName: 'CF63 U19', group: 'Grup B', city: 'Clermont-Ferrand', primaryColor: '#a6192e', secondaryColor: '#00205b', reputation: 73 },
  { id: 'fr-paris-13-u19', parentClubId: 'fr-paris-13', name: 'Paris 13 Atletico U19', shortName: 'P13 U19', group: 'Grup B', city: 'Paris', primaryColor: '#000000', secondaryColor: '#00843d', reputation: 68 },
  { id: 'fr-bobigny-u19', parentClubId: 'fr-bobigny', name: 'FC 93 Bobigny U19', shortName: 'BOB U19', group: 'Grup B', city: 'Bobigny', primaryColor: '#000000', secondaryColor: '#ffffff', reputation: 68 },
  { id: 'fr-mulhouse-u19', name: 'FC Mulhouse U19', shortName: 'MUL U19', group: 'Grup B', city: 'Mulhouse', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 67 },
  { id: 'fr-torcy-u19', name: 'US Torcy U19', shortName: 'TOR U19', group: 'Grup B', city: 'Torcy', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 67 },

  // GRUP C (14 TIM)
  { id: 'fr-rennes-u19', parentClubId: 'fr-rennes', name: 'Stade Rennais U19', shortName: 'REN U19', group: 'Grup C', city: 'Rennes', primaryColor: '#d81920', secondaryColor: '#000000', reputation: 83 },
  { id: 'fr-nantes-u19', parentClubId: 'fr-nantes', name: 'FC Nantes U19', shortName: 'FCN U19', group: 'Grup C', city: 'Nantes', primaryColor: '#ffe000', secondaryColor: '#009944', reputation: 82 },
  { id: 'fr-brest-u19', parentClubId: 'fr-brest', name: 'Stade Brestois U19', shortName: 'BRE U19', group: 'Grup C', city: 'Brest', primaryColor: '#e2001a', secondaryColor: '#ffffff', reputation: 77 },
  { id: 'fr-angers-u19', parentClubId: 'fr-angers', name: 'Angers SCO U19', shortName: 'ANG U19', group: 'Grup C', city: 'Angers', primaryColor: '#0f172a', secondaryColor: '#ffffff', reputation: 77 },
  { id: 'fr-lorient-u19', parentClubId: 'fr-lorient', name: 'FC Lorient U19', shortName: 'LOR U19', group: 'Grup C', city: 'Lorient', primaryColor: '#f26522', secondaryColor: '#000000', reputation: 77 },
  { id: 'fr-guingamp-u19', parentClubId: 'fr-guingamp', name: 'EA Guingamp U19', shortName: 'EAG U19', group: 'Grup C', city: 'Guingamp', primaryColor: '#e30613', secondaryColor: '#000000', reputation: 75 },
  { id: 'fr-laval-u19', parentClubId: 'fr-laval', name: 'Stade Lavallois U19', shortName: 'LAV U19', group: 'Grup C', city: 'Laval', primaryColor: '#f36f21', secondaryColor: '#000000', reputation: 73 },
  { id: 'fr-le-mans-u19', parentClubId: 'fr-le-mans', name: 'Le Mans FC U19', shortName: 'LEM U19', group: 'Grup C', city: 'Le Mans', primaryColor: '#e30613', secondaryColor: '#ffed00', reputation: 73 },
  { id: 'fr-orleans-u19', parentClubId: 'fr-orleans', name: 'US Orléans U19', shortName: 'ORL U19', group: 'Grup C', city: 'Orléans', primaryColor: '#ffdd00', secondaryColor: '#e30613', reputation: 72 },
  { id: 'fr-concarneau-u19', parentClubId: 'fr-concarneau', name: 'US Concarneau U19', shortName: 'CON U19', group: 'Grup C', city: 'Concarneau', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 70 },
  { id: 'fr-avranches-u19', parentClubId: 'fr-avranches', name: 'US Avranches U19', shortName: 'AVR U19', group: 'Grup C', city: 'Avranches', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 68 },
  { id: 'fr-tours-u19', name: 'Tours FC U19', shortName: 'TRS U19', group: 'Grup C', city: 'Tours', primaryColor: '#6cb4ee', secondaryColor: '#000000', reputation: 69 },
  { id: 'fr-vertou-u19', name: 'USSA Vertou U19', shortName: 'VER U19', group: 'Grup C', city: 'Vertou', primaryColor: '#e30613', secondaryColor: '#ffffff', reputation: 67 },
  { id: 'fr-beaucouze-u19', name: 'SC Beaucouzé U19', shortName: 'BCZ U19', group: 'Grup C', city: 'Beaucouzé', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 66 },

  // GRUP D (14 TIM)
  { id: 'fr-monaco-u19', parentClubId: 'fr-monaco', name: 'AS Monaco U19', shortName: 'ASM U19', group: 'Grup D', city: 'Monaco', primaryColor: '#e2011b', secondaryColor: '#ffffff', reputation: 84 },
  { id: 'fr-marseille-u19', parentClubId: 'fr-marseille', name: 'Olympique de Marseille U19', shortName: 'OM U19', group: 'Grup D', city: 'Marseille', primaryColor: '#2faee0', secondaryColor: '#ffffff', reputation: 82 },
  { id: 'fr-nice-u19', parentClubId: 'fr-nice', name: 'OGC Nice U19', shortName: 'OGCN U19', group: 'Grup D', city: 'Nice', primaryColor: '#cc0000', secondaryColor: '#000000', reputation: 79 },
  { id: 'fr-toulouse-u19', parentClubId: 'fr-toulouse', name: 'Toulouse FC U19', shortName: 'TFC U19', group: 'Grup D', city: 'Toulouse', primaryColor: '#644c9e', secondaryColor: '#ffffff', reputation: 79 },
  { id: 'fr-saint-etienne-u19', parentClubId: 'fr-saint-etienne', name: 'AS Saint-Étienne U19', shortName: 'ASSE U19', group: 'Grup D', city: 'Saint-Étienne', primaryColor: '#008751', secondaryColor: '#ffffff', reputation: 79 },
  { id: 'fr-montpellier-u19', parentClubId: 'fr-montpellier', name: 'Montpellier HSC U19', shortName: 'MHSC U19', group: 'Grup D', city: 'Montpellier', primaryColor: '#003a70', secondaryColor: '#f37021', reputation: 78 },
  { id: 'fr-bastia-u19', parentClubId: 'fr-bastia', name: 'SC Bastia U19', shortName: 'SCB U19', group: 'Grup D', city: 'Bastia', primaryColor: '#0055a4', secondaryColor: '#ffffff', reputation: 73 },
  { id: 'fr-rodez-u19', parentClubId: 'fr-rodez', name: 'Rodez AF U19', shortName: 'RAF U19', group: 'Grup D', city: 'Rodez', primaryColor: '#e30613', secondaryColor: '#ffed00', reputation: 72 },
  { id: 'fr-nimes-u19', parentClubId: 'fr-nimes', name: 'Nîmes Olympique U19', shortName: 'NIM U19', group: 'Grup D', city: 'Nîmes', primaryColor: '#e30613', secondaryColor: '#ffffff', reputation: 72 },
  { id: 'fr-ajaccio-u19', name: 'AC Ajaccio U19', shortName: 'ACA U19', group: 'Grup D', city: 'Ajaccio', primaryColor: '#e30613', secondaryColor: '#ffffff', reputation: 73 },
  { id: 'fr-colomiers-u19', name: 'US Colomiers U19', shortName: 'COL U19', group: 'Grup D', city: 'Colomiers', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 69 },
  { id: 'fr-marignane-u19', parentClubId: 'fr-marignane', name: 'Marignane Gignac U19', shortName: 'MGC U19', group: 'Grup D', city: 'Marignane', primaryColor: '#004f9f', secondaryColor: '#ffffff', reputation: 68 },
  { id: 'fr-air-bel-u19', name: 'SC Air Bel U19', shortName: 'AIR U19', group: 'Grup D', city: 'Marseille', primaryColor: '#e30613', secondaryColor: '#000000', reputation: 68 },
  { id: 'fr-ghisonaccia-u19', name: 'GFC Ajaccio U19', shortName: 'GFCA U19', group: 'Grup D', city: 'Ajaccio', primaryColor: '#004f9f', secondaryColor: '#e30613', reputation: 68 },
]

export const FRENCH_U19_PARENT_IDS = new Set(
  FRENCH_U19_TEAMS_CONFIG.map((t) => t.parentClubId).filter((id): id is string => Boolean(id))
)

export function buildFrenchU19Club(cfg: FrenchU19TeamConfig, parent?: Club): Club {
  if (parent) {
    return {
      ...parent,
      id: cfg.id,
      name: cfg.name,
      shortName: cfg.shortName,
      league: 'fr_national_u19',
      group: cfg.group,
      clubStatus: 'Semi-Pro',
      budgetIdr: 750_000_000,
      wageBudgetWeeklyIdr: 35_000_000,
      wageCapWeeklyIdr: 35_000_000,
      valuationIdr: 3_000_000_000,
      parentClubId: parent.id,
      hasU19Team: false,
      u19TeamId: undefined,
      hasBTeam: false,
      bTeamId: undefined,
      isReserveTeam: false,
    }
  }
  return {
    id: cfg.id,
    name: cfg.name,
    shortName: cfg.shortName,
    logoUrl: `/logos/fr/${cfg.id}.png`,
    league: 'fr_national_u19',
    group: cfg.group,
    city: cfg.city,
    clubStatus: 'Semi-Pro',
    stadium: `Centre Sportif ${cfg.city}`,
    capacity: 2500,
    reputation: cfg.reputation,
    primaryColor: cfg.primaryColor,
    secondaryColor: cfg.secondaryColor,
    managerName: `Entraîneur ${cfg.shortName}`,
    budgetIdr: 600_000_000,
    wageBudgetWeeklyIdr: 25_000_000,
    wageCapWeeklyIdr: 25_000_000,
    valuationIdr: 2_000_000_000,
    fanLoyalty: 60,
    boardConfidence: 75,
    formation: '4-3-3',
    mentality: 'Balanced',
    foundedYear: 1990,
    staffLevel: 2,
    trainingFacilities: 2.5,
    youthAcademy: 3.5,
    trophies: [],
    clubHistory: [],
  }
}
