import { MapPin } from 'lucide-react'

interface CityData {
  city: string
  count: number
}

interface Props {
  tenantsByCity: CityData[]
}

// Static city coordinate approximations (normalized 0–100 for display)
const CITY_POSITIONS: Record<string, { x: number; y: number }> = {
  Delhi: { x: 42, y: 22 },
  Mumbai: { x: 25, y: 55 },
  Bangalore: { x: 38, y: 72 },
  Chennai: { x: 45, y: 80 },
  Hyderabad: { x: 42, y: 63 },
  Pune: { x: 30, y: 58 },
  Kolkata: { x: 65, y: 45 },
  Ahmedabad: { x: 22, y: 42 },
  Jaipur: { x: 35, y: 30 },
  Surat: { x: 24, y: 48 },
}

export default function NetworkMap({ tenantsByCity }: Props) {
  const maxCount = Math.max(...tenantsByCity.map((c) => c.count), 1)

  return (
    <div className="relative w-full h-full min-h-[240px] bg-slate-50 rounded-lg overflow-hidden border border-slate-100">
      {/* India outline placeholder */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full opacity-10"
        preserveAspectRatio="xMidYMid meet"
      >
        <ellipse cx="42" cy="55" rx="22" ry="34" fill="#0f172a" />
      </svg>

      {/* City markers */}
      {tenantsByCity.map(({ city, count }) => {
        const pos = CITY_POSITIONS[city]
        if (!pos) return null
        const size = 6 + (count / maxCount) * 14

        return (
          <div
            key={city}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <div
              className="rounded-full bg-slate-900 opacity-80 flex items-center justify-center text-white font-bold transition-transform group-hover:scale-110"
              style={{ width: size, height: size, fontSize: Math.max(6, size * 0.4) }}
            >
              {count}
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-10">
              <div className="bg-slate-900 text-white text-2xs px-2 py-1 rounded-md whitespace-nowrap shadow-lg">
                <MapPin className="inline w-2.5 h-2.5 mr-1" />
                {city} · {count} tenant{count !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        )
      })}

      {/* Legend */}
      <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm rounded-md px-2 py-1 border border-slate-200">
        <p className="text-2xs text-slate-500 font-medium">India Network</p>
      </div>
    </div>
  )
}
