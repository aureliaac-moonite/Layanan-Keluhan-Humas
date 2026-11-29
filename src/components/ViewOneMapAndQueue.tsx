import { ChangeEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ImagePlus,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, DIVISIONS, IDENTIFIED_TYPES } from '../data/initialComplaints';
import {
  ActiveView,
  ComplaintCategory,
  ComplaintTicket,
  DivisionName,
  UserRole,
} from '../types/complaint';
import { ComplaintMap } from './ComplaintMap';
import { StatusBadge } from './StatusBadge';

interface ViewOneMapAndQueueProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  tickets: ComplaintTicket[];
  allTicketsCount: number;
  selectedCategory: 'Semua' | ComplaintCategory;
  onSelectCategory: (cat: 'Semua' | ComplaintCategory) => void;
  selectedTicketId: string | null;
  onSelectTicketId: (id: string | null) => void;
  onOpenNewModal: () => void;
  onRequestAdditionalInfo: (ticketId: string, message: string) => void;
  onSubmitAdditionalInfo: (
    ticketId: string,
    replyText: string,
    attachmentUrl?: string,
    attachmentName?: string
  ) => void;
  onValidateTicket: (
    ticketId: string,
    identifiedType: string,
    assignedDivision: DivisionName
  ) => void;
  onJumpToView: (view: ActiveView, ticketId?: string) => void;
}

export function ViewOneMapAndQueue({
  role,
  onChangeRole,
  tickets,
  allTicketsCount,
  selectedCategory,
  onSelectCategory,
  selectedTicketId,
  onSelectTicketId,
  onOpenNewModal,
  onRequestAdditionalInfo,
  onSubmitAdditionalInfo,
  onValidateTicket,
  onJumpToView,
}: ViewOneMapAndQueueProps) {
  const [queueFilter, setQueueFilter] = useState<'antrean' | 'semua'>('antrean');
  const [detailOpen, setDetailOpen] = useState(false);

  // Verification branching local UI state
  const [decisionBranch, setDecisionBranch] = useState<'none' | 'tidak' | 'iya'>('none');
  const [infoRequestText, setInfoRequestText] = useState('');
  const [identifiedType, setIdentifiedType] = useState(IDENTIFIED_TYPES[0].label);
  const [suggestedDivision, setSuggestedDivision] = useState<DivisionName>(
    IDENTIFIED_TYPES[0].suggestedDivision
  );

  // Reporter additional info reply local state
  const [reporterReplyText, setReporterReplyText] = useState('');
  const [extraAttachmentUrl, setExtraAttachmentUrl] = useState<string | undefined>(undefined);
  const [extraAttachmentName, setExtraAttachmentName] = useState<string | undefined>(undefined);

  const queueTickets = tickets.filter((t) =>
    queueFilter === 'antrean'
      ? t.status === 'Perlu Verifikasi' || t.status === 'Butuh Info Tambahan'
      : true
  );

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ??
    queueTickets[0] ??
    tickets[0] ??
    null;

  useEffect(() => {
    setDecisionBranch('none');
    setInfoRequestText('');
    setReporterReplyText('');
    setExtraAttachmentUrl(undefined);
    setExtraAttachmentName(undefined);
    if (activeTicket) {
      const matched =
        activeTicket.category === 'Fasilitas'
          ? IDENTIFIED_TYPES[0]
          : activeTicket.category === 'Layanan'
          ? IDENTIFIED_TYPES[1]
          : IDENTIFIED_TYPES[2];
      setIdentifiedType(matched.label);
      setSuggestedDivision(matched.suggestedDivision);
    }
  }, [activeTicket?.id, activeTicket?.status]);

  const handleOpenDetail = (ticket: ComplaintTicket) => {
    onSelectTicketId(ticket.id);
    setDetailOpen(true);
  };

  const handleExtraFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtraAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setExtraAttachmentUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendInfoRequest = () => {
    if (!activeTicket || !infoRequestText.trim()) return;
    onRequestAdditionalInfo(activeTicket.id, infoRequestText.trim());
    setInfoRequestText('');
    setDecisionBranch('none');
  };

  const handleConfirmValid = () => {
    if (!activeTicket) return;
    onValidateTicket(activeTicket.id, identifiedType, suggestedDivision);
    setDecisionBranch('none');
    setDetailOpen(false);
  };

  const handleSendReporterReply = () => {
    if (!activeTicket || !reporterReplyText.trim()) return;
    onSubmitAdditionalInfo(
      activeTicket.id,
      reporterReplyText.trim(),
      extraAttachmentUrl,
      extraAttachmentName
    );
    setReporterReplyText('');
    setExtraAttachmentUrl(undefined);
    setExtraAttachmentName(undefined);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Strip: Category Pills + Primary + Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter Kategori Keluhan"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
        >
          {(['Semua', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#6B8E78] bg-[#6B8E78] text-white shadow-xs'
                    : 'border-[#DFD7CA] bg-white text-[#4A554D] hover:border-[#6B8E78] hover:text-[#2F4A39]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenNewModal}
          className="hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#6B8E78] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#597A65] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Ajukan Keluhan Baru</span>
        </button>
      </div>

      {/* Interactive Complaint Map */}
      <ComplaintMap
        tickets={tickets}
        selectedTicketId={activeTicket?.id ?? null}
        onSelectTicket={(t) => onSelectTicketId(t.id)}
        onViewMore={handleOpenDetail}
      />

      {/* Kolom Keluhan: Pemeriksaan & Verifikasi */}
      <section aria-label="Kolom Keluhan Masuk" className="space-y-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#232B25]">
              Kolom Keluhan — Pemeriksaan &amp; Verifikasi
            </h2>
            <p className="text-xs text-[#647067]">
              Klik kartu keluhan untuk melakukan pemeriksaan validitas atau melengkapi informasi tambahan.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#DFD7CA] bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setQueueFilter('antrean')}
              className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                queueFilter === 'antrean'
                  ? 'bg-[#F2C6C2]/65 text-[#7A2D29]'
                  : 'text-[#5A655D] hover:text-[#232B25]'
              }`}
            >
              Antrean Verifikasi
            </button>
            <button
              type="button"
              onClick={() => setQueueFilter('semua')}
              className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                queueFilter === 'semua'
                  ? 'bg-[#6B8E78] text-white'
                  : 'text-[#5A655D] hover:text-[#232B25]'
              }`}
            >
              Semua Keluhan ({allTicketsCount})
            </button>
          </div>
        </div>

        {queueTickets.length === 0 ? (
          <div className="rounded-3xl border border-[#E5DDD0] bg-white p-8 text-center">
            <p className="font-display text-sm font-semibold text-[#232B25]">
              Tidak ada keluhan dalam antrean verifikasi saat ini
            </p>
            <p className="mt-1 text-xs text-[#647067]">
              Gunakan tombol (+) untuk mensimulasikan laporan masyarakat baru atau lihat Semua Keluhan.
            </p>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Keluhan Simulasi</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {queueTickets.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id && detailOpen;
              return (
                <article
                  key={ticket.id}
                  onClick={() => handleOpenDetail(ticket)}
                  className={`group flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 transition-all hover:border-[#6B8E78] hover:shadow-sm ${
                    isSelected ? 'border-[#6B8E78] ring-2 ring-[#6B8E78]/25' : 'border-[#E5DDD0]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-[#647067] font-medium">
                        <span className="font-mono-num font-semibold text-[#374139]">
                          {ticket.ticketNumber}
                        </span>
                        <span className="mx-1.5 text-[#C7BEB0]">·</span>
                        <span>{ticket.category}</span>
                      </div>
                      <StatusBadge status={ticket.status} compact />
                    </div>

                    <h3 className="mt-2.5 font-display text-sm font-bold text-[#232B25] line-clamp-2 group-hover:text-[#2F4A39]">
                      {ticket.summary}
                    </h3>

                    <p className="mt-1.5 text-xs text-[#5A655D] line-clamp-2">
                      {ticket.description}
                    </p>

                    {ticket.status === 'Butuh Info Tambahan' && ticket.infoRequestMessage && (
                      <div className="mt-3 rounded-xl border border-[#F0D9AC] bg-[#FDF7EB] p-2.5 text-[11px] text-[#7D5717]">
                        <span className="font-semibold">Permintaan Humas: </span>
                        <span className="line-clamp-2">{ticket.infoRequestMessage}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F1ECE3] pt-3 text-xs text-[#647067]">
                    <div className="flex items-center gap-1.5 truncate pr-2">
                      <MapPin className="h-3.5 w-3.5 text-[#6B8E78] shrink-0" />
                      <span className="truncate">{ticket.location}</span>
                    </div>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#3F634D] shrink-0">
                      <span>Periksa</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Mobile Floating (+) Button */}
      <button
        type="button"
        onClick={onOpenNewModal}
        aria-label="Ajukan Keluhan Baru"
        className="fixed right-4 bottom-20 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6B8E78] text-white shadow-lg ring-4 ring-[#FAF7F2] hover:bg-[#597A65] active:scale-95 transition-transform sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Verification & Inspection Drawer / Modal */}
      {detailOpen && activeTicket && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-verifikasi-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#232B25]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#E4DDD1] bg-[#FAF7F2] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D6CEC0] sm:hidden" />

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E5DDD0] pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-xs font-semibold text-[#5A655D]">
                    {activeTicket.ticketNumber}
                  </span>
                  <span className="text-[#C7BEB0]">·</span>
                  <span className="text-xs font-semibold text-[#3F634D]">
                    Kategori {activeTicket.category}
                  </span>
                  <StatusBadge status={activeTicket.status} compact />
                </div>
                <h2
                  id="detail-verifikasi-title"
                  className="font-display text-lg font-bold text-[#232B25]"
                >
                  Pemeriksaan Keluhan Masyarakat
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Tutup panel pemeriksaan"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#E4DDD1] bg-white text-[#556058] hover:text-[#232B25] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Ticket Core Details */}
              <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647067]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#374139]">
                    <User className="h-3.5 w-3.5 text-[#6B8E78]" />
                    Pelapor: <strong>{activeTicket.reporterName}</strong>
                  </span>
                  <span className="font-mono-num">{activeTicket.createdAt}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs text-[#556058]">
                  <MapPin className="h-3.5 w-3.5 text-[#C95C56] shrink-0" />
                  <span>
                    {activeTicket.location} ({activeTicket.district})
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#232B25]">{activeTicket.description}</p>

                {activeTicket.evidenceUrl && (
                  <div className="pt-1">
                    <p className="mb-1.5 text-[11px] font-semibold text-[#647067]">
                      Bukti Lampiran ({activeTicket.evidenceName || 'Foto Bukti'}):
                    </p>
                    <img
                      src={activeTicket.evidenceUrl}
                      alt={activeTicket.evidenceName || 'Bukti keluhan'}
                      className="max-h-48 w-full rounded-xl border border-[#E5DDD0] object-cover"
                    />
                  </div>
                )}
              </div>

              {/* BRANCH 1: Perlu Verifikasi -> Apakah keluhan valid? */}
              {activeTicket.status === 'Perlu Verifikasi' && (
                <div className="rounded-2xl border border-[#D4E0D8] bg-[#EFF5F1] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-[#3F634D]" />
                      <h3 className="font-display text-sm font-bold text-[#232B25]">
                        Apakah keluhan valid?
                      </h3>
                    </div>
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

                  {role !== 'humas' ? (
                    <p className="text-xs text-[#4C5C51]">
                      Keputusan verifikasi dilakukan oleh <strong>Staf Humas</strong>. Klik tombol
                      &ldquo;Aktifkan Peran Staf Humas&rdquo; di atas atau melalui pemilih peran untuk
                      memutuskan validitas keluhan ini.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setDecisionBranch('tidak')}
                          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            decisionBranch === 'tidak'
                              ? 'border-[#B84A44] bg-[#C95C56] text-white'
                              : 'border-[#E7B6B1] bg-white text-[#8C3732] hover:bg-[#FDF1F0]'
                          }`}
                        >
                          <XCircle className="h-4 w-4 shrink-0" />
                          <span>TIDAK (Tidak Valid / Kurang Data)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDecisionBranch('iya')}
                          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            decisionBranch === 'iya'
                              ? 'border-[#3B5B47] bg-[#6B8E78] text-white'
                              : 'border-[#BBD0C2] bg-white text-[#2F4A39] hover:bg-[#E4EFE8]'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>IYA (Valid)</span>
                        </button>
                      </div>

                      {/* Branch TIDAK -> Meminta Informasi Tambahan */}
                      {decisionBranch === 'tidak' && (
                        <div className="rounded-xl border border-[#E7B6B1] bg-white p-3.5 space-y-3">
                          <label
                            htmlFor="minta-info-input"
                            className="block text-xs font-bold text-[#8C3732]"
                          >
                            Meminta Informasi Tambahan kepada Pelapor
                          </label>
                          <textarea
                            id="minta-info-input"
                            rows={3}
                            value={infoRequestText}
                            onChange={(e) => setInfoRequestText(e.target.value)}
                            placeholder="Tuliskan data atau bukti yang masih kurang (misal: nomor resi, detail titik lokasi, atau foto kondisi terbaru)..."
                            className="w-full rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2 text-xs text-[#232B25] focus:border-[#C95C56] focus:outline-none"
                          />
                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={!infoRequestText.trim()}
                              onClick={handleSendInfoRequest}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C95C56] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B24B45] disabled:opacity-45 cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Kirim Permintaan Informasi</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Branch IYA -> Mengidentifikasi Jenis Keluhan */}
                      {decisionBranch === 'iya' && (
                        <div className="rounded-xl border border-[#BBD0C2] bg-white p-3.5 space-y-3">
                          <p className="text-xs font-bold text-[#2F4A39]">
                            Mengidentifikasi Jenis Keluhan &amp; Disposisi Awal
                          </p>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="jenis-keluhan-select"
                                className="mb-1 block text-[11px] font-semibold text-[#5A655D]"
                              >
                                Jenis Keluhan Teridentifikasi
                              </label>
                              <select
                                id="jenis-keluhan-select"
                                value={identifiedType}
                                onChange={(e) => {
                                  const nextType = e.target.value;
                                  setIdentifiedType(nextType);
                                  const found = IDENTIFIED_TYPES.find((it) => it.label === nextType);
                                  if (found) setSuggestedDivision(found.suggestedDivision);
                                }}
                                className="w-full rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2 text-xs text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
                              >
                                {IDENTIFIED_TYPES.map((item) => (
                                  <option key={item.label} value={item.label}>
                                    {item.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label
                                htmlFor="divisi-awal-select"
                                className="mb-1 block text-[11px] font-semibold text-[#5A655D]"
                              >
                                Teruskan ke Divisi Terkait
                              </label>
                              <select
                                id="divisi-awal-select"
                                value={suggestedDivision}
                                onChange={(e) =>
                                  setSuggestedDivision(e.target.value as DivisionName)
                                }
                                className="w-full rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2 text-xs text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
                              >
                                {DIVISIONS.map((d) => (
                                  <option key={d.name} value={d.name}>
                                    {d.name} — {d.fullName}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleConfirmValid}
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] cursor-pointer"
                            >
                              <span>Validasi &amp; Pindahkan ke Keluhan Valid</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* BRANCH 2: Butuh Info Tambahan -> Looping kembali ke pemeriksaan */}
              {activeTicket.status === 'Butuh Info Tambahan' && (
                <div className="rounded-2xl border border-[#E5CFA3] bg-[#FDF7EB] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-[#9A6B16]" />
                      <h3 className="font-display text-sm font-bold text-[#61420D]">
                        Menunggu Informasi Tambahan dari Pelapor
                      </h3>
                    </div>
                    {role !== 'masyarakat' && (
                      <button
                        type="button"
                        onClick={() => onChangeRole('masyarakat')}
                        className="rounded-lg border border-[#C58C2A] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#7D5717] hover:bg-[#C58C2A] hover:text-white transition-colors cursor-pointer"
                      >
                        Simulasikan Sebagai Masyarakat
                      </button>
                    )}
                  </div>

                  {activeTicket.infoRequestMessage && (
                    <div className="rounded-xl border border-[#EBDAB7] bg-white p-3 text-xs text-[#374139]">
                      <span className="font-semibold text-[#7D5717]">Pesan Staf Humas: </span>
                      {activeTicket.infoRequestMessage}
                    </div>
                  )}

                  {role === 'masyarakat' ? (
                    <div className="rounded-xl border border-[#EBDAB7] bg-white p-3.5 space-y-3">
                      <label
                        htmlFor="balas-info-tambahan"
                        className="block text-xs font-bold text-[#232B25]"
                      >
                        Lengkapi Informasi Tambahan (Otomatis Kembali ke Pemeriksaan Humas)
                      </label>
                      <textarea
                        id="balas-info-tambahan"
                        rows={3}
                        value={reporterReplyText}
                        onChange={(e) => setReporterReplyText(e.target.value)}
                        placeholder="Tuliskan kelengkapan data yang diminta Humas (misal: Nomor Resi DOM-2026-884, pengajuan tgl 21 Nov di Loket 3)..."
                        className="w-full rounded-xl border border-[#DFD7CA] bg-[#FAF7F2] px-3 py-2 text-xs text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#4E5951] hover:border-[#6B8E78]">
                          <ImagePlus className="h-3.5 w-3.5 text-[#6B8E78]" />
                          <span>
                            {extraAttachmentName ? extraAttachmentName : 'Tambah Bukti (Opsional)'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleExtraFile}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          disabled={!reporterReplyText.trim()}
                          onClick={handleSendReporterReply}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] disabled:opacity-45 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Kirim Kelengkapan &amp; Verifikasi Ulang</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#7D5717]">
                      Menunggu pelapor ({activeTicket.reporterName}) mengirim informasi tambahan.
                      Gunakan tombol &ldquo;Simulasikan Sebagai Masyarakat&rdquo; di atas untuk
                      membalas dan menguji alur kembali ke status Perlu Verifikasi.
                    </p>
                  )}
                </div>
              )}

              {/* BRANCH 3: Already Valid / Solusi / Selesai */}
              {(activeTicket.status === 'Koordinasi & Susun Solusi' ||
                activeTicket.status === 'Menunggu Evaluasi' ||
                activeTicket.status === 'SELESAI') && (
                <div className="rounded-2xl border border-[#BBD0C2] bg-[#EDF4EF] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#2F4A39]">
                      Keluhan ini sudah lolos verifikasi Humas
                    </p>
                    <p className="text-xs text-[#4C5C51]">
                      Jenis: {activeTicket.identifiedType || activeTicket.category} · Divisi:{' '}
                      {activeTicket.assignedDivision || 'Humas'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailOpen(false);
                      onJumpToView(
                        activeTicket.status === 'Koordinasi & Susun Solusi' ? 'valid' : 'kanal',
                        activeTicket.id
                      );
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {activeTicket.status === 'Koordinasi & Susun Solusi'
                        ? 'Buka di Keluhan Valid'
                        : 'Buka di Kanal Chat'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
