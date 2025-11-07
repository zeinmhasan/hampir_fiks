// src/pages/BooksPage.tsx
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import api from "../api";
import Navbar from "../components/Navbar";

interface Genre {
  id: string;
  name: string;
}

interface Book {
  id: string;
  title: string;
  writer: string;
  publisher: string;
  publication_year: number;
  description?: string;
  price: number;
  stock_quantity: number;
  genre_id: string;
  genre: Genre;
}

interface Filters {
  q?: string;
  genre_id?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  yearFrom?: number;
  yearTo?: number;
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    writer: "",
    publisher: "",
    publication_year: "",
    description: "",
    price: "",
    stock_quantity: "",
    genre_id: "",
  });
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [filters, setFilters] = useState<Filters>({});

  // --- Fetch Buku ---
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      // Type-safe params
      const params: Record<string, string | number | boolean> = {};
      if (filters.q) params.q = filters.q;
      if (filters.genre_id) params.genre_id = filters.genre_id;
      if (filters.minPrice !== undefined) params.minPrice = filters.minPrice;
      if (filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice;
      if (filters.inStock) params.inStock = true;
      if (filters.yearFrom !== undefined) params.yearFrom = filters.yearFrom;
      if (filters.yearTo !== undefined) params.yearTo = filters.yearTo;

      const res = await api.get<{ data: Book[] }>("/books", { params });
      setBooks(res.data.data);
    } catch (err: unknown) {
      console.error("Gagal memuat buku:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal memuat buku");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // --- Fetch Genre ---
  const fetchGenres = useCallback(async () => {
    try {
      const res = await api.get<{ data: Genre[] }>("/genre");
      setGenres(res.data.data);
    } catch (err: unknown) {
      console.error("Gagal memuat genre:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal memuat genre");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    }
  }, []);

  useEffect(() => {
    fetchBooks();
    fetchGenres();
  }, [fetchBooks, fetchGenres]);

  // --- Tambah / Edit Buku ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const payload = {
      title: form.title,
      writer: form.writer,
      publisher: form.publisher,
      publication_year: Number(form.publication_year),
      description: form.description,
      price: Number(form.price),
      stock_quantity: Number(form.stock_quantity),
      genre_id: form.genre_id,
    };

    try {
      if (editBook) {
        await api.patch(`/books/${editBook.id}`, payload);
        setMessage("✅ Buku berhasil diperbarui!");
        setEditBook(null);
      } else {
        await api.post("/books", payload);
        setMessage("✅ Buku berhasil ditambahkan!");
      }
      setForm({
        title: "",
        writer: "",
        publisher: "",
        publication_year: "",
        description: "",
        price: "",
        stock_quantity: "",
        genre_id: "",
      });
      setIsModalOpen(false);
      fetchBooks();
    } catch (err: unknown) {
      console.error("Gagal menyimpan buku:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal menyimpan buku");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (book: Book) => {
    setEditBook(book);
    setForm({
      title: book.title,
      writer: book.writer,
      publisher: book.publisher,
      publication_year: String(book.publication_year),
      description: book.description || "",
      price: String(book.price),
      stock_quantity: String(book.stock_quantity),
      genre_id: book.genre_id,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (bookId: string) => {
    if (!window.confirm("Yakin ingin menghapus buku ini?")) return;
    setLoading(true);
    setMessage("");
    try {
      await api.delete(`/books/${bookId}`);
      setMessage("✅ Buku berhasil dihapus");
      fetchBooks();
    } catch (err: unknown) {
      console.error("Gagal menghapus buku:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal menghapus buku");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ padding: "2rem" }}>
        <h1>📚 Daftar Buku</h1>

        {/* Filter */}
        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Cari judul, penulis, penerbit..."
            value={filters.q || ""}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
          <select
            value={filters.genre_id || ""}
            onChange={(e) => setFilters({ ...filters, genre_id: e.target.value })}
          >
            <option value="">-- Semua Genre --</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Harga min"
            value={filters.minPrice || ""}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })}
          />
          <input
            type="number"
            placeholder="Harga max"
            value={filters.maxPrice || ""}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })}
          />
          <input
            type="number"
            placeholder="Tahun dari"
            value={filters.yearFrom || ""}
            onChange={(e) => setFilters({ ...filters, yearFrom: e.target.value ? Number(e.target.value) : undefined })}
          />
          <input
            type="number"
            placeholder="Tahun sampai"
            value={filters.yearTo || ""}
            onChange={(e) => setFilters({ ...filters, yearTo: e.target.value ? Number(e.target.value) : undefined })}
          />
          <label>
            <input
              type="checkbox"
              checked={filters.inStock || false}
              onChange={(e) => setFilters({ ...filters, inStock: e.target.checked })}
            /> Hanya yang tersedia
          </label>
          <button onClick={fetchBooks}>🔍 Filter</button>
          <button onClick={() => setFilters({})}>Reset</button>
        </div>

        {message && <p>{message}</p>}

        <button onClick={() => setIsModalOpen(true)}>➕ Tambah Buku</button>

        {/* Tabel Buku */}
        <table border={1} cellPadding={8} style={{ marginTop: "1rem", width: "100%" }}>
          <thead>
            <tr>
              <th>Judul</th>
              <th>Penulis</th>
              <th>Penerbit</th>
              <th>Tahun</th>
              <th>Genre</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id}>
                <td>{b.title}</td>
                <td>{b.writer}</td>
                <td>{b.publisher}</td>
                <td>{b.publication_year}</td>
                <td>{b.genre.name}</td>
                <td>{b.price}</td>
                <td>{b.stock_quantity}</td>
                <td>
                  <button onClick={() => openEditModal(b)} style={{ marginRight: "5px" }}>Edit</button>
                  <button onClick={() => handleDelete(b.id)} style={{ color: "red" }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Modal Tambah/Edit */}
        {isModalOpen && (
          <div style={{
            position: "fixed", top: 0, left: 0,
            width: "100%", height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex", justifyContent: "center", alignItems: "center",
          }}>
            <div style={{
              backgroundColor: "white", padding: "20px", borderRadius: "8px", minWidth: "400px"
            }}>
              <h3>{editBook ? "✏️ Edit Buku" : "➕ Tambah Buku"}</h3>
              <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Judul" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                <input type="text" placeholder="Penulis" value={form.writer} onChange={(e) => setForm({ ...form, writer: e.target.value })} required />
                <input type="text" placeholder="Penerbit" value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} required />
                <input type="number" placeholder="Tahun" value={form.publication_year} onChange={(e) => setForm({ ...form, publication_year: e.target.value })} required />
                <input type="text" placeholder="Deskripsi" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <input type="number" placeholder="Harga" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <input type="number" placeholder="Stok" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} />
                <select value={form.genre_id} onChange={(e) => setForm({ ...form, genre_id: e.target.value })} required>
                  <option value="">-- Pilih Genre --</option>
                  {genres.map((g) => (<option key={g.id} value={g.id}>{g.name}</option>))}
                </select>
                <div style={{ marginTop: "10px" }}>
                  <button type="submit" style={{ marginRight: "10px", backgroundColor: "orange", color: "white" }}>
                    {loading ? "Processing..." : editBook ? "Update" : "Simpan"}
                  </button>
                  <button type="button" onClick={() => {
                    setIsModalOpen(false);
                    setEditBook(null);
                    setForm({ title: "", writer: "", publisher: "", publication_year: "", description: "", price: "", stock_quantity: "", genre_id: "" });
                  }}>Batal</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
