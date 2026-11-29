import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileEdit,
  Headset,
  Laptop,
  MapPin,
  Megaphone,
  MessageSquarePlus,
  Send,
  Users2,
  Wrench,
  X,
} from 'lucide-react';
import { DIVISIONS } from '../data/initialComplaints';
import { ActiveView, ComplaintTicket, DivisionName, UserRole } from '../types/complaint';
import { StatusBadge } from './StatusBadge';

interface ViewTwoValidAndCoordinationProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  tickets: ComplaintTicket[];
  selectedTicketId: string | null;
  onSelectTicketId: (id: string | null) => void;
  onAssignDivision: (ticketId: string, division: DivisionName) => void;
  onToggleCoordinationReady: (ticketId: string, ready: boolean) => void;
  onAddCoordinationNote: (ticketId: string, division: DivisionName, text: string) => void;
  onSaveSolutionDraft: (ticketId: string, draft: string) => void;
  onPublishOfficialResponse: (ticketId: string, responseText: string) => void;
  onJumpToView: (view: ActiveView, ticketId?: string) => void;
}

const DIVISION_ICONS: Record<DivisionName, typeof Laptop> = {
  IT: Laptop,
  Operasional: Wrench,
  Layanan: Headset,
  Humas: Megaphone,
};

export function ViewTwoValidAndCoordination({
  role,
  onChangeRole,
  tickets,
  selectedTicketId,
  onSelectTicketId,
  onAssignDivision,
  onToggleCoordinationReady,
  onAddCoordinationNote,
  onSaveSolutionDraft,
  onPublishOfficialResponse,
  onJumpToView,
}: ViewTwoValidAndCoordinationProps) {
  const [divisionFilter, setDivisionFilter] = useState<'Semua' | DivisionName>('Semua');
  const [panelTab, setPanelTab] = useState<'koordinasi' | 'solusi'>('koordinasi');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  // Coordination note input state
  const [noteDivision, setNoteDivision] = useState<DivisionName>('IT');
  const [noteText, setNoteText] = useState('');

  // Official solution draft state
  const [solutionText, setSolutionText] = useState('');

  // Filter tickets belonging to View 2 (valid tickets in coordination/solution stage, plus option to view already responded)
  const validTickets = tickets.filter((t) => t.status === 'Koordinasi & Susun Solusi');
  const filteredValidTickets =
    divisionFilter === 'Semua'
      ? validTickets
      : validTickets.filter((t) => (t.assignedDivision || 'Humas') === divisionFilter);

  const activeTicket =
    filteredValidTickets.find((t) => t.id === selectedTicketId) ??
    validTickets.find((t) => t.id === selectedTicketId) ??
    filteredValidTickets[0] ??
    null;

  useEffect(() => {
    if (activeTicket) {
      setNoteDivision(activeTicket.assignedDivision || 'Humas');
      setSolutionText(activeTicket.solutionDraft || '');
    } else {
      setSolutionText('');
    }
    setNoteText('');
  }, [activeTicket?.id]);

  const handleSelectCard = (ticket: ComplaintTicket, focusTab: 'koordinasi' | 'solusi') => {
    onSelectTicketId(ticket.id);
    setPanelTab(focusTab);
    setMobilePanelOpen(true);
  };

  const handleSubmitNote = () => {
    if (!activeTicket || !noteText.trim()) return;
    onAddCoordinationNote(activeTicket.id, noteDivision, noteText.trim());
    setNoteText('');
  };

  const handleCopyLatestNoteToDraft = () => {
    if (!activeTicket || activeTicket.coordinationNotes.length === 0) return;
    const latest = activeTicket.coordinationNotes[activeTicket.coordinationNotes.length - 1];
    const template = `Terima kasih Bapak/Ibu ${activeTicket.reporterName} atas laporannya. Berdasarkan hasil koordinasi Divisi ${latest.division}, ${latest.text}`;
    setSolutionText(template);
    onSaveSolutionDraft(activeTicket.id, template);
  };

  const handleDeliverResponse = () => {
    if (!activeTicket || !solutionText.trim()) return;
    onPublishOfficialResponse(activeTicket.id, solutionText.trim());
    setMobilePanelOpen(false);
  };

  const renderHandlingPanel = () => {
    if (!activeTicket) {
      return (
        <div className="rounded-3xl border border-[#E5DDD0] bg-white p-8 text-center">
          <ClipboardCheck className="mx-auto h-8 w-8 text-[#6B8E78]" />
          <p className="mt-2 font-display text-sm font-bold text-[#232B25]">
            Pilih Kartu Keluhan Valid
          </p>
          <p className="mt-1 text-xs text-[#647067]">
            Klik salah satu kartu keluhan di sebelah kiri untuk membuka ruang koordinasi divisi
            dan penyusunan solusi resmi.
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-3xl border border-[#E5DDD0] bg-white p-4 sm:p-5 space-y-4">
        {/* Panel Top Info */}
        <div className="flex items-start justify-between gap-2 border-b border-[#EFEAE1] pb-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num text-xs font-semibold text-[#5A655D]">
                {activeTicket.ticketNumber}
              </span>
              <span className="text-[#C7BEB0]">·</span>
              <span className="text-xs font-semibold text-[#3F634D]">
                {activeTicket.category}
              </span>
              <StatusBadge status={activeTicket.status} compact />
            </div>
            <h3 className="font-display text-base font-bold text-[#232B25]">
              {activeTicket.summary}
            </h3>
            <p className="text-xs text-[#647067]">
              Jenis: <strong className="text-[#374139]">{activeTicket.identifiedType || activeTicket.category}</strong> ·{' '}
              Pelapor: {activeTicket.reporterName}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobilePanelOpen(false)}
            aria-label="Tutup panel penanganan"
            className="flex lg:hidden min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#E4DDD1] text-[#556058]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Panel Section Switcher: Koordinasi vs Susun Solusi */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] p-1">
          <button
            type="button"
            onClick={() => setPanelTab('koordinasi')}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              panelTab === 'koordinasi'
                ? 'bg-[#6B8E78] text-white shadow-xs'
                : 'text-[#4E5951] hover:text-[#232B25]'
            }`}
          >
            <Users2 className="h-3.5 w-3.5 shrink-0" />
            <span>Koordinasi Divisi</span>
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('solusi')}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              panelTab === 'solusi'
                ? 'bg-[#6B8E78] text-white shadow-xs'
                : 'text-[#4E5951] hover:text-[#232B25]'
            }`}
          >
            <FileEdit className="h-3.5 w-3.5 shrink-0" />
            <span>Susun Solusi</span>
          </button>
        </div>

        {/* TAB 1: Berkoordinasi dengan Divisi Terkait */}
        {panelTab === 'koordinasi' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E7E0D5] bg-[#FAF7F2] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="assign-division-select"
                  className="text-xs font-bold text-[#232B25]"
                >
                  Penugasan Divisi Terkait
                </label>
                <span className="text-[11px] text-[#647067]">
                  Tentukan unit pelaksana tindak lanjut
                </span>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  id="assign-division-select"
                  value={activeTicket.assignedDivision || 'Humas'}
                  onChange={(e) => {
                    const div = e.target.value as DivisionName;
                    onAssignDivision(activeTicket.id, div);
                    setNoteDivision(div);
                  }}
                  className="flex-1 rounded-xl border border-[#DDD5C7] bg-white px-3 py-2 text-xs font-semibold text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
                >
                  {DIVISIONS.map((d) => (
                    <option key={d.name} value={d.name}>
                      Divisi {d.name} — {d.fullName}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() =>
                    onToggleCoordinationReady(activeTicket.id, !activeTicket.coordinationReady)
                  }
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTicket.coordinationReady
                      ? 'border-[#6B8E78] bg-[#6B8E78] text-white'
                      : 'border-[#DDD5C7] bg-white text-[#4E5951] hover:border-[#6B8E78]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {activeTicket.coordinationReady ? 'Koordinasi Siap' : 'Tandai Siap'}
                  </span>
                </button>
              </div>
            </div>

            {/* Internal Inter-Division Discussion Thread */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#232B25]">
                  Ruang Diskusi &amp; Catatan Internal Antar-Divisi
                </h4>
                <span className="font-mono-num text-[11px] text-[#647067]">
                  {activeTicket.coordinationNotes.length} catatan
                </span>
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl border border-[#ECE6DA] bg-[#FAF7F2] p-3">
                {activeTicket.coordinationNotes.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#748077]">
                    Belum ada catatan koordinasi. Mulai diskusi dengan divisi{' '}
                    {activeTicket.assignedDivision || 'terkait'} di bawah.
                  </p>
                ) : (
                  activeTicket.coordinationNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl border border-[#E5DDD0] bg-white p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-[#2F4A39]">
                          Divisi {note.division} · {note.author}
                        </span>
                        <span className="font-mono-num text-[#7A847C]">{note.timestamp}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#2F3831]">{note.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Coordination Note Form */}
              <div className="rounded-2xl border border-[#E5DDD0] bg-white p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#5A655D]">
                    Tambah Catatan Koordinasi Sebagai:
                  </span>
                  <select
                    aria-label="Pilih divisi penulis catatan"
                    value={noteDivision}
                    onChange={(e) => setNoteDivision(e.target.value as DivisionName)}
                    className="rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
                  >
                    {DIVISIONS.map((d) => (
                      <option key={d.name} value={d.name}>
                        Divisi {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Tulis progres teknis, jadwal penanganan lapangan, atau konfirmasi penyelesaian antar-divisi..."
                  className="w-full rounded-xl border border-[#DDD5C7] bg-[#FAF7F2] px-3 py-2 text-xs text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
                />

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPanelTab('solusi')}
                    className="text-xs font-semibold text-[#3F634D] hover:underline cursor-pointer"
                  >
                    Lanjut ke Susun Solusi &rarr;
                  </button>

                  <button
                    type="button"
                    disabled={!noteText.trim()}
                    onClick={handleSubmitNote}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#597A65] disabled:opacity-45 cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    <span>Kirim Catatan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Menyusun Tanggapan atau Solusi */}
        {panelTab === 'solusi' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl border border-[#D4E0D8] bg-[#EFF5F1] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-xs font-bold text-[#2F4A39]">
                  Menyusun Tanggapan atau Solusi Resmi Humas
                </h4>
                {role !== 'humas' && (
                  <button
                    type="button"
                    onClick={() => onChangeRole('humas')}
                    className="rounded-lg border border-[#6B8E78] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2F4A39] hover:bg-[#6B8E78] hover:text-white transition-colors cursor-pointer"
                  >
                    Aktifkan Peran Staf Humas
                  </button>
                )}
              </div>
              <p className="text-xs text-[#4C5C51]">
                Susun draf jawaban resmi untuk masyarakat berdasarkan hasil koordinasi Divisi{' '}
                <strong>{activeTicket.assignedDivision || 'Humas'}</strong>.
              </p>
            </div>

            {activeTicket.coordinationNotes.length > 0 && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-2">
                <span className="text-[11px] text-[#556058] truncate">
                  Catatan terakhir: {activeTicket.coordinationNotes[activeTicket.coordinationNotes.length - 1].text}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLatestNoteToDraft}
                  className="shrink-0 rounded-lg border border-[#6B8E78] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2F4A39] hover:bg-[#EDF4EF] cursor-pointer"
                >
                  Salin ke Draf
                </button>
              </div>
            )}

            <div>
              <label
                htmlFor="draf-tanggapan-humas"
                className="mb-1.5 block text-xs font-semibold text-[#374139]"
              >
                Draf Tanggapan Resmi Kepada Masyarakat
              </label>
              <textarea
                id="draf-tanggapan-humas"
                rows={5}
                value={solutionText}
                onChange={(e) => {
                  setSolutionText(e.target.value);
                  onSaveSolutionDraft(activeTicket.id, e.target.value);
                }}
                placeholder="Tuliskan penjelasan solusi, tindakan lapangan yang sudah dilaksanakan divisi terkait, serta informasi tindak lanjut bagi pelapor..."
                className="w-full rounded-2xl border border-[#DDD5C7] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[11px] text-[#647067]">
                Setelah dikirim, tiket akan masuk ke Kanal Chat &amp; Evaluasi Masyarakat.
              </span>
              <button
                type="button"
                disabled={!solutionText.trim()}
                onClick={handleDeliverResponse}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6B8E78] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#597A65] disabled:opacity-45 transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5 shrink-0" />
                <span>Sampaikan Tanggapan Kepada Masyarakat</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Divisi Terkait: 4 Interactive Circular Icon Buttons */}
      <section
        aria-label="Filter dan Disposisi Divisi Terkait"
        className="rounded-3xl border border-[#E5DDD0] bg-white p-4 sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#232B25] sm:text-lg">
              Divisi Terkait
            </h2>
            <p className="text-xs text-[#647067]">
              Pilih ikon divisi untuk memfilter keluhan valid sesuai penugasan teknis
            </p>
          </div>
          {divisionFilter !== 'Semua' && (
            <button
              type="button"
              onClick={() => setDivisionFilter('Semua')}
              className="rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#3F634D] hover:border-[#6B8E78] cursor-pointer"
            >
              Tampilkan Semua Divisi
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-2xl">
          {DIVISIONS.map((div) => {
            const Icon = DIVISION_ICONS[div.name];
            const count = validTickets.filter(
              (t) => (t.assignedDivision || 'Humas') === div.name
            ).length;
            const isActive = divisionFilter === div.name;

            return (
              <button
                key={div.name}
                type="button"
                onClick={() =>
                  setDivisionFilter((prev) => (prev === div.name ? 'Semua' : div.name))
                }
                className="group flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition-colors hover:bg-[#FAF7F2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8E78]"
              >
                <div
                  className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all sm:h-16 sm:w-16 ${
                    isActive
                      ? 'border-[#3F634D] bg-[#6B8E78] text-white shadow-md scale-105'
                      : 'border-[#DFD7CA] bg-[#FAF7F2] text-[#3F634D] group-hover:border-[#6B8E78] group-hover:bg-[#EDF4EF]'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  <span
                    className={`font-mono-num -top-1 -right-1 absolute flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#F2C6C2] text-[#7A2D29]'
                        : 'bg-[#232B25] text-white'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold ${
                    isActive ? 'text-[#2F4A39]' : 'text-[#374139]'
                  }`}
                >
                  {div.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: 2-Column Grid of Valid Complaints + Handling Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <section
          aria-label="Daftar Keluhan Valid"
          className="space-y-3.5 lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#232B25]">
                Daftar Keluhan Valid
              </h2>
              <p className="text-xs text-[#647067]">
                Menampilkan {filteredValidTickets.length} keluhan tervalidasi{' '}
                {divisionFilter !== 'Semua' ? `untuk Divisi ${divisionFilter}` : ''}
              </p>
            </div>
          </div>

          {filteredValidTickets.length === 0 ? (
            <div className="rounded-3xl border border-[#E5DDD0] bg-white p-8 text-center">
              <p className="font-display text-sm font-semibold text-[#232B25]">
                Belum ada keluhan valid untuk filter ini
              </p>
              <p className="mt-1 text-xs text-[#647067]">
                Validasi keluhan masuk di Tampilan 1 (Peta &amp; Keluhan) untuk memulai koordinasi
                lintas divisi, atau cek progres tiket yang sudah dijawab di Kanal Chat.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToView('peta')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] cursor-pointer"
                >
                  <span>Ke Peta &amp; Antrean</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToView('kanal')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#374139] hover:border-[#6B8E78] cursor-pointer"
                >
                  <span>Lihat Kanal &amp; Evaluasi</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredValidTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <article
                    key={ticket.id}
                    onClick={() => handleSelectCard(ticket, 'koordinasi')}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 transition-all hover:border-[#6B8E78] ${
                      isSelected
                        ? 'border-[#6B8E78] ring-2 ring-[#6B8E78]/25 shadow-sm'
                        : 'border-[#E5DDD0]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-md bg-[#FAF7F2] px-2 py-0.5 font-semibold text-[#3F634D] border border-[#E6DFD3]">
                          {ticket.category}
                        </span>
                        <span className="font-mono-num text-[11px] font-medium text-[#647067]">
                          {ticket.ticketNumber}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-display text-sm font-bold text-[#232B25] line-clamp-2">
                        {ticket.summary}
                      </h3>

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#647067]">
                        <MapPin className="h-3.5 w-3.5 text-[#6B8E78] shrink-0" />
                        <span className="truncate">{ticket.location}</span>
                      </div>

                      <p className="mt-1.5 text-[11px] text-[#556058]">
                        Divisi: <strong className="text-[#232B25]">{ticket.assignedDivision || 'Humas'}</strong>
                        {' · '}
                        {ticket.coordinationNotes.length} catatan
                      </p>
                    </div>

                    {/* Two Progress Badges/Buttons: Koordinasi & Susun Solusi */}
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1ECE3] pt-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCard(ticket, 'koordinasi');
                        }}
                        className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          ticket.coordinationReady
                            ? 'border-[#BBD0C2] bg-[#EDF4EF] text-[#2F4A39]'
                            : 'border-[#E5CFA3] bg-[#FDF7EB] text-[#7D5717]'
                        }`}
                      >
                        {ticket.coordinationReady ? '✓ Koordinasi' : 'Koordinasi'}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCard(ticket, 'solusi');
                        }}
                        className="min-h-[36px] rounded-xl border border-[#F2C6C2] bg-[#FDF1F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#8C3732] hover:bg-[#F2C6C2]/50 transition-colors cursor-pointer"
                      >
                        Susun Solusi
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop Inline Handling Panel */}
        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
          {renderHandlingPanel()}
        </aside>
      </div>

      {/* Mobile / Tablet Slide-up Handling Panel */}
      {mobilePanelOpen && activeTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#232B25]/45 p-0 backdrop-blur-xs lg:hidden"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#FAF7F2] p-3">
            {renderHandlingPanel()}
          </div>
        </div>
      )}
    </div>
  );
}
