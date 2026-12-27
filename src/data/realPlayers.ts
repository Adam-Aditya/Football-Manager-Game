import type { PositionCode } from '../types/game'

export interface RealPlayerSeed {
  name: string
  clubId: string | null // null = Free Agent
  position: PositionCode
  role?: string
  age: number
  nationality: string
  overall: number
  marketValueIdr: number
}

// Skema JSON terbuka: Anda dapat menambah/mengubah daftar pemain dunia nyata di sini kapan saja.
export const REAL_PLAYERS_SEED: RealPlayerSeed[] = [
  // PERSIB BANDUNG
  { name: 'Kevin Ray Mendoza', clubId: 'persib', position: 'GK', role: 'Shot Stopper', age: 31, nationality: 'Philippines', overall: 64, marketValueIdr: 4_500_000_000 },
  { name: 'Nick Kuipers', clubId: 'persib', position: 'CB', role: 'Stopper', age: 33, nationality: 'Netherlands', overall: 65, marketValueIdr: 5_200_000_000 },
  { name: 'Gustavo Franca', clubId: 'persib', position: 'CB', role: 'Ball-Playing Defender', age: 29, nationality: 'Brazil', overall: 64, marketValueIdr: 4_800_000_000 },
  { name: 'Edo Febriansyah', clubId: 'persib', position: 'LB', role: 'Wing-Back', age: 28, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_600_000_000 },
  { name: 'Henhen Herdiana', clubId: 'persib', position: 'RB', role: 'Full-Back', age: 30, nationality: 'Indonesia', overall: 60, marketValueIdr: 3_200_000_000 },
  { name: 'Marc Klok', clubId: 'persib', position: 'CM', role: 'Deep-Lying Playmaker', age: 32, nationality: 'Indonesia', overall: 66, marketValueIdr: 6_500_000_000 },
  { name: 'Beckham Putra', clubId: 'persib', position: 'AM', role: 'Advanced Playmaker', age: 24, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_900_000_000 },
  { name: 'Tyronne del Pino', clubId: 'persib', position: 'AM', role: 'Trequartista', age: 34, nationality: 'Spain', overall: 65, marketValueIdr: 4_600_000_000 },
  { name: 'Ciro Alves', clubId: 'persib', position: 'RW', role: 'Inside Forward', age: 36, nationality: 'Brazil', overall: 65, marketValueIdr: 4_200_000_000 },
  { name: 'David da Silva', clubId: 'persib', position: 'ST', role: 'Poacher', age: 36, nationality: 'Brazil', overall: 66, marketValueIdr: 4_400_000_000 },

  // PERSIJA JAKARTA
  { name: 'Andritany Ardhiyasa', clubId: 'persija', position: 'GK', role: 'Shot Stopper', age: 34, nationality: 'Indonesia', overall: 61, marketValueIdr: 2_800_000_000 },
  { name: 'Rizky Ridho', clubId: 'persija', position: 'CB', role: 'Ball-Playing Defender', age: 24, nationality: 'Indonesia', overall: 67, marketValueIdr: 8_800_000_000 },
  { name: 'Ondrej Kudela', clubId: 'persija', position: 'CB', role: 'Covering Defender', age: 38, nationality: 'Czech Republic', overall: 63, marketValueIdr: 2_600_000_000 },
  { name: 'Firza Andika', clubId: 'persija', position: 'LB', role: 'Wing-Back', age: 26, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_500_000_000 },
  { name: 'Rio Fahmi', clubId: 'persija', position: 'RB', role: 'Full-Back', age: 24, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_900_000_000 },
  { name: 'Maciej Gajos', clubId: 'persija', position: 'CM', role: 'Box-to-Box', age: 34, nationality: 'Poland', overall: 64, marketValueIdr: 4_200_000_000 },
  { name: 'Witan Sulaeman', clubId: 'persija', position: 'RW', role: 'Inverted Winger', age: 24, nationality: 'Indonesia', overall: 63, marketValueIdr: 5_200_000_000 },
  { name: 'Ryo Matsumura', clubId: 'persija', position: 'LW', role: 'Inside Forward', age: 31, nationality: 'Japan', overall: 64, marketValueIdr: 5_000_000_000 },
  { name: 'Gustavo Almeida', clubId: 'persija', position: 'ST', role: 'Complete Forward', age: 29, nationality: 'Brazil', overall: 66, marketValueIdr: 6_400_000_000 },

  // BALI UNITED
  { name: 'Adilson Maringa', clubId: 'bali-united', position: 'GK', role: 'Shot Stopper', age: 35, nationality: 'Brazil', overall: 63, marketValueIdr: 3_600_000_000 },
  { name: 'Elias Dolah', clubId: 'bali-united', position: 'CB', role: 'Stopper', age: 32, nationality: 'Thailand', overall: 63, marketValueIdr: 4_200_000_000 },
  { name: 'Ricky Fajrin', clubId: 'bali-united', position: 'LB', role: 'Full-Back', age: 30, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_500_000_000 },
  { name: 'Mitsuru Maruoka', clubId: 'bali-united', position: 'CM', role: 'Mezzala', age: 29, nationality: 'Japan', overall: 63, marketValueIdr: 4_500_000_000 },
  { name: 'Privat Mbarga', clubId: 'bali-united', position: 'RW', role: 'Winger', age: 33, nationality: 'Cambodia', overall: 64, marketValueIdr: 4_600_000_000 },
  { name: 'Everton Nascimento', clubId: 'bali-united', position: 'ST', role: 'Target Man', age: 32, nationality: 'Brazil', overall: 63, marketValueIdr: 4_300_000_000 },

  // PERSEBAYA SURABAYA
  { name: 'Ernando Ari', clubId: 'persebaya', position: 'GK', role: 'Sweeper Keeper', age: 24, nationality: 'Indonesia', overall: 65, marketValueIdr: 6_200_000_000 },
  { name: 'Slavko Damjanovic', clubId: 'persebaya', position: 'CB', role: 'No-Nonsense CB', age: 33, nationality: 'Montenegro', overall: 62, marketValueIdr: 3_800_000_000 },
  { name: 'Francisco Rivera', clubId: 'persebaya', position: 'AM', role: 'Advanced Playmaker', age: 31, nationality: 'Mexico', overall: 66, marketValueIdr: 6_800_000_000 },
  { name: 'Mohammed Rashid', clubId: 'persebaya', position: 'DM', role: 'Box-to-Box', age: 30, nationality: 'Palestine', overall: 63, marketValueIdr: 4_700_000_000 },
  { name: 'Bruno Moreira', clubId: 'persebaya', position: 'LW', role: 'Inside Forward', age: 26, nationality: 'Brazil', overall: 65, marketValueIdr: 6_100_000_000 },
  { name: 'Malik Risaldi', clubId: 'persebaya', position: 'RW', role: 'Winger', age: 29, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_300_000_000 },
  { name: 'Flavio Silva', clubId: 'persebaya', position: 'ST', role: 'Complete Forward', age: 29, nationality: 'Portugal', overall: 64, marketValueIdr: 5_400_000_000 },

  // BORNEO FC SAMARINDA
  { name: 'Nadeo Argawinata', clubId: 'borneo', position: 'GK', role: 'Shot Stopper', age: 28, nationality: 'Indonesia', overall: 64, marketValueIdr: 5_200_000_000 },
  { name: 'Christophe Nduwarugira', clubId: 'borneo', position: 'CB', role: 'Ball-Playing Defender', age: 31, nationality: 'Burundi', overall: 63, marketValueIdr: 4_400_000_000 },
  { name: 'Fajar Fathur Rahman', clubId: 'borneo', position: 'RB', role: 'Wing-Back', age: 23, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_600_000_000 },
  { name: 'Kei Hirose', clubId: 'borneo', position: 'DM', role: 'Ball-Winning Midfielder', age: 30, nationality: 'Japan', overall: 63, marketValueIdr: 4_500_000_000 },
  { name: 'Stefano Lilipaly', clubId: 'borneo', position: 'LW', role: 'Inside Forward', age: 36, nationality: 'Indonesia', overall: 63, marketValueIdr: 3_600_000_000 },
  { name: 'Leo Gaucho', clubId: 'borneo', position: 'ST', role: 'Poacher', age: 24, nationality: 'Brazil', overall: 64, marketValueIdr: 5_600_000_000 },

  // DEWA UNITED
  { name: 'Sonny Stevens', clubId: 'dewa-united', position: 'GK', role: 'Ball-Playing GK', age: 33, nationality: 'Netherlands', overall: 64, marketValueIdr: 4_200_000_000 },
  { name: 'Ricky Kambuaya', clubId: 'dewa-united', position: 'CM', role: 'Box-to-Box', age: 29, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_400_000_000 },
  { name: 'Alexis Messidoro', clubId: 'dewa-united', position: 'AM', role: 'Advanced Playmaker', age: 28, nationality: 'Argentina', overall: 66, marketValueIdr: 6_900_000_000 },
  { name: 'Egy Maulana Vikri', clubId: 'dewa-united', position: 'RW', role: 'Inside Forward', age: 25, nationality: 'Indonesia', overall: 64, marketValueIdr: 5_800_000_000 },
  { name: 'Taisei Marukawa', clubId: 'dewa-united', position: 'LW', role: 'Winger', age: 29, nationality: 'Japan', overall: 64, marketValueIdr: 5_400_000_000 },
  { name: 'Alex Martins', clubId: 'dewa-united', position: 'ST', role: 'Poacher', age: 32, nationality: 'Brazil', overall: 65, marketValueIdr: 5_500_000_000 },

  // PSM MAKASSAR
  { name: 'Reza Arya Pratama', clubId: 'psm', position: 'GK', role: 'Shot Stopper', age: 25, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_700_000_000 },
  { name: 'Yuran Fernandes', clubId: 'psm', position: 'CB', role: 'Stopper', age: 31, nationality: 'Cape Verde', overall: 65, marketValueIdr: 5_900_000_000 },
  { name: 'Ananda Raehan', clubId: 'psm', position: 'CM', role: 'Carrilero', age: 22, nationality: 'Indonesia', overall: 60, marketValueIdr: 3_500_000_000 },
  { name: 'Nermin Haljeta', clubId: 'psm', position: 'ST', role: 'Target Man', age: 28, nationality: 'Slovenia', overall: 63, marketValueIdr: 4_800_000_000 },

  // AREMA FC
  { name: 'Lucas Frigeri', clubId: 'arema', position: 'GK', role: 'Shot Stopper', age: 36, nationality: 'Brazil', overall: 62, marketValueIdr: 2_900_000_000 },
  { name: 'Arkhan Fikri', clubId: 'arema', position: 'CM', role: 'Deep-Lying Playmaker', age: 21, nationality: 'Indonesia', overall: 62, marketValueIdr: 5_100_000_000 },
  { name: 'Dalberto', clubId: 'arema', position: 'ST', role: 'Complete Forward', age: 31, nationality: 'Brazil', overall: 63, marketValueIdr: 4_400_000_000 },

  // PERSIS SOLO
  { name: 'Muhammad Riyandi', clubId: 'persis', position: 'GK', role: 'Shot Stopper', age: 26, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_600_000_000 },
  { name: 'Sutanto Tan', clubId: 'persis', position: 'DM', role: 'Anchor Man', age: 31, nationality: 'Indonesia', overall: 59, marketValueIdr: 2_800_000_000 },
  { name: 'Ramadhan Sananta', clubId: 'persis', position: 'ST', role: 'Poacher', age: 23, nationality: 'Indonesia', overall: 63, marketValueIdr: 5_900_000_000 },

  // JAVA UNITED (EX-MALUT UNITED)
  { name: 'Yance Sayuri', clubId: 'java-united', position: 'LB', role: 'Wing-Back', age: 28, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_300_000_000 },
  { name: 'Yakob Sayuri', clubId: 'java-united', position: 'RW', role: 'Winger', age: 28, nationality: 'Indonesia', overall: 63, marketValueIdr: 5_100_000_000 },

  // OTHER SUPER LEAGUE & CHAMPIONSHIP NOTABLES
  { name: 'Alfeandra Dewangga', clubId: 'psis', position: 'CB', role: 'Ball-Playing Defender', age: 24, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_800_000_000 },
  { name: 'Septian David Maulana', clubId: 'psis', position: 'AM', role: 'Advanced Playmaker', age: 29, nationality: 'Indonesia', overall: 60, marketValueIdr: 3_200_000_000 },
  { name: 'Ezra Walian', clubId: 'persik', position: 'LW', role: 'Inside Forward', age: 28, nationality: 'Indonesia', overall: 61, marketValueIdr: 3_900_000_000 },
  { name: 'Ze Valente', clubId: 'persik', position: 'AM', role: 'Enganche', age: 31, nationality: 'Portugal', overall: 64, marketValueIdr: 5_200_000_000 },
  { name: 'Hokky Caraka', clubId: 'pss-sleman', position: 'ST', role: 'Poacher', age: 21, nationality: 'Indonesia', overall: 56, marketValueIdr: 3_600_000_000 },
  { name: 'Rizky Pora', clubId: 'barito-putera', position: 'WM', role: 'Wide Midfielder', age: 36, nationality: 'Indonesia', overall: 55, marketValueIdr: 1_900_000_000 },
  { name: 'Muhammad Ferarri', clubId: 'persija', position: 'CB', role: 'Stopper', age: 22, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_900_000_000 },
  { name: 'Ilija Spasojevic', clubId: 'bhayangkara', position: 'ST', role: 'Target Man', age: 38, nationality: 'Indonesia', overall: 57, marketValueIdr: 1_800_000_000 },
  { name: 'Dendy Sulistyawan', clubId: 'bhayangkara', position: 'RW', role: 'Winger', age: 29, nationality: 'Indonesia', overall: 57, marketValueIdr: 2_900_000_000 },
  { name: 'Ezechiel N\'Douassel', clubId: 'persela', position: 'ST', role: 'Target Man', age: 37, nationality: 'Chad', overall: 57, marketValueIdr: 2_100_000_000 },
  { name: 'Boaz Solossa', clubId: 'persipura', position: 'ST', role: 'False 9', age: 39, nationality: 'Indonesia', overall: 55, marketValueIdr: 1_200_000_000 },
  { name: 'Rachmat Irianto', clubId: 'persib', position: 'DM', role: 'Ball-Winning Midfielder', age: 26, nationality: 'Indonesia', overall: 62, marketValueIdr: 4_500_000_000 },

  // FREE AGENTS
  { name: 'Saddil Ramdani', clubId: null, position: 'RW', role: 'Inside Forward', age: 27, nationality: 'Indonesia', overall: 61, marketValueIdr: 5_100_000_000 },
  { name: 'Bagus Kahfi', clubId: null, position: 'ST', role: 'Poacher', age: 24, nationality: 'Indonesia', overall: 54, marketValueIdr: 2_100_000_000 },
  { name: 'Evan Dimas', clubId: null, position: 'CM', role: 'Deep-Lying Playmaker', age: 31, nationality: 'Indonesia', overall: 56, marketValueIdr: 2_400_000_000 },
  { name: 'Hansamu Yama', clubId: null, position: 'CB', role: 'Stopper', age: 31, nationality: 'Indonesia', overall: 57, marketValueIdr: 2_700_000_000 },
  { name: 'Osvaldo Haay', clubId: null, position: 'LW', role: 'Winger', age: 28, nationality: 'Indonesia', overall: 56, marketValueIdr: 2_500_000_000 },
  { name: 'Gavin Kwan Adsit', clubId: null, position: 'RB', role: 'Full-Back', age: 30, nationality: 'Indonesia', overall: 55, marketValueIdr: 2_100_000_000 },
]
