import { ClipboardCheck, MapPinned, MessageSquareHeart } from 'lucide-react';
import { ActiveView } from '../types/complaint';

interface BottomNavProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  viewCounts: {
    peta: number;
    valid: number;
    kanal: number;
  };
}

export function BottomNav({ activeView, onSelectView, viewCounts }: BottomNavProps) {
  const items: {
    id: ActiveView;
    label: string;
    icon: typeof MapPinned;
    count: number;
  }[] = [
    { id: 'peta', label: 'Peta & Masuk', icon: MapPinned, count: viewCounts.peta },
    { id: 'valid', label: 'Koordinasi', icon: ClipboardCheck, count: viewCounts.valid },
    { id: 'kanal', label: 'Chat & Nilai', icon: MessageSquareHeart, count: viewCounts.kanal },
  ];

  return (
    <nav
      aria-label="Navigasi Bawah"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E4DDD1] bg-white/95 backdrop-blur-md md:hidden pb-safe"
    >
      <div className="grid h-16 grid-cols-3 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-2 transition-colors ${
                active ? 'text-[#2F4A39]' : 'text-[#6A756D]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {item.count > 0 && (
                  <span
                    className={`font-mono-num -top-1.5 -right-3 absolute flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active
                        ? 'bg-[#6B8E78] text-white'
                        : 'bg-[#F2C6C2] text-[#7D322E]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
