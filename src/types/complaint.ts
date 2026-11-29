export type UserRole = 'masyarakat' | 'humas' | 'divisi';

export type ActiveView = 'peta' | 'valid' | 'kanal';

export type ComplaintCategory = 'Layanan' | 'Fasilitas' | 'Informasi';

export type DivisionName = 'IT' | 'Operasional' | 'Layanan' | 'Humas';

export type TicketStatus =
  | 'Perlu Verifikasi'
  | 'Butuh Info Tambahan'
  | 'Koordinasi & Susun Solusi'
  | 'Menunggu Evaluasi'
  | 'SELESAI';

export type StageStep = 1 | 2 | 3 | 4; // 1: Diterima, 2: Verifikasi, 3: Solusi, 4: Selesai

export interface ChatMessage {
  id: string;
  sender: 'masyarakat' | 'humas';
  authorName: string;
  kind: 'keluhan' | 'minta_info' | 'info_tambahan' | 'solusi' | 'tindak_lanjut';
  text: string;
  timestamp: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export interface CoordinationNote {
  id: string;
  division: DivisionName;
  author: string;
  text: string;
  timestamp: string;
}

export interface EvaluationRecord {
  rating: number; // 1..5
  comment: string;
  submittedAt: string;
}

export interface MapCoordinates {
  x: number; // percentage 8..92
  y: number; // percentage 12..88
}

export interface ComplaintTicket {
  id: string;
  ticketNumber: string;
  reporterName: string;
  location: string;
  district: string;
  mapCoords: MapCoordinates;
  category: ComplaintCategory;
  identifiedType?: string;
  assignedDivision?: DivisionName;
  status: TicketStatus;
  stageStep: StageStep;
  summary: string;
  description: string;
  evidenceUrl?: string;
  evidenceName?: string;
  createdAt: string;
  updatedAt: string;
  infoRequestMessage?: string;
  coordinationReady: boolean;
  coordinationNotes: CoordinationNote[];
  solutionDraft?: string;
  officialResponse?: string;
  messages: ChatMessage[];
  evaluation?: EvaluationRecord;
}

export interface AppNotification {
  id: string;
  ticketId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetView: ActiveView;
}
