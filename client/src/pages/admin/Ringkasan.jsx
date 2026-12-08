import { useState, useMemo } from "react";
import {
  LuTriangleAlert,
  LuWallet,
  LuShoppingBag,
  LuPackage,
  LuBanknote,
  LuQrCode,
} from "react-icons/lu";
import HeaderHalaman from "../../components/HeaderHalaman";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";
import Tabel, { Td } from "../../components/Tabel";
import FilterSearch from "../../components/FilterSearch";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const REKAP_UANG_HEADERS = [
  "Tanggal",
  "Kas Sistem",
  "Kas Fisik Laci",
  "Selisih",
  "QRIS",
  "Total Omzet",
  "Catatan Shift",
];

const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const CATATAN_SAMPLE = [
  "Uang receh kembalian aman, tidak ada selisih.",
  "Kurang Rp 5.000 salah hitung kembalian sore.",
  "Sesuai sistem.",
  "Lebih Rp 2.000 sisa uang kembalian pelanggan.",
  "Shift sore ramai mahasiswa, kas laci aman.",
  "Kurang Rp 10.000 selisih uang pecahan kecil.",
];

const SELISIH_SAMPLE = [0, -5000, 0, 2000, 0, -10000, 0];

const DEFAULT_REKAP_UANG = Array.from({ length: 15 }, (_, idx) => {
  const date = new Date(2026, 11, 8 - idx);
  const tanggal = `${HARI_SINGKAT[date.getDay()]}, ${date.getDate()} ${BULAN_SINGKAT[date.getMonth()]} ${date.getFullYear()}`;

  const kasSistem = 550000 + ((idx * 45000) % 250000);
  const diff = SELISIH_SAMPLE[idx % SELISIH_SAMPLE.length];
  const kasFisik = kasSistem + diff;
  const qris = 680000 + ((idx * 55000) % 300000);

  return {
    id: idx + 1,
    tanggal,
    kasSistem,
    kasFisik,
    qris,
    catatan: CATATAN_SAMPLE[idx % CATATAN_SAMPLE.length],
  };
});

function KartuPembayaran({
  title,
  amount,
  count,
  percentage = 0,
  description,
  icon,
  amountColor = "text-slate-900",
  badgeClass = "bg-badge-tunai-bg text-badge-tunai-text",
  barColor = "bg-brand-primary",
}) {
  return (
    <div className="p-4 sm:p-5 rounded-xl border border-border-main bg-surface-card flex flex-col justify-between gap-3 min-w-0 h-full">
      <div className="space-y-2.5">
        {/* Baris Atas: Ikon + Judul + Badge Persentase */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {icon && (
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${badgeClass}`}
              >
                {icon}
              </span>
            )}
            <span className="text-xs font-bold text-slate-700 truncate">
              {title}
            </span>
          </div>

          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold shrink-0 ${badgeClass}`}
          >
            {percentage}%
          </span>
        </div>

        {/* Nominal Utama */}
        <strong
          className={`text-lg sm:text-xl font-extrabold block tracking-tight tabular-nums wrap-break-word ${amountColor}`}
        >
          {amount}
        </strong>

        {/* Progress Bar Proporsi */}
        <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>
      </div>

      {/* Footer: Keterangan Lokasi Uang + Jumlah Transaksi */}
      <div className="pt-2 border-t border-border-main/60 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        <span className="text-slate-500 leading-snug">{description}</span>
        {typeof count === "number" && (
          <span className="font-bold text-slate-700 shrink-0">{count} trk</span>
        )}
      </div>
    </div>
  );
}

export default function Ringkasan({
  totalSoldGram = 24150,
  targetSoldGram = 21000,
  totalActiveGram = 18500,
  yesterdayStockGram = 3500,
  rekapUangList = DEFAULT_REKAP_UANG,
}) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const isLowStock = totalActiveGram <= 5000;
  const isTargetReached = totalSoldGram >= targetSoldGram;

  const filteredRekap = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rekapUangList.filter((item) => {
      const diff = item.kasFisik - item.kasSistem;
      const matchStatus =
        filterStatus === "all" ||
        (filterStatus === "sesuai" && diff === 0) ||
        (filterStatus === "selisih" && diff !== 0);

      const matchSearch =
        !q ||
        item.tanggal.toLowerCase().includes(q) ||
        (item.catatan || "").toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [rekapUangList, search, filterStatus]);

  const renderSelisihBadge = (diff) => {
    if (diff === 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-badge-tunai-bg text-badge-tunai-text">
          Rp 0 (Sesuai)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-danger-primary/10 text-danger-primary">
        {diff > 0 ? `+${formatRupiah(diff)}` : formatRupiah(diff)}
      </span>
    );
  };

  return (
    <section className="space-y-6">
      <HeaderHalaman
        title="Ringkasan Keuangan & Stok Hari Ini"
        subtitle="Pantau performa omzet harian, realisasi pemakaian gram cincau, dan status kas laci"
      />

      {/* Kartu Ringkasan */}
      <GridKartuStatistik cols={3}>
        <KartuStatistik
          title="Total Omzet"
          value="Rp 1.450.000"
          valueColor="text-brand-primary"
          icon={<LuWallet className="w-4 h-4" />}
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-badge-tunai-bg text-badge-tunai-text">
              +12%
            </span>
            <span className="text-xs text-slate-500">vs kemarin</span>
          </div>
        </KartuStatistik>

        <KartuStatistik
          title="Cincau Terjual"
          value={formatGram(totalSoldGram)}
          valueColor="text-brand-primary"
          icon={<LuShoppingBag className="w-4 h-4" />}
          subtitle={
            isTargetReached
              ? `Target ${formatGram(targetSoldGram)} tercapai`
              : `Target harian ${formatGram(targetSoldGram)}`
          }
          subColor="text-slate-500"
        />

        <KartuStatistik
          title="Sisa Stok Aktif"
          value={formatGram(totalActiveGram)}
          valueColor={
            isLowStock ? "text-badge-warning-text" : "text-brand-primary"
          }
          icon={<LuPackage className="w-4 h-4" />}
        >
          {yesterdayStockGram > 0 ? (
            <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold bg-badge-warning-bg text-badge-warning-text border border-badge-warning-border gap-1.5">
              <LuTriangleAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{formatGram(yesterdayStockGram)} sisa kemarin</span>
            </div>
          ) : (
            <p className="text-xs text-slate-500 font-medium">
              Semua stok masuk hari ini
            </p>
          )}
        </KartuStatistik>
      </GridKartuStatistik>

      {/* Komposisi Pembayaran */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-border-main shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Komposisi Pembayaran Hari Ini
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan uang fisik di laci kasir dan saldo masuk rekening
              QRIS
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-surface-card border border-border-main text-xs text-slate-700 font-bold w-fit">
            Total 42 Transaksi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <KartuPembayaran
            title="Pembayaran Tunai"
            amount="Rp 650.000"
            count={19}
            percentage={45}
            description="Tersimpan di laci kasir"
            icon={<LuBanknote className="w-4 h-4" />}
            badgeClass="bg-badge-tunai-bg text-badge-tunai-text"
            barColor="bg-brand-primary"
          />
          <KartuPembayaran
            title="Pembayaran QRIS"
            amount="Rp 800.000"
            count={23}
            percentage={55}
            amountColor="text-badge-qris-text"
            description="Masuk rekening usaha"
            icon={<LuQrCode className="w-4 h-4" />}
            badgeClass="bg-badge-qris-bg text-badge-qris-text"
            barColor="bg-badge-qris-text"
          />
        </div>
      </div>

      {/* Tabel Rekap Setoran & Keuangan Harian */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-border-main shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border-main">
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">
              Rekap Keuangan &amp; Tutup Kasir Harian
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Riwayat perbandingan kas tunai sistem, kas fisik laci, dan
              pemasukan QRIS
            </p>
          </div>

          <div className="w-full lg:w-auto">
            <FilterSearch
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Cari tanggal atau catatan..."
              filters={[
                {
                  key: "status",
                  value: filterStatus,
                  onChange: setFilterStatus,
                  options: [
                    { value: "all", label: "Semua Status" },
                    { value: "sesuai", label: "Sesuai Sistem" },
                    { value: "selisih", label: "Ada Selisih" },
                  ],
                },
              ]}
            />
          </div>
        </div>

        <Tabel
          headers={REKAP_UANG_HEADERS}
          data={filteredRekap}
          emptyMessage="Tidak ada data rekap ditemukan."
          mobileCard={(item) => {
            const diff = item.kasFisik - item.kasSistem;
            const totalOmzet = item.kasSistem + item.qris;
            return {
              topLeft: {
                label: "Tanggal",
                value: item.tanggal,
              },
              topRight: {
                label: "Status Kas",
                value: renderSelisihBadge(diff),
              },
              bottomLeft: {
                label: "Total Omzet",
                value: formatRupiah(totalOmzet),
                valueClass: "text-brand-primary",
              },
              details: [
                {
                  label: "Kas Sistem / Fisik",
                  value: `${formatRupiah(item.kasSistem)} / ${formatRupiah(item.kasFisik)}`,
                },
                { label: "QRIS", value: formatRupiah(item.qris) },
                { label: "Catatan", value: item.catatan || "-" },
              ],
            };
          }}
          renderRow={(item) => {
            const diff = item.kasFisik - item.kasSistem;
            const totalOmzet = item.kasSistem + item.qris;
            return (
              <tr key={item.id}>
                <Td className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                  {item.tanggal}
                </Td>
                <Td className="text-slate-700 text-xs whitespace-nowrap">
                  {formatRupiah(item.kasSistem)}
                </Td>
                <Td className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                  {formatRupiah(item.kasFisik)}
                </Td>
                <Td className="whitespace-nowrap">
                  {renderSelisihBadge(diff)}
                </Td>
                <Td className="text-badge-qris-text font-semibold text-xs whitespace-nowrap">
                  {formatRupiah(item.qris)}
                </Td>
                <Td className="font-extrabold text-brand-primary text-xs whitespace-nowrap">
                  {formatRupiah(totalOmzet)}
                </Td>
                <Td className="text-slate-500 text-xs max-w-xs truncate">
                  {item.catatan || "-"}
                </Td>
              </tr>
            );
          }}
        />
      </div>
    </section>
  );
}
