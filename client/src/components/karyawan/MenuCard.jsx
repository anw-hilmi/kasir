import { LuPlus, LuCheck } from "react-icons/lu";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function MenuCard({
  product,
  isSelected = false,
  isOutOfStock = false,
  onSelect,
}) {
  const isDisabled = isSelected || isOutOfStock;

  return (
    <div
      className={`w-36 sm:w-40 lg:w-44 shrink-0 snap-start bg-white rounded-xl p-2.5 lg:p-3 transition flex flex-col justify-between select-none ${
        isSelected
          ? "border-2 border-brand-cta bg-badge-tunai-bg/15"
          : isOutOfStock
            ? "border border-border-main opacity-55"
            : "border border-border-main shadow-2xs"
      }`}
    >
      {/* Blok Nama Minuman Besar */}
      <div className="w-full h-16 sm:h-20 lg:h-[76px] rounded-lg bg-surface-card border border-border-main p-2 lg:p-2.5 mb-2 flex flex-col justify-between min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wide text-slate-400 truncate">
            {product.size} • {product.takaranGram}gr
          </span>

          {isSelected && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-brand-primary text-white shrink-0">
              <LuCheck className="w-2.5 h-2.5 stroke-[2.5]" />
              <span>Dipilih</span>
            </span>
          )}

          {!isSelected && isOutOfStock && (
            <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-danger-bg text-danger-text shrink-0">
              Habis
            </span>
          )}
        </div>

        <h3
          title={product.name}
          className={`text-xs sm:text-sm lg:text-[15px] font-extrabold leading-tight line-clamp-2 wrap-break-word ${
            isSelected ? "text-brand-primary" : "text-slate-900"
          }`}
        >
          {product.name}
        </h3>
      </div>

      {/* Harga & Tombol Tambah */}
      <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-border-main/60">
        <span className="text-xs lg:text-[13px] font-extrabold text-slate-900 tabular-nums truncate">
          {formatRupiah(product.price)}
        </span>

        <button
          type="button"
          disabled={isDisabled}
          aria-label={`Tambah ${product.name}`}
          onClick={() => !isDisabled && onSelect(product)}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition shrink-0 ${
            isSelected
              ? "bg-surface-muted text-slate-400 cursor-not-allowed"
              : isOutOfStock
                ? "bg-surface-muted text-slate-300 cursor-not-allowed"
                : "bg-brand-mint hover:bg-brand-mint-hover active:scale-95 text-brand-primary cursor-pointer"
          }`}
        >
          {isSelected ? (
            <LuCheck className="w-3.5 h-3.5 stroke-[2.5]" />
          ) : (
            <LuPlus className="w-3.5 h-3.5 stroke-[2.5]" />
          )}
        </button>
      </div>
    </div>
  );
}
