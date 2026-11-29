import { AlertCircle, CheckCircle2, Clock, MessageSquareMore, Wrench } from 'lucide-react';
import { TicketStatus } from '../types/complaint';

interface StatusBadgeProps {
  status: TicketStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  switch (status) {
    case 'Perlu Verifikasi':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E7B6B1] bg-[#FDF1F0] font-medium text-[#8C3732] whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>Perlu Verifikasi</span>
        </span>
      );
    case 'Butuh Info Tambahan':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E5CFA3] bg-[#FDF7EB] font-medium text-[#7D5717] whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Butuh Info Tambahan</span>
        </span>
      );
    case 'Koordinasi & Susun Solusi':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#BBD0C2] bg-[#EDF4EF] font-medium text-[#365842] whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <Wrench className="h-3.5 w-3.5 shrink-0" />
          <span>Koordinasi &amp; Solusi</span>
        </span>
      );
    case 'Menunggu Evaluasi':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#DFC5C3] bg-[#FBF0EE] font-medium text-[#7D3A37] whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <MessageSquareMore className="h-3.5 w-3.5 shrink-0" />
          <span>Menunggu Evaluasi</span>
        </span>
      );
    case 'SELESAI':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#6B8E78] bg-[#6B8E78] font-semibold text-white whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>SELESAI</span>
        </span>
      );
  }
}
