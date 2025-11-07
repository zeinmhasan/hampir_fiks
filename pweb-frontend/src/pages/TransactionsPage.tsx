// src/pages/TransactionPage.tsx
import { useState, useEffect, useCallback } from "react";
import api from "../api";
import Navbar from "../components/Navbar";

interface Genre {
  id: string;
  name: string;
}

interface Book {
  id: string;
  title: string;
  price: number;
  genre?: Genre; // genre bisa undefined
  stock_quantity: number;
}

interface OrderItem {
  id: string;
  quantity: number;
  book?: Book; // book bisa undefined
}

interface Transaction {
  id: string;
  quantity: number; // total items
  created_at: string;
  order_items: OrderItem[];
}

interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

interface CheckoutItem {
  book_id: string;
  quantity: number;
}

export default function TransactionPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- Checkout State ---
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);

  // Fetch books for checkout
  const fetchBooks = useCallback(async () => {
    try {
      const res = await api.get<{ data: Book[] }>("/books");
      setBooks(res.data.data);
    } catch (err) {
      console.error("Gagal memuat buku:", err);
    }
  }, []);

  const fetchTransactions = useCallback(async (pageNum: number = 1) => {
    setLoading(true);
    setMessage("");
    try {
      const res = await api.get<{ data: Transaction[]; meta: PaginationMeta }>("/transactions", {
        params: { page: pageNum, limit: 10 },
      });
      setTransactions(res.data.data);
      setMeta(res.data.meta);
    } catch (err: unknown) {
      console.error("Gagal memuat transaksi:", err);
      if (err instanceof Error) setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions(page);
    fetchBooks();
  }, [fetchTransactions, page, fetchBooks]);

  // --- Pagination ---
  const handlePrevPage = () => meta && page > 1 && setPage(page - 1);
  const handleNextPage = () => meta && page < meta.totalPages && setPage(page + 1);

  // --- Checkout Handlers ---
  const handleQuantityChange = (bookId: string, qty: number) => {
    setCheckoutItems((prev) => {
      const exists = prev.find((item) => item.book_id === bookId);
      if (exists) {
        return prev.map((item) =>
          item.book_id === bookId ? { ...item, quantity: qty } : item
        );
      } else {
        return [...prev, { book_id: bookId, quantity: qty }];
      }
    });
  };

  const handleCheckout = async () => {
    if (checkoutItems.length === 0) {
      setMessage("❌ Pilih minimal 1 buku untuk checkout");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      await api.post("/transactions", { items: checkoutItems });
      setMessage("✅ Transaksi berhasil!");
      setCheckoutItems([]);
      setIsModalOpen(false);
      fetchTransactions(page);
    } catch (err: unknown) {
      console.error("Gagal membuat transaksi:", err);
      if (err instanceof Error) setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ padding: "2rem" }}>
        <h1>🧾 Transaksi Saya</h1>

        {message && <p>{message}</p>}

        <button onClick={() => setIsModalOpen(true)}>🛒 Buat Transaksi Baru</button>

        {/* Tabel Transaksi */}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <table border={1} cellPadding={8} style={{ marginTop: "1rem", width: "100%" }}>
              <thead>
                <tr>
                  <th>ID Transaksi</th>
                  <th>Tanggal</th>
                  <th>Total Item</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{new Date(t.created_at).toLocaleString()}</td>
                    <td>{t.quantity}</td>
                    <td>
                      <details>
                        <summary>Lihat Item</summary>
                        <ul>
                          {t.order_items.map((item) => (
                            <li key={item.id}>
                              {item.book?.title || "N/A"} - Qty: {item.quantity} - Harga: {item.book?.price ?? "N/A"} - Genre: {item.book?.genre?.name || "N/A"}
                            </li>
                          ))}
                        </ul>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {meta && (
              <div style={{ marginTop: "1rem" }}>
                <button onClick={handlePrevPage} disabled={page <= 1}>
                  ⬅ Prev
                </button>
                <span style={{ margin: "0 10px" }}>
                  Page {meta.page} / {meta.totalPages}
                </span>
                <button onClick={handleNextPage} disabled={page >= meta.totalPages}>
                  Next ➡
                </button>
              </div>
            )}
          </>
        )}

        {/* Modal Checkout */}
        {isModalOpen && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div
              style={{
                backgroundColor: "white",
                padding: "20px",
                borderRadius: "8px",
                minWidth: "500px",
                maxHeight: "80vh",
                overflowY: "auto",
              }}
            >
              <h3>🛒 Pilih Buku untuk Checkout</h3>
              <ul>
                {books.map((b) => (
                  <li key={b.id} style={{ marginBottom: "10px" }}>
                    <strong>{b.title}</strong> - Harga: {b.price} - Stok: {b.stock_quantity} - Genre: {b.genre?.name || "N/A"}
                    <br />
                    <input
                      type="number"
                      min={0}
                      max={b.stock_quantity}
                      placeholder="Qty"
                      value={checkoutItems.find((i) => i.book_id === b.id)?.quantity || ""}
                      onChange={(e) =>
                        handleQuantityChange(b.id, Number(e.target.value))
                      }
                    />
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: "10px" }}>
                <button onClick={handleCheckout} style={{ marginRight: "10px" }}>
                  {loading ? "Processing..." : "Checkout"}
                </button>
                <button onClick={() => { setIsModalOpen(false); setCheckoutItems([]); }}>Batal</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
