import { useState, useMemo } from "react";
import HeaderHalaman from "../../components/HeaderHalaman";
import FilterSearch from "../../components/FilterSearch";
import MenuCard from "../../components/karyawan/MenuCard";
import PesananPembayaran from "../../components/karyawan/PesananPembayaran";

const formatGram = (amount) =>
  `${new Intl.NumberFormat("id-ID").format(Number(amount) || 0)} gr`;

const SIZE_GROUPS = ["Kecil", "Sedang", "Besar"];

const DEFAULT_PRODUCTS = [
  {
    id: "PRD-05",
    name: "Es Cincau Susu",
    size: "Kecil",
    takaranGram: 100,
    price: 10000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-07",
    name: "Es Cincau Original Mini",
    size: "Kecil",
    takaranGram: 100,
    price: 7000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-01",
    name: "Es Cincau",
    size: "Sedang",
    takaranGram: 150,
    price: 9000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-03",
    name: "Es Cincau Gula Aren",
    size: "Sedang",
    takaranGram: 150,
    price: 11000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-04",
    name: "Es Cincau Milo",
    size: "Sedang",
    takaranGram: 150,
    price: 13000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-06",
    name: "Es Cincau Cokelat",
    size: "Sedang",
    takaranGram: 150,
    price: 12000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-02",
    name: "Es Cincau Jumbo",
    size: "Besar",
    takaranGram: 200,
    price: 12000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "PRD-08",
    name: "Es Cincau Gula Aren Jumbo",
    size: "Besar",
    takaranGram: 200,
    price: 14000,
    status: "Aktif",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=400&q=80",
  },
];

export default function Kasir({
  products = DEFAULT_PRODUCTS,
  totalValidGram = 18500,
  onCheckout,
}) {
  const [cart, setCart] = useState([]);
  const [notif, setNotif] = useState("");
  const [search, setSearch] = useState("");
  const [filterSize, setFilterSize] = useState("all");

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === "Aktif"),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return activeProducts.filter((p) => {
      const matchSize = filterSize === "all" || p.size === filterSize;
      const matchSearch =
        !keyword ||
        p.name.toLowerCase().includes(keyword) ||
        p.size.toLowerCase().includes(keyword);
      return matchSize && matchSearch;
    });
  }, [activeProducts, search, filterSize]);

  const groupedProducts = useMemo(() => {
    return SIZE_GROUPS.map((size) => ({
      size,
      items: filteredProducts.filter((p) => p.size === size),
    })).filter((group) => group.items.length > 0);
  }, [filteredProducts]);

  const cartUsedGram = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = activeProducts.find((p) => p.id === item.productId);
      return sum + (prod ? prod.takaranGram * item.qty : 0);
    }, 0);
  }, [cart, activeProducts]);

  const remainingGramAfterCart = Math.max(0, totalValidGram - cartUsedGram);

  const handleSelectProduct = (product) => {
    const alreadyInCart = cart.some((c) => c.productId === product.id);
    if (alreadyInCart || remainingGramAfterCart < product.takaranGram) return;

    setNotif("");
    setCart((prev) => [...prev, { productId: product.id, qty: 1 }]);
  };

  const handleUpdateQty = (productId, delta) => {
    const prod = activeProducts.find((p) => p.id === productId);
    if (!prod) return;
    if (delta > 0 && remainingGramAfterCart < prod.takaranGram) return;

    setNotif("");
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId ? { ...c, qty: c.qty + delta } : c,
        )
        .filter((c) => c.qty > 0),
    );
  };

  const handleClearCart = () => {
    setCart([]);
    setNotif("");
  };

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const prod = activeProducts.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          ...prod,
          qty: item.qty,
          subtotal: prod.price * item.qty,
          subtotalGram: prod.takaranGram * item.qty,
        };
      })
      .filter(Boolean);
  }, [cart, activeProducts]);

  const handleCheckout = (payload) => {
    onCheckout?.(payload);
    setCart([]);
    setNotif("Transaksi berhasil disimpan & stok cincau otomatis terpotong.");
  };

  return (
    <section className="space-y-6">
      {/* Bagian Atas: Daftar Menu Horizontal per Ukuran */}
      <div className="space-y-5">
        <HeaderHalaman
          title="Pilih Menu"
          subtitle="Tekan tombol (+) pada produk untuk menambahkan ke keranjang pesanan"
        ></HeaderHalaman>

        <FilterSearch
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari nama minuman..."
          filters={[
            {
              key: "ukuran-kasir",
              value: filterSize,
              onChange: setFilterSize,
              options: [
                { value: "all", label: "Semua Ukuran" },
                { value: "Kecil", label: "Kecil" },
                { value: "Sedang", label: "Sedang" },
                { value: "Besar", label: "Besar" },
              ],
            },
          ]}
        />

        {groupedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border-main p-8 text-center text-xs text-slate-400">
            Menu minuman tidak ditemukan.
          </div>
        ) : (
          <div className="space-y-5">
            {groupedProducts.map(({ size, items }) => (
              <div key={size} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">
                    Ukuran {size}
                  </h3>
                  <span className="text-[11px] font-medium text-slate-400">
                    {items.length} varian • Geser ke samping
                  </span>
                </div>

                <div className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory">
                  {items.map((prod) => {
                    const isSelected = cart.some(
                      (c) => c.productId === prod.id,
                    );
                    const isOutOfStock =
                      remainingGramAfterCart < prod.takaranGram;

                    return (
                      <MenuCard
                        key={prod.id}
                        product={prod}
                        isSelected={isSelected}
                        isOutOfStock={isOutOfStock}
                        onSelect={handleSelectProduct}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bagian Bawah: Komponen Total Pesanan & Pembayaran */}
      <PesananPembayaran
        cartDetails={cartDetails}
        cartUsedGram={cartUsedGram}
        remainingGramAfterCart={remainingGramAfterCart}
        notif={notif}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />
    </section>
  );
}
