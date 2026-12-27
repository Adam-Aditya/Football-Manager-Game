import type { InjuryCause, InjurySeverity, PlayerInjury } from '../types/game'

interface InjuryTemplate {
  type: string
  severity: InjurySeverity
  minDays: number
  maxDays: number
}

const MATCH_INJURIES: InjuryTemplate[] = [
  { type: 'Memar Tulang Kering', severity: 'Ringan', minDays: 4, maxDays: 8 },
  { type: 'Kram Otot Betis', severity: 'Ringan', minDays: 3, maxDays: 6 },
  { type: 'Hamstring Ringan', severity: 'Ringan', minDays: 6, maxDays: 11 },
  { type: 'Sprain Engkel', severity: 'Sedang', minDays: 12, maxDays: 21 },
  { type: 'Cedera Otot Paha', severity: 'Sedang', minDays: 14, maxDays: 24 },
  { type: 'Robek Ligamen Bahu', severity: 'Sedang', minDays: 18, maxDays: 28 },
  { type: 'Cedera Lutut / ACL', severity: 'Berat', minDays: 35, maxDays: 65 },
  { type: 'Fraktur Metatarsal', severity: 'Berat', minDays: 30, maxDays: 55 },
]

const TRAINING_INJURIES: InjuryTemplate[] = [
  { type: 'Ketegangan Otot Punggung', severity: 'Ringan', minDays: 4, maxDays: 9 },
  { type: 'Hamstring Ringan', severity: 'Ringan', minDays: 5, maxDays: 10 },
  { type: 'Keseleo Pergelangan Kaki', severity: 'Sedang', minDays: 10, maxDays: 18 },
  { type: 'Cedera Meniskus', severity: 'Berat', minDays: 28, maxDays: 48 },
]

const ILLNESS_TEMPLATES: InjuryTemplate[] = [
  { type: 'Demam / Flu', severity: 'Ringan', minDays: 3, maxDays: 6 },
  { type: 'Gangguan Pencernaan', severity: 'Ringan', minDays: 2, maxDays: 5 },
  { type: 'Infeksi Virus Ringan', severity: 'Sedang', minDays: 7, maxDays: 12 },
]

export function getPhysioReductionFactor(physioRating: number): {
  recoveryMultiplier: number
  riskMultiplier: number
} {
  if (physioRating >= 90) return { recoveryMultiplier: 0.72, riskMultiplier: 0.6 }
  if (physioRating >= 75) return { recoveryMultiplier: 0.82, riskMultiplier: 0.75 }
  if (physioRating >= 60) return { recoveryMultiplier: 0.9, riskMultiplier: 0.9 }
  return { recoveryMultiplier: 1.0, riskMultiplier: 1.05 }
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function createPlayerInjury(
  cause: InjuryCause,
  startDate: string,
  physioRating: number,
  matchRef?: string,
  forcedSeverity?: InjurySeverity
): { injury: PlayerInjury; weeks: number } {
  const pool =
    cause === 'Pertandingan'
      ? MATCH_INJURIES
      : cause === 'Latihan'
        ? TRAINING_INJURIES
        : ILLNESS_TEMPLATES

  const filtered = forcedSeverity ? pool.filter((t) => t.severity === forcedSeverity) : pool
  const list = filtered.length > 0 ? filtered : pool
  // Weighted toward Ringan/Sedang
  const tpl =
    !forcedSeverity && cause === 'Pertandingan' && Math.random() < 0.82
      ? list.filter((t) => t.severity !== 'Berat')[Math.floor(Math.random() * list.filter((t) => t.severity !== 'Berat').length)] ?? list[0]!
      : list[Math.floor(Math.random() * list.length)]!

  const rawDays = Math.floor(Math.random() * (tpl.maxDays - tpl.minDays + 1)) + tpl.minDays
  const { recoveryMultiplier } = getPhysioReductionFactor(physioRating)
  const daysRemaining = Math.max(2, Math.round(rawDays * recoveryMultiplier))
  const returnDate = addDays(startDate, daysRemaining)

  return {
    injury: {
      type: tpl.type,
      cause,
      severity: tpl.severity,
      startDate,
      returnDate,
      daysRemaining,
      matchRef,
    },
    weeks: Math.max(1, Math.ceil(daysRemaining / 7)),
  }
}
