import { useState, useMemo } from "react";
import { LuCheck } from "react-icons/lu";
import HeaderHalaman from "../../components/HeaderHalaman";
import FilterSearch from "../../components/FilterSearch";
import Tabel, { Td } from "../../components/Tabel";
import KartuStatistik, {
  GridKartuStatistik,
} from "../../components/KartuStatistik";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const INITIAL_TRANSACTIONS = [
  {
    id: "INV-20261120-042",
    time: "14:25",
    itemsSummary: "2x Es Cincau",
    totalGram: 300,
    method: "QRIS",
    total: 18000,
  },
  {
    id: "INV-20261120-041",
    time: "14:10",
    itemsSummary: "1x Es Cincau",
    totalGram: 150,
    method: "TUNAI",
    total: 9000,
  },
  {
    id: "INV-20261120-040",
    time: "13:55",
    itemsSummary: "3x Es Cincau",
    totalGram: 450,
    method: "TUNAI",
    total: 27000,
  },
  {
    id: "INV-20261120-039",
    time: "13:30",
    itemsSummary: "1x Es Cincau",
    totalGram: 150,
    method: "QRIS",
    total: 9000,
  },
];

const TRANSAKSI_HEADERS = [
  "Waktu",
  "Item Terjual",
  "Cincau Terpakai",
  "Metode",
  "Total",
];

export default function RiwayatTransaksi({
  transactions = INITIAL_TRANSACTIONS,
  shiftInfo = "Selasa, 20 November 2026 • Shift Pegawai: Siti Aminah",
  targetGram = 21000,
}) {
  const [subTab, setSubTab] = useState("list"); // "list" | "rekap"
  const [search, setSearch] = useState("");
  const [filterMethod, setFilterMethod] = useState("all");

  // State Rekap Tutup Kasir
  const [actualCash, setActualCash] = useState("650000");
  const [shiftNote, setShiftNote] = useState("");
  const [savedNotif, setSavedNotif] = useState(false);

  const summary = useMemo(() => {
    const omzet = 1450000;
    const tunai = 650000;
    const qris = 800000;
    const totalGram = 24150;
    return { omzet, tunai, qris, totalGram, count: 42 };
  }, []);

  const keyword = search.trim().toLowerCase();

  const filteredTransactions = transactions.filter((trx) => {
    const matchMethod = filterMethod === "all" || trx.method === filterMethod;
    const matchSearch =
      !keyword ||
      [trx.itemsSummary, trx.method, trx.time].some((val) =>
        String(val).toLowerCase().includes(keyword),
      );
    return matchMethod && matchSearch;
  });

  const cashDiff = (Number(actualCash) || 0) - summary.tunai;

  const handleSaveRecap = (e) => {
    e.preventDefault();
    setSavedNotif(true);
    setTimeout(() => setSavedNotif(false), 3500);
  };

  const renderMethodBadge = (method) => (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
        method === "QRIS"
          ? "bg-badge-qris-bg text-badge-qris-text"
          : "bg-badge-tunai-bg text-badge-tunai-text"
      }`}
    >
      {method}
    </span>
  );

  return (
    <section className="space-y-6">
      {/* Header Halaman + Switcher Sub-Tab */}
      <HeaderHalaman
        title="Riwayat Transaksi & Rekap Shift"
        subtitle={shiftInfo}
      >
        <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-white border border-border-main shadow-2xs w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setSubTab("list")}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
              subTab === "list"
                ? "bg-brand-header text-slate-950 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Per Penjualan Masuk
          </button>

          <button
            type="button"
            onClick={() => setSubTab("rekap")}
            className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
              subTab === "rekap"
                ? "bg-brand-header text-slate-950 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Rekap 1 Hari Penuh
          </button>
        </div>
      </HeaderHalaman>

      {/* SUB-TAB 1: PER PENJUALAN MASUK */}
      {subTab === "list" && (
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-border-main shadow-2xs space-y-5">
          {/* Header & Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border-main">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Daftar Penjualan Masuk
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Menampilkan {filteredTransactions.length} transaksi masuk
              </p>
            </div>

            <div className="w-full lg:w-auto">
              <FilterSearch
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Cari menu atau jam..."
                filters={[
                  {
                    key: "metode",
                    value: filterMethod,
                    onChange: setFilterMethod,
                    options: [
                      { value: "all", label: "Semua Metode" },
                      { value: "TUNAI", label: "Tunai" },
                      { value: "QRIS", label: "QRIS" },
                    ],
                  },
                ]}
              />
            </div>
          </div>

          {/* Tabel & Mobile Card */}
          <Tabel
            headers={TRANSAKSI_HEADERS}
            data={filteredTransactions}
            emptyMessage="Tidak ada transaksi ditemukan."
            mobileCard={(item) => ({
              topLeft: {
                label: "Waktu Transaksi",
                value: `Pukul ${item.time}`,
              },
              topRight: {
                label: "Metode",
                value: renderMethodBadge(item.method),
              },
              bottomLeft: {
                label: "Total & Cincau Terpakai",
                value: `${formatRupiah(item.total)} • ${formatGram(item.totalGram)}`,
                valueClass: "text-brand-primary",
              },
              details: [{ label: "Item Terjual", value: item.itemsSummary }],
            })}
            renderRow={(item) => (
              <tr key={item.id}>
                <Td className="text-slate-500 text-xs font-medium whitespace-nowrap">
                  {item.time}
                </Td>
                <Td className="font-semibold text-slate-900 text-xs">
                  {item.itemsSummary}
                </Td>
                <Td className="text-slate-600 text-xs font-semibold whitespace-nowrap">
                  {formatGram(item.totalGram)}
                </Td>
                <Td className="text-center whitespace-nowrap">
                  {renderMethodBadge(item.method)}
                </Td>
                <Td className="font-extrabold text-brand-primary text-xs whitespace-nowrap">
                  {formatRupiah(item.total)}
                </Td>
              </tr>
            )}
          />

          {/* Bar Ringkasan Bawah */}
          <div className="p-4 rounded-xl bg-surface-card border border-border-main space-y-3">
            <span className="text-xs font-bold text-slate-800 block">
              Rekap 1 Hari Penuh
            </span>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-border-main/70 min-w-0">
                <span className="text-[11px] text-slate-500 block truncate">
                  Total Omzet
                </span>
                <strong className="text-sm font-extrabold text-brand-primary block mt-0.5 wrap-break-word">
                  {formatRupiah(summary.omzet)}
                </strong>
              </div>

              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-border-main/70 min-w-0">
                <span className="text-[11px] text-slate-500 block truncate">
                  Total Tunai
                </span>
                <strong className="text-sm font-bold text-slate-900 block mt-0.5 wrap-break-word">
                  {formatRupiah(summary.tunai)}
                </strong>
              </div>

              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-border-main/70 min-w-0">
                <span className="text-[11px] text-slate-500 block truncate">
                  Total QRIS
                </span>
                <strong className="text-sm font-bold text-slate-900 block mt-0.5 wrap-break-word">
                  {formatRupiah(summary.qris)}
                </strong>
              </div>

              <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-border-main/70 min-w-0">
                <span className="text-[11px] text-slate-500 block truncate">
                  Cincau Terjual
                </span>
                <strong className="text-sm font-bold text-slate-900 block mt-0.5 wrap-break-word">
                  {formatGram(summary.totalGram)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: REKAP 1 HARI PENUH */}
      {subTab === "rekap" && (
        <div className="space-y-6">
          <GridKartuStatistik cols={4}>
            <KartuStatistik
              title="Total Omzet Hari Ini"
              value={formatRupiah(summary.omzet)}
              subtitle={`Dari ${summary.count} transaksi berhasil`}
            />
            <KartuStatistik
              title="Total Pembayaran Tunai"
              value={formatRupiah(summary.tunai)}
              subtitle="Wajib sesuai dengan kas laci"
            />
            <KartuStatistik
              title="Total Pembayaran QRIS"
              value={formatRupiah(summary.qris)}
              subtitle="Terkonfirmasi otomatis"
              subColor="text-badge-tunai-text"
            />
            <KartuStatistik
              title="Total Cincau Terjual"
              value={formatGram(summary.totalGram)}
              subtitle={`Target harian: ${formatGram(targetGram)}`}
              subColor="text-badge-tunai-text"
            />
          </GridKartuStatistik>

          <form
            onSubmit={handleSaveRecap}
            className="bg-white rounded-2xl p-4 sm:p-6 border border-border-main shadow-2xs space-y-5 sm:space-y-6"
          >
            {/* Header Form */}
            <div className="pb-4 border-b border-border-main">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Laporan Tutup Kasir (Setor Kas Fisik Aktual)
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Hitung uang tunai fisik di laci kasir saat pergantian/tutup
                shift. Selisih akan langsung terpantau di Dashboard Admin.
              </p>
            </div>

            {savedNotif && (
              <div className="p-3.5 rounded-xl bg-badge-tunai-bg text-badge-tunai-text text-xs font-semibold flex items-center gap-2">
                <LuCheck className="w-4 h-4 shrink-0" />
                <span>Rekap tutup kasir berhasil disimpan.</span>
              </div>
            )}

            {/* Perbandingan Kas Sistem vs Kas Fisik Aktual */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Kas Sistem */}
              <div className="p-4 rounded-xl bg-surface-card border border-border-main flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Kas Tunai Tercatat Sistem
                </span>
                <strong className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5">
                  {formatRupiah(summary.tunai)}
                </strong>
                <span className="text-[11px] text-slate-400 mt-1">
                  Otomatis dari transaksi tunai hari ini
                </span>
              </div>

              {/* Input Kas Fisik Aktual */}
              <div className="p-4 rounded-xl bg-surface-card border border-border-main space-y-2">
                <label
                  htmlFor="kas-aktual-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  Kas Fisik Aktual di Laci
                </label>

                <div className="flex items-stretch gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      Rp
                    </span>
                    <input
                      id="kas-aktual-input"
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="0"
                      value={
                        actualCash !== ""
                          ? new Intl.NumberFormat("id-ID").format(
                              Number(actualCash),
                            )
                          : ""
                      }
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        setActualCash(digits);
                      }}
                      className="w-full pl-9 pr-3.5 py-2.5 text-right text-sm font-extrabold text-slate-900 bg-white border border-border-main rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setActualCash(String(summary.tunai))}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-brand-mint hover:bg-brand-mint-hover text-brand-primary transition shrink-0 cursor-pointer"
                  >
                    Sesuai Sistem
                  </button>
                </div>

                <span className="text-[11px] text-slate-400 block">
                  Ketik jumlah uang fisik atau klik &ldquo;Sesuai Sistem&rdquo;
                </span>
              </div>
            </div>

            {/* Catatan Shift */}
            <div className="space-y-1.5">
              <label
                htmlFor="catatan-shift-input"
                className="block text-xs font-bold text-slate-700"
              >
                Catatan Shift{" "}
                <span className="text-slate-400 font-normal">(Opsional)</span>
              </label>
              <input
                id="catatan-shift-input"
                type="text"
                value={shiftNote}
                onChange={(e) => setShiftNote(e.target.value)}
                placeholder="Contoh: Uang receh kembalian aman, tidak ada selisih."
                className="w-full py-2.5 px-3.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 bg-white border border-border-main rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>

            {/* Footer Status Selisih & Tombol Simpan */}
            <div className="pt-4 border-t border-border-main flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between sm:justify-start gap-2 ${
                  cashDiff === 0
                    ? "bg-badge-tunai-bg/50 border-brand-primary/20 text-badge-tunai-text"
                    : "bg-danger-primary/5 border-danger-primary/20 text-danger-primary"
                }`}
              >
                <span className="text-slate-600 font-medium">
                  Status Selisih:
                </span>
                <strong className="font-extrabold">
                  {cashDiff === 0
                    ? "Rp 0 (Sesuai)"
                    : `${cashDiff > 0 ? "+" : ""}${formatRupiah(cashDiff)} (${
                        cashDiff > 0 ? "Lebih" : "Kurang"
                      })`}
                </strong>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto sm:min-w-48 py-3 px-6 rounded-xl text-xs sm:text-sm font-bold text-white bg-brand-primary hover:bg-brand-primary-hover transition shadow-2xs cursor-pointer"
              >
                Simpan Rekap Harian
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
