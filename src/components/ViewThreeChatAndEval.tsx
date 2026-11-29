import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react';
import { ComplaintTicket, UserRole } from '../types/complaint';
import { StatusBadge } from './StatusBadge';

interface ViewThreeChatAndEvalProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  tickets: ComplaintTicket[];
  allTickets: ComplaintTicket[];
  selectedTicketId: string | null;
  onSelectTicketId: (id: string | null) => void;
  onSendChatMessage: (ticketId: string, sender: 'masyarakat' | 'humas', text: string) => void;
  onSubmitEvaluation: (ticketId: string, rating: number, comment: string) => void;
}

const STAGE_STEPS = [
  { step: 1, label: 'Diterima' },
  { step: 2, label: 'Verifikasi' },
  { step: 3, label: 'Solusi' },
  { step: 4, label: 'Selesai' },
] as const;

const RATING_LABELS: Record<number, string> = {
  1: 'Sangat Kurang',
  2: 'Kurang Memuaskan',
  3: 'Cukup Baik',
  4: 'Puas',
  5: 'Sangat Puas',
};

export function ViewThreeChatAndEval({
  role,
  onChangeRole,
  tickets,
  allTickets,
  selectedTicketId,
  onSelectTicketId,
  onSendChatMessage,
  onSubmitEvaluation,
}: ViewThreeChatAndEvalProps) {
  const [messageInput, setMessageInput] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState('');
  const feedEndRef = useRef<HTMLDivElement>(null);

  // Prioritize tickets with responses or ready for evaluation, fallback to all
  const sortedTickets = [...tickets].sort((a, b) => b.stageStep - a.stageStep);
  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ??
    sortedTickets.find((t) => t.status === 'Menunggu Evaluasi') ??
    sortedTickets[0] ??
    null;

  useEffect(() => {
    setMessageInput('');
    setRating(5);
    setReviewComment('');
  }, [activeTicket?.id]);

  const completedEvaluations = allTickets.filter((t) => t.status === 'SELESAI' && t.evaluation);
  const avgRating =
    completedEvaluations.length > 0
      ? (
          completedEvaluations.reduce((sum, t) => sum + (t.evaluation?.rating ?? 0), 0) /
          completedEvaluations.length
        ).toFixed(1)
      : '—';

  const handleSendFollowUp = (e: FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !messageInput.trim()) return;
    const sender: 'masyarakat' | 'humas' = role === 'masyarakat' ? 'masyarakat' : 'humas';
    onSendChatMessage(activeTicket.id, sender, messageInput.trim());
    setMessageInput('');
    setTimeout(() => {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleEvalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    onSubmitEvaluation(
      activeTicket.id,
      rating,
      reviewComment.trim() || 'Penanganan cepat, jelas, dan solutif.'
    );
  };

  const canEvaluate =
    activeTicket &&
    (activeTicket.status === 'Menunggu Evaluasi' || activeTicket.stageStep >= 3) &&
    !activeTicket.evaluation;

  return (
    <div className="space-y-5">
      {/* Ticket Selector Bar */}
      <section aria-label="Pilih Tiket Percakapan" className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#232B25]">
              Kanal Chat Penanggapan &amp; Evaluasi Pelayanan
            </h2>
            <p className="text-xs text-[#647067]">
              Pantau alur penanganan, komunikasi dua arah dengan Humas, dan beri penilaian layanan.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {sortedTickets.map((t) => {
            const selected = activeTicket?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTicketId(t.id)}
                className={`flex min-h-[44px] flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition-colors shrink-0 cursor-pointer ${
                  selected
                    ? 'border-[#6B8E78] bg-white shadow-xs ring-2 ring-[#6B8E78]/20'
                    : 'border-[#E5DDD0] bg-[#FAF7F2] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] font-bold text-[#2F4A39]">
                    {t.ticketNumber}
                  </span>
                  <span className="text-[11px] text-[#647067]">{t.reporterName}</span>
                </div>
                <span className="mt-0.5 max-w-[200px] truncate text-xs font-medium text-[#232B25]">
                  {t.status}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Main Chat & Evaluation Column */}
        <div className="space-y-4 lg:col-span-8">
          {!activeTicket ? (
            <div className="rounded-3xl border border-[#E5DDD0] bg-white p-8 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-[#6B8E78]" />
              <p className="mt-2 font-display text-sm font-semibold text-[#232B25]">
                Belum ada tiket keluhan yang dipilih
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-[#E5DDD0] bg-white">
              {/* Ticket Header + 4-Step Progress Bar */}
              <div className="border-b border-[#EFEAE1] bg-[#FAF7F2]/75 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-[#374139]">
                        {activeTicket.ticketNumber}
                      </span>
                      <span className="text-[#C7BEB0]">·</span>
                      <span className="text-xs font-medium text-[#3F634D]">
                        {activeTicket.category}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#232B25]">
                      {activeTicket.summary}
                    </h3>
                    <p className="inline-flex items-center gap-1 text-xs text-[#647067]">
                      <MapPin className="h-3.5 w-3.5 text-[#6B8E78]" />
                      <span>
                        {activeTicket.location} ({activeTicket.district})
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={activeTicket.status} />
                </div>

                {/* 4-Milestone Progress Bar */}
                <div aria-label="Progres Penanganan Keluhan" className="pt-1">
                  <div className="relative flex items-center justify-between">
                    {/* Track Background */}
                    <div
                      aria-hidden="true"
                      className="absolute top-4 right-5 left-5 h-1 rounded-full bg-[#E5DDD0]"
                    />
                    {/* Active Track Fill */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: `${((activeTicket.stageStep - 1) / 3) * 100}%`,
                      }}
                      className="absolute top-4 left-5 max-w-[calc(100%-2.5rem)] h-1 rounded-full bg-[#6B8E78] transition-all duration-300"
                    />

                    {STAGE_STEPS.map((item) => {
                      const reached = activeTicket.stageStep >= item.step;
                      const isCurrent = activeTicket.stageStep === item.step;
                      return (
                        <div
                          key={item.step}
                          className="relative z-10 flex flex-col items-center gap-1.5"
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                              reached
                                ? 'border-[#6B8E78] bg-[#6B8E78] text-white'
                                : 'border-[#D8CFC0] bg-white text-[#8B948D]'
                            } ${isCurrent ? 'ring-4 ring-[#6B8E78]/20' : ''}`}
                          >
                            {reached && item.step < activeTicket.stageStep ? (
                              <Check className="h-4 w-4" />
                            ) : activeTicket.status === 'SELESAI' && item.step === 4 ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <span className="font-mono-num">{item.step}</span>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-semibold ${
                              reached ? 'text-[#2F4A39]' : 'text-[#7F8981]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Interactive Conversation Feed */}
              <div className="max-h-[420px] space-y-3.5 overflow-y-auto bg-[#FAF7F2]/40 p-4 sm:p-5">
                {activeTicket.messages.map((msg) => {
                  const isCitizen = msg.sender === 'masyarakat';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isCitizen ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[88%] sm:max-w-[78%] rounded-2xl border px-4 py-3 space-y-1.5 ${
                          isCitizen
                            ? 'rounded-tl-sm border-[#F2C6C2] bg-[#FDF1F0] text-[#2B2020]'
                            : 'rounded-tr-sm border-[#C7DCCF] bg-[#EDF4EF] text-[#1F2E24]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
                          <span
                            className={`font-bold ${
                              isCitizen ? 'text-[#8C3732]' : 'text-[#2F4A39]'
                            }`}
                          >
                            {isCitizen ? 'Masyarakat' : 'Tanggapan Humas'} · {msg.authorName}
                          </span>
                          <span className="font-mono-num text-[10px] text-[#7A7470]">
                            {msg.timestamp}
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">{msg.text}</p>

                        {msg.attachmentUrl && (
                          <div className="pt-1">
                            <img
                              src={msg.attachmentUrl}
                              alt={msg.attachmentName || 'Lampiran'}
                              className="max-h-40 rounded-xl border border-black/10 object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={feedEndRef} />
              </div>

              {/* Kotak Evaluasi Layanan (appears once response delivered) */}
              {canEvaluate && (
                <div className="border-t border-[#E5DDD0] bg-[#FDF8F2] p-4 sm:p-5">
                  <form onSubmit={handleEvalSubmit} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-[#232B25]">
                          Evaluasi Layanan Masyarakat
                        </h4>
                        <p className="text-xs text-[#647067]">
                          Bagaimana penilaian Anda terhadap solusi dari Divisi Humas?
                        </p>
                      </div>
                      {role !== 'masyarakat' && (
                        <button
                          type="button"
                          onClick={() => onChangeRole('masyarakat')}
                          className="rounded-lg border border-[#C95C56] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#8C3732] hover:bg-[#FDF1F0] cursor-pointer"
                        >
                          Simulasikan Sebagai Masyarakat
                        </button>
                      )}
                    </div>

                    {/* 5-Star Clickable Rating */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1" role="group" aria-label="Beri nilai 1 sampai 5 bintang">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= (hoveredStar || rating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoveredStar(star)}
                              onMouseLeave={() => setHoveredStar(0)}
                              onClick={() => setRating(star)}
                              aria-label={`${star} bintang`}
                              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-transform hover:scale-110 cursor-pointer"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  filled
                                    ? 'fill-[#E09F3E] text-[#C98520]'
                                    : 'text-[#C8C0B4]'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-xs font-semibold text-[#6E4B15]">
                        {RATING_LABELS[hoveredStar || rating]} ({hoveredStar || rating}/5)
                      </span>
                    </div>

                    <textarea
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Tuliskan ulasan singkat mengenai kecepatan dan kejelasan penanganan..."
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-xs text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6B8E78] px-5 py-2 text-xs font-semibold text-white hover:bg-[#597A65] transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Kirim Evaluasi &amp; Selesaikan Tiket</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Completed Evaluation Receipt */}
              {activeTicket.evaluation && (
                <div className="border-t border-[#C7DCCF] bg-[#EDF4EF] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-[#2F4A39]" />
                      <h4 className="font-display text-sm font-bold text-[#2F4A39]">
                        Tiket SELESAI · Evaluasi Tercatat
                      </h4>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= activeTicket.evaluation!.rating
                              ? 'fill-[#E09F3E] text-[#C98520]'
                              : 'text-[#C2CCC5]'
                          }`}
                        />
                      ))}
                      <span className="font-mono-num ml-1 text-xs font-bold text-[#2F4A39]">
                        {activeTicket.evaluation.rating}/5
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[#374B3E]">
                    &ldquo;{activeTicket.evaluation.comment}&rdquo; —{' '}
                    <span className="font-mono-num text-[11px] text-[#5C7062]">
                      {activeTicket.evaluation.submittedAt}
                    </span>
                  </p>
                </div>
              )}

              {/* Bottom Message Input Bar */}
              <form
                onSubmit={handleSendFollowUp}
                className="flex items-center gap-2 border-t border-[#EFEAE1] bg-white p-3 sm:p-4"
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={
                    role === 'masyarakat'
                      ? 'Kirim pesan tindak lanjut atau informasi tambahan sebagai Masyarakat...'
                      : 'Kirim balasan tindak lanjut sebagai Staf Humas...'
                  }
                  className="flex-1 rounded-xl border border-[#DDD5C7] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  aria-label="Kirim pesan"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#6B8E78] px-4 py-2 text-xs font-semibold text-white hover:bg-[#597A65] disabled:opacity-45 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Rekap Statistik Evaluasi Humas */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-[#E5DDD0] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FDF1F0] text-[#8C3732] border border-[#F2C6C2]">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#232B25]">
                  Rekap Statistik Evaluasi Humas
                </h3>
                <p className="text-[11px] text-[#647067]">
                  Ringkasan kepuasan masyarakat atas solusi resmi
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ECE5D9] bg-[#FAF7F2] p-3">
                <p className="text-[11px] font-medium text-[#647067]">Tiket Selesai</p>
                <p className="font-mono-num mt-1 text-2xl font-bold text-[#2F4A39]">
                  {completedEvaluations.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE5D9] bg-[#FAF7F2] p-3">
                <p className="text-[11px] font-medium text-[#647067]">Rata-rata Bintang</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="font-mono-num text-2xl font-bold text-[#232B25]">
                    {avgRating}
                  </span>
                  <Star className="h-4.5 w-4.5 fill-[#E09F3E] text-[#C98520]" />
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#F0EAE0] pt-3">
              <p className="text-xs font-bold text-[#232B25]">Riwayat Ulasan Masuk</p>
              {completedEvaluations.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#DFD7CA] bg-[#FAF7F2] p-4 text-center text-xs text-[#647067]">
                  Belum ada evaluasi terkirim. Kirim evaluasi bintang pada tiket{' '}
                  <strong>HMS-2026-011</strong> untuk melihat rekap statistik terisi otomatis.
                </p>
              ) : (
                <ul className="space-y-2">
                  {completedEvaluations.map((t) => (
                    <li
                      key={t.id}
                      className="rounded-2xl border border-[#ECE5D9] bg-[#FAF7F2] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#232B25]">{t.reporterName}</span>
                        <span className="font-mono-num inline-flex items-center gap-1 font-bold text-[#8C5B10]">
                          {t.evaluation?.rating}/5 ★
                        </span>
                      </div>
                      <p className="text-[11px] text-[#556058]">
                        &ldquo;{t.evaluation?.comment}&rdquo;
                      </p>
                      <p className="font-mono-num text-[10px] text-[#7A847C]">
                        {t.ticketNumber} · Divisi {t.assignedDivision || 'Humas'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
