import { ChangeEvent, FormEvent, useState } from 'react';
import { ImagePlus, MapPin, Trash2, X } from 'lucide-react';
import { CATEGORIES, DISTRICT_COORDS } from '../data/initialComplaints';
import { ComplaintCategory, MapCoordinates } from '../types/complaint';

interface NewComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    reporterName: string;
    location: string;
    district: string;
    mapCoords: MapCoordinates;
    category: ComplaintCategory;
    description: string;
    evidenceUrl?: string;
    evidenceName?: string;
  }) => void;
}

const DISTRICT_OPTIONS = ['Kec. Tengah', 'Kec. Utara', 'Kec. Selatan', 'Kec. Timur'];

export function NewComplaintModal({ isOpen, onClose, onSubmit }: NewComplaintModalProps) {
  const [reporterName, setReporterName] = useState('');
  const [district, setDistrict] = useState('Kec. Tengah');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Layanan');
  const [description, setDescription] = useState('');
  const [mapCoords, setMapCoords] = useState<MapCoordinates>({ x: 48, y: 46 });
  const [evidenceUrl, setEvidenceUrl] = useState<string | undefined>(undefined);
  const [evidenceName, setEvidenceName] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const preset = DISTRICT_COORDS[nextDistrict];
    if (preset) {
      setMapCoords({
        x: Math.min(88, Math.max(12, preset.x + Math.round((Math.random() - 0.5) * 8))),
        y: Math.min(84, Math.max(16, preset.y + Math.round((Math.random() - 0.5) * 8))),
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEvidenceName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEvidenceUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMiniMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setMapCoords({
      x: Math.min(90, Math.max(10, x)),
      y: Math.min(86, Math.max(14, y)),
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reporterName.trim() || !location.trim() || !description.trim()) {
      setErrorMsg('Mohon lengkapi nama pelapor, lokasi kejadian, dan deskripsi keluhan.');
      return;
    }

    onSubmit({
      reporterName: reporterName.trim(),
      location: location.trim(),
      district,
      mapCoords,
      category,
      description: description.trim(),
      evidenceUrl,
      evidenceName,
    });

    setReporterName('');
    setLocation('');
    setDescription('');
    setEvidenceUrl(undefined);
    setEvidenceName(undefined);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-keluhan-baru-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#232B25]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#E4DDD1] bg-[#FAF7F2] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#D6CEC0] sm:hidden" />

        <div className="flex items-start justify-between gap-3 border-b border-[#E5DDD0] pb-3.5">
          <div>
            <h2
              id="modal-keluhan-baru-title"
              className="font-display text-lg font-bold text-[#232B25]"
            >
              Menerima Keluhan Masyarakat
            </h2>
            <p className="mt-0.5 text-xs text-[#647067]">
              Laporan baru otomatis berstatus Perlu Verifikasi dan tampil pada peta keluhan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#E4DDD1] bg-white text-[#556058] hover:text-[#232B25] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-[#E7B6B1] bg-[#FDF1F0] px-3.5 py-2.5 text-xs font-medium text-[#8C3732]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="nama-pelapor" className="mb-1.5 block text-xs font-semibold text-[#374139]">
                Nama Pelapor
              </label>
              <input
                id="nama-pelapor"
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Contoh: Siti Aminah"
                className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="wilayah-kejadian" className="mb-1.5 block text-xs font-semibold text-[#374139]">
                Wilayah / Kecamatan
              </label>
              <select
                id="wilayah-kejadian"
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#232B25] focus:border-[#6B8E78] focus:outline-none"
              >
                {DISTRICT_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="lokasi-kejadian" className="mb-1.5 block text-xs font-semibold text-[#374139]">
              Lokasi Kejadian
            </label>
            <input
              id="lokasi-kejadian"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Loket Pendaftaran Puskesmas Kec. Tengah"
              className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
            />
          </div>

          {/* Interactive Pin Placement */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#374139]">
                Titik Pin Peta (klik untuk sesuaikan)
              </span>
              <span className="font-mono-num text-[11px] text-[#647067]">
                X:{mapCoords.x}% · Y:{mapCoords.y}%
              </span>
            </div>
            <div
              onClick={handleMiniMapClick}
              className="relative h-24 w-full cursor-crosshair overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFE9DC]"
            >
              <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 bg-white/80" />
              <div className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-white/80" />
              <div
                style={{ left: `${mapCoords.x}%`, top: `${mapCoords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C95C56] text-white shadow-md ring-4 ring-[#F2C6C2]"
              >
                <MapPin className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>

          {/* Category */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#374139]">
              Kategori Keluhan
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6B8E78] bg-[#6B8E78] text-white'
                        : 'border-[#DDD5C7] bg-white text-[#47524A] hover:border-[#6B8E78]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="deskripsi-keluhan" className="mb-1.5 block text-xs font-semibold text-[#374139]">
              Deskripsi Keluhan
            </label>
            <textarea
              id="deskripsi-keluhan"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kronologi, kendala yang dialami, atau kondisi fasilitas yang perlu ditangani..."
              className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#232B25] placeholder-[#949D96] focus:border-[#6B8E78] focus:outline-none"
            />
          </div>

          {/* Upload Bukti */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#374139]">
              Upload Bukti Foto (Opsional)
            </span>
            {evidenceUrl ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#DDD5C7] bg-white p-2.5">
                <img
                  src={evidenceUrl}
                  alt={evidenceName || 'Preview bukti keluhan'}
                  className="h-14 w-20 rounded-lg object-cover border border-[#E5DDD0]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#232B25]">{evidenceName}</p>
                  <p className="text-[11px] text-[#647067]">Siap dilampirkan ke tiket</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceUrl(undefined);
                    setEvidenceName(undefined);
                  }}
                  aria-label="Hapus foto bukti"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#9E4747] hover:bg-[#FDF1F0] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBBFAD] bg-white px-4 py-3 text-xs font-medium text-[#4E5951] hover:border-[#6B8E78] hover:text-[#2F4A39] transition-colors">
                <ImagePlus className="h-4 w-4 text-[#6B8E78]" />
                <span>Pilih foto bukti dari perangkat (JPG / PNG)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#4E5951] hover:bg-[#F3EDE3] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#6B8E78] px-5 py-2 text-xs font-semibold text-white hover:bg-[#597A65] transition-colors cursor-pointer"
            >
              Kirim Keluhan Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
