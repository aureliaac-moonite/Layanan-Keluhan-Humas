import { useState } from 'react';
import { ArrowUpRight, Compass, MapPin, X } from 'lucide-react';
import { ComplaintTicket } from '../types/complaint';
import { StatusBadge } from './StatusBadge';

interface ComplaintMapProps {
  tickets: ComplaintTicket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticket: ComplaintTicket) => void;
  onViewMore: (ticket: ComplaintTicket) => void;
}

export function ComplaintMap({
  tickets,
  selectedTicketId,
  onSelectTicket,
  onViewMore,
}: ComplaintMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ??
    (tickets.length > 0 ? tickets[0] : null);

  const getPinStyle = (ticket: ComplaintTicket, isSelected: boolean) => {
    if (ticket.status === 'Perlu Verifikasi') {
      return isSelected
        ? 'bg-[#C95C56] text-white ring-4 ring-[#F2C6C2]'
        : 'bg-[#F2C6C2] text-[#7A2D29] border-2 border-[#C95C56]';
    }
    if (ticket.status === 'Butuh Info Tambahan') {
      return isSelected
        ? 'bg-[#C58C2A] text-white ring-4 ring-[#F5DFB5]'
        : 'bg-[#FDF4E3] text-[#7D5717] border-2 border-[#C58C2A]';
    }
    if (ticket.status === 'Koordinasi & Susun Solusi') {
      return isSelected
        ? 'bg-[#4E745C] text-white ring-4 ring-[#C7DCCF]'
        : 'bg-[#E3EFE7] text-[#2F4A39] border-2 border-[#6B8E78]';
    }
    return isSelected
      ? 'bg-[#2F4A39] text-white ring-4 ring-[#B9D0C2]'
      : 'bg-[#6B8E78] text-white border-2 border-[#2F4A39]';
  };

  return (
    <section
      aria-label="Peta Keluhan Masyarakat"
      className="rounded-3xl border border-[#E5DDD0] bg-white p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-[#232B25] sm:text-lg">
            Peta Keluhan
          </h2>
          <p className="text-xs text-[#647067]">
            Klik pin lokasi pada peta untuk melihat ringkasan laporan warga
          </p>
        </div>

        {/* Map Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#566159]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C95C56]" />
            Perlu Verifikasi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C58C2A]" />
            Butuh Info
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6B8E78]" />
            Proses / Selesai
          </span>
        </div>
      </div>

      {/* Interactive Stylized City Board Map */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E6DFD3] bg-[#F5F0E6]">
        <div className="relative aspect-[16/10] min-h-[260px] w-full sm:aspect-[16/8]">
          {/* Vector Map Canvas */}
          <svg
            viewBox="0 0 800 420"
            className="h-full w-full select-none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Base Blocks */}
            <rect width="800" height="420" fill="#F5F0E6" />
            {/* Park Zone (East) */}
            <path
              d="M540 130 Q620 110 700 155 Q745 215 690 295 Q595 315 545 250 Z"
              fill="#DFECE3"
            />
            {/* North Civic Zone */}
            <rect x="260" y="35" width="240" height="105" rx="18" fill="#EDE6D8" />
            {/* South Residential Zone */}
            <rect x="130" y="265" width="260" height="120" rx="18" fill="#EDE6D8" />
            {/* Central Plaza */}
            <rect x="295" y="160" width="185" height="90" rx="16" fill="#F9E5E3" opacity="0.65" />

            {/* River Curve */}
            <path
              d="M-20 350 C140 310, 210 230, 390 240 C550 250, 620 130, 820 95"
              fill="none"
              stroke="#C9DDE3"
              strokeWidth="20"
              strokeLinecap="round"
            />

            {/* Main Road Grid */}
            <path
              d="M0 190 L800 190 M385 0 L385 420 M190 0 L220 420 M565 0 L545 420 M60 88 L740 88 M80 315 L720 315"
              stroke="#FFFFFF"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M0 190 L800 190 M385 0 L385 420"
              stroke="#E5DDD0"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />

            {/* District Watermark Labels */}
            <text x="385" y="75" textAnchor="middle" fill="#8A8275" fontSize="13" fontWeight="700">
              KEC. UTARA
            </text>
            <text x="385" y="210" textAnchor="middle" fill="#8A6C6A" fontSize="13" fontWeight="700">
              KEC. TENGAH · BALAI KOTA
            </text>
            <text x="265" y="340" textAnchor="middle" fill="#8A8275" fontSize="13" fontWeight="700">
              KEC. SELATAN
            </text>
            <text x="635" y="220" textAnchor="middle" fill="#5D7866" fontSize="13" fontWeight="700">
              KEC. TIMUR · TAMAN KOTA
            </text>
          </svg>

          {/* Compass badge */}
          <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-xl border border-[#DFD7CA] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#4D5850] backdrop-blur-xs">
            <Compass className="h-3.5 w-3.5 text-[#6B8E78]" />
            <span>Area Layanan Publik</span>
          </div>

          {/* Clickable Complaint Pins */}
          {tickets.map((ticket) => {
            const isSelected = activeTicket?.id === ticket.id;
            const isHovered = hoveredId === ticket.id;
            return (
              <button
                key={ticket.id}
                type="button"
                onClick={() => onSelectTicket(ticket)}
                onMouseEnter={() => setHoveredId(ticket.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  left: `${ticket.mapCoords.x}%`,
                  top: `${ticket.mapCoords.y}%`,
                }}
                aria-label={`Pin keluhan ${ticket.ticketNumber} di ${ticket.location}`}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F4A39] ${getPinStyle(
                  ticket,
                  isSelected
                )} ${isSelected ? 'z-20 scale-115' : 'z-10 hover:scale-110'}`}
              >
                <MapPin className="h-4.5 w-4.5" />
                {(isHovered || isSelected) && (
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#232B25] px-2 py-0.5 font-mono-num text-[10px] font-medium text-white shadow-sm">
                    {ticket.ticketNumber}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Pin Summary Strip */}
        {activeTicket ? (
          <div className="border-t border-[#E6DFD3] bg-white p-3.5 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-xs font-semibold text-[#5A655D]">
                    {activeTicket.ticketNumber}
                  </span>
                  <span aria-hidden="true" className="text-[#C7BEB0]">
                    ·
                  </span>
                  <span className="text-xs font-medium text-[#3F634D]">
                    {activeTicket.category}
                  </span>
                  <span aria-hidden="true" className="text-[#C7BEB0]">
                    ·
                  </span>
                  <StatusBadge status={activeTicket.status} compact />
                </div>
                <p className="text-sm font-semibold text-[#232B25] line-clamp-1">
                  {activeTicket.summary}
                </p>
                <p className="text-xs text-[#647067] truncate">
                  Pelapor: <strong className="font-medium text-[#374139]">{activeTicket.reporterName}</strong> ·{' '}
                  {activeTicket.location} ({activeTicket.district})
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onViewMore(activeTicket)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Lihat Selengkapnya</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between border-t border-[#E6DFD3] bg-white px-4 py-3 text-xs text-[#647067]">
            <span>Tidak ada pin keluhan pada filter wilayah atau kategori saat ini.</span>
            <X className="h-4 w-4 text-[#A4ABA5]" />
          </div>
        )}
      </div>
    </section>
  );
}
