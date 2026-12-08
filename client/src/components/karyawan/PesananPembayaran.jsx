import { useState, useMemo } from "react";
import {
  LuPlus,
  LuMinus,
  LuBanknote,
  LuQrCode,
  LuShoppingBag,
  LuCheck,
} from "react-icons/lu";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const QRIS_PLACEHOLDER_URL =
  "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=CAPCINKU-OUTLET-UNAIR-QRIS";

export default function PesananPembayaran({
  cartDetails = [],
  notif = "",
  onUpdateQty,
  onClearCart,
  onCheckout,
}) {
  const [paymentMethod, setPaymentMethod] = useState("Tunai");
  const [cashThousands, setCashThousands] = useState("");
  const [exactCash, setExactCash] = useState(null);

  const totalBill = useMemo(
    () => cartDetails.reduce((sum, item) => sum + item.subtotal, 0),
    [cartDetails],
  );

  const cashNum =
    exactCash !== null
      ? exactCash
      : cashThousands
        ? Number(cashThousands) * 1000
        : 0;

  const displayCash =
    cashNum > 0 ? new Intl.NumberFormat("id-ID").format(cashNum) : "";

  const changeAmount =
    paymentMethod === "Tunai" ? Math.max(0, cashNum - totalBill) : 0;

  const isInsufficientCash =
    paymentMethod === "Tunai" && totalBill > 0 && cashNum < totalBill;

  const handleCashChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "");
    setExactCash(null);

    if (!digits) {
      setCashThousands("");
      return;
    }

    if (
      cashThousands &&
      digits.endsWith("00") &&
      !digits.endsWith("000") &&
      digits.length === cashThousands.length + 2
    ) {
      setCashThousands(cashThousands.slice(0, -1));
      return;
    }

    const stripped = digits.replace(/000(?=\d*$)/, "");
    setCashThousands(stripped.replace(/^0+/, ""));
  };

  const handleUangPas = () => {
    setCashThousands("");
    setExactCash(totalBill);
  };

  const handleClear = () => {
    setCashThousands("");
    setExactCash(null);
    onClearCart?.();
  };

  const handleSave = () => {
    if (cartDetails.length === 0 || isInsufficientCash) return;

    onCheckout?.({
      items: cartDetails,
      totalBill,
      paymentMethod,
      cashReceived: paymentMethod === "Tunai" ? cashNum : totalBill,
    });

    setCashThousands("");
    setExactCash(null);
  };

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-border-main shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-border-main">
        <div className="flex items-center gap-2 min-w-0">
          <LuShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-brand-primary shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
            Total Pesanan &amp; Pembayaran
          </h2>
        </div>

        {cartDetails.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-danger-primary/30 text-xs font-bold text-danger-primary hover:bg-danger-primary/5 transition cursor-pointer shrink-0"
          >
            Kosongi Keranjang
          </button>
        )}
      </div>

      {notif && (
        <div className="p-3 rounded-xl bg-badge-tunai-bg text-badge-tunai-text text-xs font-semibold flex items-center gap-2">
          <LuCheck className="w-4 h-4 shrink-0" />
          <span>{notif}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Daftar Item Keranjang */}
        <div className="lg:col-span-7 space-y-3">
          {cartDetails.length === 0 ? (
            <div className="py-10 px-4 rounded-xl bg-surface-card border border-dashed border-border-main text-center text-xs text-slate-400">
              Belum ada menu dipilih. Tekan tombol (+) pada menu di atas untuk
              menambah pesanan.
            </div>
          ) : (
            <div className="space-y-2.5">
              {cartDetails.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 sm:p-4 rounded-xl bg-surface-card border border-border-main flex items-center justify-between gap-3"
                >
                  {/* Info Produk & Harga Satuan */}
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {item.name}{" "}
                      <span className="text-slate-400 font-medium">
                        ({item.size})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatRupiah(item.price)} / cup
                    </p>
                  </div>

                  {/* Kontrol Jumlah & Subtotal di Kanan */}
                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        onClick={() => onUpdateQty?.(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-white border border-border-main hover:bg-surface-card-hover flex items-center justify-center text-slate-700 cursor-pointer"
                      >
                        <LuMinus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs sm:text-sm font-bold text-slate-900">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        onClick={() => onUpdateQty?.(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-brand-mint hover:bg-brand-mint-hover text-brand-primary flex items-center justify-center cursor-pointer"
                      >
                        <LuPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-20 sm:min-w-24">
                      <span className="text-[10px] font-medium text-slate-400 block">
                        Subtotal
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Ringkasan Tagihan & Metode Bayar */}
        <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-border-main lg:pl-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Total Tagihan
            </span>
            <span className="text-2xl font-extrabold text-brand-primary">
              {formatRupiah(totalBill)}
            </span>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod("Tunai")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  paymentMethod === "Tunai"
                    ? "bg-badge-tunai-bg/50 text-brand-primary border-2 border-brand-primary"
                    : "bg-white text-slate-700 border border-border-main hover:bg-surface-card-hover"
                }`}
              >
                <LuBanknote className="w-4 h-4 shrink-0" />
                <span>Tunai</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("QRIS")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  paymentMethod === "QRIS"
                    ? "bg-badge-qris-bg/60 text-badge-qris-text border-2 border-badge-qris-text"
                    : "bg-white text-slate-700 border border-border-main hover:bg-surface-card-hover"
                }`}
              >
                <LuQrCode className="w-4 h-4 shrink-0" />
                <span>QRIS</span>
              </button>
            </div>
          </div>

          {paymentMethod === "Tunai" && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-surface-card border border-border-main space-y-3">
              <div className="space-y-2">
                <label
                  htmlFor="uang-diterima-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  Uang Diterima
                </label>

                <div className="flex items-stretch gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      Rp
                    </span>
                    <input
                      id="uang-diterima-input"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={displayCash}
                      onChange={handleCashChange}
                      className="w-full pl-9 pr-3.5 py-2.5 text-right text-sm font-extrabold text-slate-900 bg-white border border-border-main rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-primary focus:border-brand-primary"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleUangPas}
                    disabled={totalBill === 0}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-brand-mint hover:bg-brand-mint-hover text-brand-primary transition shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Uang Pas
                  </button>
                </div>
              </div>

              <div className="pt-2.5 border-t border-border-main flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 font-medium">
                  Kembalian
                </span>
                <span
                  className={`text-sm font-extrabold ${
                    isInsufficientCash
                      ? "text-danger-primary"
                      : cashNum > 0
                        ? "text-brand-primary"
                        : "text-slate-900"
                  }`}
                >
                  {isInsufficientCash
                    ? `Kurang ${formatRupiah(totalBill - cashNum)}`
                    : formatRupiah(changeAmount)}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === "QRIS" && (
            <div className="p-4 rounded-xl bg-surface-card border border-border-main flex flex-col items-center text-center space-y-2.5">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-badge-qris-bg text-badge-qris-text">
                Scan QRIS untuk Membayar
              </span>
              <div className="p-3 bg-white rounded-xl border border-border-main shadow-2xs">
                <img
                  src={QRIS_PLACEHOLDER_URL}
                  alt="Kode QRIS Pembayaran"
                  className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Total Tagihan:{" "}
                <strong className="text-slate-900">
                  {formatRupiah(totalBill)}
                </strong>
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={cartDetails.length === 0 || isInsufficientCash}
            className="w-full py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-brand-primary hover:bg-brand-primary-hover transition shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Simpan Transaksi
          </button>
        </div>
      </div>
    </div>
  );
}
