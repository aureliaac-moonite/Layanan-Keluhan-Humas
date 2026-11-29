import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { NewComplaintModal } from './components/NewComplaintModal';
import { RoleToolbar } from './components/RoleToolbar';
import { ViewOneMapAndQueue } from './components/ViewOneMapAndQueue';
import { ViewThreeChatAndEval } from './components/ViewThreeChatAndEval';
import { ViewTwoValidAndCoordination } from './components/ViewTwoValidAndCoordination';
import { INITIAL_COMPLAINTS, INITIAL_NOTIFICATIONS } from './data/initialComplaints';
import {
  ActiveView,
  AppNotification,
  ComplaintCategory,
  ComplaintTicket,
  DivisionName,
  MapCoordinates,
  UserRole,
} from './types/complaint';

const STORAGE_TICKETS_KEY = 'layanan_humas_tickets_v1';
const STORAGE_NOTIFS_KEY = 'layanan_humas_notifs_v1';
const STORAGE_ROLE_KEY = 'layanan_humas_role_v1';

function getCurrentTimeLabel(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `Hari ini, ${hh}.${mm} WIB`;
}

export default function App() {
  const [tickets, setTickets] = useState<ComplaintTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TICKETS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial seed data
    }
    return INITIAL_COMPLAINTS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTIFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [role, setRole] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ROLE_KEY);
      if (saved === 'masyarakat' || saved === 'humas' || saved === 'divisi') {
        return saved;
      }
    } catch {
      // Fallback
    }
    return 'humas';
  });

  const [activeView, setActiveView] = useState<ActiveView>('peta');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ComplaintCategory>('Semua');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Semua Wilayah');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    INITIAL_COMPLAINTS[0].id
  );
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    targetView?: ActiveView;
    targetTicketId?: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
    } catch {
      // Ignore storage quota errors
    }
  }, [tickets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIFS_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ROLE_KEY, role);
    } catch {
      // Ignore
    }
  }, [role]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const pushNotification = (
    ticketId: string,
    title: string,
    message: string,
    targetView: ActiveView
  ) => {
    const now = new Date();
    const timeShort = `${String(now.getHours()).padStart(2, '0')}.${String(
      now.getMinutes()
    ).padStart(2, '0')} WIB`;

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        ticketId,
        title,
        message,
        timestamp: timeShort,
        read: false,
        targetView,
      },
      ...prev,
    ]);
  };

  // Global filtered tickets (by district, search, and category for View 1)
  const baseFilteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const matchDistrict =
        selectedDistrict === 'Semua Wilayah' || t.district === selectedDistrict;
      const matchSearch =
        !q ||
        t.ticketNumber.toLowerCase().includes(q) ||
        t.reporterName.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return matchDistrict && matchSearch;
    });
  }, [tickets, selectedDistrict, searchQuery]);

  const viewOneTickets = useMemo(() => {
    return baseFilteredTickets.filter(
      (t) => selectedCategory === 'Semua' || t.category === selectedCategory
    );
  }, [baseFilteredTickets, selectedCategory]);

  const viewCounts = useMemo(
    () => ({
      peta: tickets.filter(
        (t) => t.status === 'Perlu Verifikasi' || t.status === 'Butuh Info Tambahan'
      ).length,
      valid: tickets.filter((t) => t.status === 'Koordinasi & Susun Solusi').length,
      kanal: tickets.filter(
        (t) => t.status === 'Menunggu Evaluasi' || t.status === 'SELESAI'
      ).length,
    }),
    [tickets]
  );

  // Handlers
  const handleCreateComplaint = (payload: {
    reporterName: string;
    location: string;
    district: string;
    mapCoords: MapCoordinates;
    category: ComplaintCategory;
    description: string;
    evidenceUrl?: string;
    evidenceName?: string;
  }) => {
    const timeLabel = getCurrentTimeLabel();
    const nextNum = 15 + tickets.length - INITIAL_COMPLAINTS.length;
    const ticketNumber = `HMS-2026-${String(nextNum).padStart(3, '0')}`;
    const newId = `tiket-${Date.now()}`;
    const summary =
      payload.description.length > 82
        ? `${payload.description.slice(0, 79).trim()}...`
        : payload.description;

    const newTicket: ComplaintTicket = {
      id: newId,
      ticketNumber,
      reporterName: payload.reporterName,
      location: payload.location,
      district: payload.district,
      mapCoords: payload.mapCoords,
      category: payload.category,
      status: 'Perlu Verifikasi',
      stageStep: 1,
      summary,
      description: payload.description,
      evidenceUrl: payload.evidenceUrl,
      evidenceName: payload.evidenceName,
      createdAt: timeLabel,
      updatedAt: timeLabel,
      coordinationReady: false,
      coordinationNotes: [],
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'masyarakat',
          authorName: payload.reporterName,
          kind: 'keluhan',
          text: payload.description,
          timestamp: timeLabel,
          attachmentUrl: payload.evidenceUrl,
          attachmentName: payload.evidenceName,
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSelectedCategory('Semua');
    setSelectedTicketId(newId);
    pushNotification(
      newId,
      'Keluhan Baru Diterima',
      `${payload.reporterName} mengirim laporan di ${payload.location} (${ticketNumber}).`,
      'peta'
    );
    setToast({
      message: `Tiket ${ticketNumber} diterima dengan status Perlu Verifikasi.`,
    });
  };

  const handleRequestAdditionalInfo = (ticketId: string, message: string) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Butuh Info Tambahan',
          stageStep: 2,
          updatedAt: timeLabel,
          infoRequestMessage: message,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'humas',
              authorName: 'Staf Humas',
              kind: 'minta_info',
              text: message,
              timestamp: timeLabel,
            },
          ],
        };
      })
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      'Permintaan Informasi Tambahan',
      `Humas meminta kelengkapan data untuk tiket ${target?.ticketNumber || ''}.`,
      'peta'
    );
    setToast({
      message: 'Permintaan informasi tambahan terkirim ke pelapor. Status: Butuh Info Tambahan.',
    });
  };

  const handleSubmitAdditionalInfo = (
    ticketId: string,
    replyText: string,
    attachmentUrl?: string,
    attachmentName?: string
  ) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Perlu Verifikasi',
          stageStep: 1,
          updatedAt: timeLabel,
          infoRequestMessage: undefined,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'masyarakat',
              authorName: t.reporterName,
              kind: 'info_tambahan',
              text: replyText,
              timestamp: timeLabel,
              attachmentUrl,
              attachmentName,
            },
          ],
        };
      })
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      'Informasi Tambahan Dilengkapi',
      `${target?.reporterName || 'Pelapor'} melengkapi data tiket ${
        target?.ticketNumber || ''
      }. Status kembali ke Perlu Verifikasi.`,
      'peta'
    );
    setToast({
      message:
        'Informasi tambahan berhasil dikirim! Tiket otomatis kembali ke antrean Perlu Verifikasi.',
    });
  };

  const handleValidateTicket = (
    ticketId: string,
    identifiedType: string,
    assignedDivision: DivisionName
  ) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Koordinasi & Susun Solusi',
          stageStep: 2,
          identifiedType,
          assignedDivision,
          updatedAt: timeLabel,
          coordinationNotes: [
            ...t.coordinationNotes,
            {
              id: `coord-${Date.now()}`,
              division: 'Humas',
              author: 'Staf Humas',
              text: `Keluhan dinyatakan VALID (${identifiedType}). Diteruskan ke Divisi ${assignedDivision} untuk tindak lanjut.`,
              timestamp: timeLabel,
            },
          ],
        };
      })
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      'Keluhan Tervalidasi',
      `Tiket ${target?.ticketNumber || ''} valid dan didisposisikan ke Divisi ${assignedDivision}.`,
      'valid'
    );
    setToast({
      message: `Tiket ${target?.ticketNumber || ''} dinyatakan Valid dan dipindahkan ke Tampilan 2.`,
      actionLabel: 'Buka Keluhan Valid',
      targetView: 'valid',
      targetTicketId: ticketId,
    });
  };

  const handleAssignDivision = (ticketId: string, division: DivisionName) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, assignedDivision: division, updatedAt: getCurrentTimeLabel() }
          : t
      )
    );
  };

  const handleToggleCoordinationReady = (ticketId: string, ready: boolean) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, coordinationReady: ready, updatedAt: getCurrentTimeLabel() }
          : t
      )
    );
  };

  const handleAddCoordinationNote = (
    ticketId: string,
    division: DivisionName,
    text: string
  ) => {
    const timeLabel = getCurrentTimeLabel();
    const authorMap: Record<DivisionName, string> = {
      IT: 'Tim Teknis IT',
      Operasional: 'Koordinator Lapangan',
      Layanan: 'Supervisor Loket',
      Humas: 'Staf Humas',
    };

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: timeLabel,
              coordinationNotes: [
                ...t.coordinationNotes,
                {
                  id: `coord-${Date.now()}`,
                  division,
                  author: authorMap[division],
                  text,
                  timestamp: timeLabel,
                },
              ],
            }
          : t
      )
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      `Catatan Divisi ${division}`,
      `Pembaruan koordinasi pada tiket ${target?.ticketNumber || ''}.`,
      'valid'
    );
  };

  const handleSaveSolutionDraft = (ticketId: string, draft: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, solutionDraft: draft } : t))
    );
  };

  const handlePublishOfficialResponse = (ticketId: string, responseText: string) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Menunggu Evaluasi',
          stageStep: 3,
          officialResponse: responseText,
          solutionDraft: responseText,
          updatedAt: timeLabel,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'humas',
              authorName: 'Tanggapan Resmi Humas',
              kind: 'solusi',
              text: responseText,
              timestamp: timeLabel,
            },
          ],
        };
      })
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      'Tanggapan Resmi Disampaikan',
      `Solusi tiket ${target?.ticketNumber || ''} telah dikirim ke kanal chat masyarakat.`,
      'kanal'
    );
    setSelectedTicketId(ticketId);
    setActiveView('kanal');
    setToast({
      message:
        'Tanggapan resmi telah disampaikan ke masyarakat dan siap dievaluasi di Kanal Chat.',
    });
  };

  const handleSendChatMessage = (
    ticketId: string,
    sender: 'masyarakat' | 'humas',
    text: string
  ) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          updatedAt: timeLabel,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender,
              authorName: sender === 'masyarakat' ? t.reporterName : 'Staf Humas',
              kind: 'tindak_lanjut',
              text,
              timestamp: timeLabel,
            },
          ],
        };
      })
    );
  };

  const handleSubmitEvaluation = (ticketId: string, rating: number, comment: string) => {
    const timeLabel = getCurrentTimeLabel();
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'SELESAI',
          stageStep: 4,
          updatedAt: timeLabel,
          evaluation: {
            rating,
            comment,
            submittedAt: timeLabel,
          },
        };
      })
    );

    const target = tickets.find((t) => t.id === ticketId);
    pushNotification(
      ticketId,
      'Evaluasi Layanan Selesai',
      `${target?.reporterName || 'Pelapor'} memberi nilai ${rating}/5 bintang untuk tiket ${
        target?.ticketNumber || ''
      }.`,
      'kanal'
    );
    setToast({
      message: `Terima kasih! Status tiket ${
        target?.ticketNumber || ''
      } resmi SELESAI dan tercatat di rekap evaluasi.`,
    });
  };

  const handleResetSimulation = () => {
    setTickets(INITIAL_COMPLAINTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedCategory('Semua');
    setSelectedDistrict('Semua Wilayah');
    setSearchQuery('');
    setSelectedTicketId(INITIAL_COMPLAINTS[0].id);
    setActiveView('peta');
    setToast({
      message: 'Data simulasi berhasil dikembalikan ke 4 kondisi alur kerja awal.',
    });
  };

  const handleJumpToView = (view: ActiveView, ticketId?: string) => {
    if (ticketId) setSelectedTicketId(ticketId);
    setActiveView(view);
  };

  const handleClickNotification = (notif: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    setSelectedTicketId(notif.ticketId);
    setActiveView(notif.targetView);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#232B25] flex flex-col">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={setSelectedDistrict}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClickNotification={handleClickNotification}
        viewCounts={viewCounts}
      />

      <RoleToolbar
        role={role}
        onChangeRole={setRole}
        onResetSimulation={handleResetSimulation}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 md:pb-12">
        {activeView === 'peta' && (
          <ViewOneMapAndQueue
            role={role}
            onChangeRole={setRole}
            tickets={viewOneTickets}
            allTicketsCount={baseFilteredTickets.length}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedTicketId={selectedTicketId}
            onSelectTicketId={setSelectedTicketId}
            onOpenNewModal={() => setNewModalOpen(true)}
            onRequestAdditionalInfo={handleRequestAdditionalInfo}
            onSubmitAdditionalInfo={handleSubmitAdditionalInfo}
            onValidateTicket={handleValidateTicket}
            onJumpToView={handleJumpToView}
          />
        )}

        {activeView === 'valid' && (
          <ViewTwoValidAndCoordination
            role={role}
            onChangeRole={setRole}
            tickets={baseFilteredTickets}
            selectedTicketId={selectedTicketId}
            onSelectTicketId={setSelectedTicketId}
            onAssignDivision={handleAssignDivision}
            onToggleCoordinationReady={handleToggleCoordinationReady}
            onAddCoordinationNote={handleAddCoordinationNote}
            onSaveSolutionDraft={handleSaveSolutionDraft}
            onPublishOfficialResponse={handlePublishOfficialResponse}
            onJumpToView={handleJumpToView}
          />
        )}

        {activeView === 'kanal' && (
          <ViewThreeChatAndEval
            role={role}
            onChangeRole={setRole}
            tickets={baseFilteredTickets}
            allTickets={tickets}
            selectedTicketId={selectedTicketId}
            onSelectTicketId={setSelectedTicketId}
            onSendChatMessage={handleSendChatMessage}
            onSubmitEvaluation={handleSubmitEvaluation}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        activeView={activeView}
        onSelectView={setActiveView}
        viewCounts={viewCounts}
      />

      {/* New Complaint Modal */}
      <NewComplaintModal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onSubmit={handleCreateComplaint}
      />

      {/* Feedback Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#6B8E78] bg-[#232B25] px-4 py-3 text-xs text-white shadow-xl md:bottom-6 md:left-auto"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4.5 w-4.5 text-[#9BC4AA] shrink-0" />
            <span className="leading-snug">{toast.message}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {toast.actionLabel && toast.targetView && (
              <button
                type="button"
                onClick={() => {
                  handleJumpToView(toast.targetView!, toast.targetTicketId);
                  setToast(null);
                }}
                className="rounded-lg bg-[#6B8E78] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#597A65] cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
