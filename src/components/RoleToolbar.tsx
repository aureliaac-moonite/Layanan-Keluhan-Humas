import { Building2, RotateCcw, ShieldCheck, Users } from 'lucide-react';
import { UserRole } from '../types/complaint';

interface RoleToolbarProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  onResetSimulation: () => void;
}

const ROLE_OPTIONS: {
  id: UserRole;
  label: string;
  hint: string;
  icon: typeof Users;
}[] = [
  {
    id: 'masyarakat',
    label: 'Masyarakat',
    hint: 'Ajukan keluhan, lengkapi data tambahan, dan beri evaluasi layanan.',
    icon: Users,
  },
  {
    id: 'humas',
    label: 'Staf Humas',
    hint: 'Verifikasi keluhan, minta info tambahan, dan susun tanggapan resmi.',
    icon: ShieldCheck,
  },
  {
    id: 'divisi',
    label: 'Divisi Terkait',
    hint: 'Koordinasi teknis lintas divisi (IT, Operasional, Layanan, Humas).',
    icon: Building2,
  },
];

export function RoleToolbar({ role, onChangeRole, onResetSimulation }: RoleToolbarProps) {
  const current = ROLE_OPTIONS.find((r) => r.id === role) ?? ROLE_OPTIONS[0];

  return (
    <section
      aria-label="Simulasi Peran Pengguna"
      className="border-b border-[#E9E2D7] bg-[#F4EFE6]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5A655D] mr-1">Peran Aktif:</span>
          <div
            role="group"
            aria-label="Pilih peran simulasi"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#DFD7CA] bg-white p-1"
          >
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeRole(item.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#6B8E78] text-white shadow-xs'
                      : 'text-[#4E5951] hover:bg-[#FAF7F2] hover:text-[#232B25]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="text-xs text-[#5A655D] truncate max-w-md">{current.hint}</p>
          <button
            type="button"
            onClick={onResetSimulation}
            title="Kembalikan 4 data simulasi awal"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DFD7CA] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4E5951] hover:border-[#6B8E78] hover:text-[#2F4A39] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Simulasi</span>
          </button>
        </div>
      </div>
    </section>
  );
}
