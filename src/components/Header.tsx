import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, MapPin, Search, X } from 'lucide-react';
import { DISTRICTS } from '../data/initialComplaints';
import { ActiveView, AppNotification } from '../types/complaint';

interface HeaderProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onClickNotification: (notif: AppNotification) => void;
  viewCounts: {
    peta: number;
    valid: number;
    kanal: number;
  };
}

export function Header({
  activeView,
  onSelectView,
  selectedDistrict,
  onSelectDistrict,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onClickNotification,
  viewCounts,
}: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: ActiveView; label: string; count: number }[] = [
    { id: 'peta', label: 'Peta & Keluhan', count: viewCounts.peta },
    { id: 'valid', label: 'Keluhan Valid', count: viewCounts.valid },
    { id: 'kanal', label: 'Kanal & Evaluasi', count: viewCounts.kanal },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E0D5] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelectView('peta')}
          className="flex min-h-[44px] items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8E78] rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6B8E78] text-white shadow-xs">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 6.5C4 5.12 5.12 4 6.5 4H17.5C18.88 4 20 5.12 20 6.5V14.5C20 15.88 18.88 17 17.5 17H9L4.8 20.2C4.38 20.52 4 20.22 4 19.7V6.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="10.5" r="1.25" fill="#F2C6C2" />
              <circle cx="12" cy="10.5" r="1.25" fill="#FAF7F2" />
              <circle cx="15" cy="10.5" r="1.25" fill="#F2C6C2" />
            </svg>
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[#232B25] sm:text-lg">
            Layanan Humas
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative flex min-h-[44px] items-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8E78] rounded-md px-1 ${
                  isActive
                    ? 'text-[#2F4A39] font-semibold'
                    : 'text-[#5A655D] hover:text-[#232B25]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono-num text-xs ${
                    isActive ? 'text-[#6B8E78] font-semibold' : 'text-[#879189]'
                  }`}
                >
                  ({item.count})
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[11px] left-0 h-0.5 rounded-full bg-[#6B8E78]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Location, Search, Notifications */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Active Location Indicator / Selector */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#E4DDD1] bg-white px-2.5 py-1.5 text-xs text-[#3C463E]">
            <MapPin className="h-3.5 w-3.5 text-[#6B8E78] shrink-0" />
            <label htmlFor="district-filter" className="sr-only">
              Pilih Lokasi Wilayah
            </label>
            <select
              id="district-filter"
              value={selectedDistrict}
              onChange={(e) => onSelectDistrict(e.target.value)}
              className="bg-transparent font-medium text-[#232B25] focus:outline-none cursor-pointer pr-1"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d === 'Semua Wilayah' ? 'Lokasi: Semua' : d}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input (Desktop inline, Mobile expandable) */}
          <div className="hidden lg:flex items-center gap-2 rounded-xl border border-[#E4DDD1] bg-white px-3 py-1.5 focus-within:border-[#6B8E78] transition-colors">
            <Search className="h-3.5 w-3.5 text-[#7A847C] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari keluhan..."
              aria-label="Cari keluhan"
              className="w-40 bg-transparent text-xs text-[#232B25] placeholder-[#8A948C] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="text-[#7A847C] hover:text-[#232B25]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buka pencarian keluhan"
            className="flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-transparent hover:border-[#E4DDD1] hover:bg-white text-[#3C463E] transition-colors"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifikasi Layanan Humas"
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E4DDD1] bg-white text-[#3C463E] hover:border-[#6B8E78] transition-colors"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="font-mono-num absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D67872] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E4DDD1] bg-white p-3 shadow-lg z-50">
                <div className="flex items-center justify-between border-b border-[#F0EAE0] pb-2 mb-2">
                  <span className="font-display text-sm font-bold text-[#232B25]">
                    Notifikasi ({unreadCount} baru)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#3F634D] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Tandai dibaca</span>
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#748077]">
                    Belum ada notifikasi aktivitas terbaru.
                  </p>
                ) : (
                  <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                    {notifications.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onClickNotification(n);
                            setNotifOpen(false);
                          }}
                          className={`w-full rounded-xl p-2.5 text-left transition-colors ${
                            n.read
                              ? 'bg-[#FAF7F2]/60 hover:bg-[#F3EDE3]'
                              : 'bg-[#FDF4F3] border border-[#F2C6C2] hover:bg-[#FAE7E5]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#232B25]">{n.title}</span>
                            <span className="font-mono-num text-[10px] text-[#7A847C] shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#556058] line-clamp-2">{n.message}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Expandable Search + Location Strip */}
      {searchOpen && (
        <div className="border-t border-[#E7E0D5] bg-white px-4 py-2.5 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2">
              <Search className="h-4 w-4 text-[#6B8E78] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nomor tiket, pelapor, atau lokasi..."
                className="w-full bg-transparent text-sm text-[#232B25] placeholder-[#8A948C] focus:outline-none"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs font-medium text-[#6B8E78]"
                >
                  Hapus
                </button>
              )}
            </div>
            <div className="flex sm:hidden items-center gap-2 rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2 text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#6B8E78] shrink-0" />
              <select
                value={selectedDistrict}
                onChange={(e) => onSelectDistrict(e.target.value)}
                className="w-full bg-transparent font-medium text-[#232B25] focus:outline-none"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
