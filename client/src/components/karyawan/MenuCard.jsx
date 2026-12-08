import { LuPlus, LuCheck } from "react-icons/lu";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(amount) || 0);

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80";

export default function MenuCard({
  product,
  isSelected = false,
  isOutOfStock = false,
  onSelect,
}) {
  const isDisabled = isSelected || isOutOfStock;

  return (
    <div
      className={`w-44 sm:w-48 shrink-0 snap-start bg-white rounded-2xl p-3.5 transition flex flex-col justify-between select-none ${
        isSelected
          ? "border-2 border-brand-cta bg-badge-tunai-bg/15"
          : isOutOfStock
            ? "border border-border-main opacity-55"
            : "border border-border-main shadow-2xs"
      }`}
    >
      {/* Gambar Minuman */}
      <div className="relative w-full h-28 sm:h-32 rounded-xl overflow-hidden bg-surface-muted mb-3">
        <img
          src={product.image || FALLBACK_IMAGE}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover"
        />

        {isSelected && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-primary text-white shadow-xs">
            <LuCheck className="w-3 h-3 stroke-[2.5]" />
            <span>Dipilih</span>
          </span>
        )}

        {!isSelected && isOutOfStock && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-danger-bg text-danger-text shadow-xs">
            Habis
          </span>
        )}
      </div>

      {/* Info Nama & Takaran */}
      <div className="mb-3">
        <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
          {product.name}
        </h3>
        <p className="text-[11px] text-slate-500 mt-0.5">
          {product.size} • {product.takaranGram} gr
        </p>
      </div>

      {/* Harga & Tombol Tambah (Satu-satunya pemicu klik) */}
      <div className="flex items-center justify-between pt-2.5 border-t border-border-main/60">
        <span className="text-sm font-extrabold text-slate-900">
          {formatRupiah(product.price)}
        </span>

        <button
          type="button"
          disabled={isDisabled}
          aria-label={`Tambah ${product.name}`}
          onClick={() => !isDisabled && onSelect(product)}
          className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
            isSelected
              ? "bg-surface-muted text-slate-400 cursor-not-allowed"
              : isOutOfStock
                ? "bg-surface-muted text-slate-300 cursor-not-allowed"
                : "bg-brand-mint hover:bg-brand-mint-hover active:scale-95 text-brand-primary cursor-pointer"
          }`}
        >
          {isSelected ? (
            <LuCheck className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <LuPlus className="w-4 h-4 stroke-[2.5]" />
          )}
        </button>
      </div>
    </div>
  );
}
