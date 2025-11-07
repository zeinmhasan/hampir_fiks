// src/pages/GenrePage.tsx
import { useEffect, useState, useCallback } from "react";
import axios from "axios"; // ✅ pastikan import axios
import api from "../api";
import Navbar from "../components/Navbar";

interface Genre {
  id: string;
  name: string;
  description?: string;
}

export default function GenrePage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editGenre, setEditGenre] = useState<Genre | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchGenres = useCallback(async () => {
    try {
      const res = await api.get<{ data: Genre[] }>("/genre");
      setGenres(res.data.data);
    } catch (err: unknown) {
      console.error("Gagal memuat genre:", err);
      setMessage("❌ Gagal memuat genre");
    }
  }, []);

  useEffect(() => {
    fetchGenres();
  }, [fetchGenres]);

  // Tambah genre
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setMessage("❌ Nama genre wajib diisi");
    setLoading(true);
    setMessage("");

    try {
      await api.post("/genre", { name, description });
      setMessage("✅ Genre berhasil ditambahkan!");
      setName("");
      setDescription("");
      fetchGenres();
    } catch (err: unknown) {
      console.error("Gagal menambah genre:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal menambah genre");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  };

  // Edit genre
  const openEditModal = (genre: Genre) => {
    setEditGenre(genre);
    setIsModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editGenre) return;
    setLoading(true);
    setMessage("");

    try {
      await api.patch(`/genre/${editGenre.id}`, {
        name: editGenre.name,
        description: editGenre.description,
      });
      setMessage("✅ Genre berhasil diperbarui!");
      setIsModalOpen(false);
      setEditGenre(null);
      fetchGenres();
    } catch (err: unknown) {
      console.error("Gagal memperbarui genre:", err);
      if (axios.isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal memperbarui genre");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  };

  // Delete genre
  const handleDelete = async (genreId: string) => {
    if (!window.confirm("Yakin ingin menghapus genre ini?")) return;
    setLoading(true);
    setMessage("");

    try {
      await api.delete(`/genre/${genreId}`);
      setMessage("✅ Genre berhasil dihapus!");
      fetchGenres();
    } catch (err: unknown) {
      console.error("Gagal menghapus genre:", err);
      if (axios.isAxiosError(err)) {
        // Pesan khusus jika genre masih punya buku terkait
        if (err.response?.status === 400 && err.response.data?.message) {
          setMessage(`❌ ${err.response.data.message}`);
        } else {
          setMessage(err.response?.data?.message || "❌ Gagal menghapus genre");
        }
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
        <h1>🎨 Daftar Genre</h1>
        {message && <p>{message}</p>}

        {/* Tambah Genre */}
        <h3>➕ Tambah Genre</h3>
        <form onSubmit={handleAdd} style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Nama Genre"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Deskripsi (opsional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ marginLeft: "10px" }}
          />
          <button type="submit" disabled={loading} style={{ marginLeft: "10px" }}>
            {loading ? "Processing..." : "Simpan"}
          </button>
        </form>

        {/* List Genre */}
        <table border={1} cellPadding={8}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nama</th>
              <th>Deskripsi</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {genres.map((g) => (
              <tr key={g.id}>
                <td>{g.id}</td>
                <td>{g.name}</td>
                <td>{g.description || "-"}</td>
                <td>
                  <button onClick={() => openEditModal(g)} style={{ marginRight: "5px" }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(g.id)} style={{ color: "red" }}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Modal Edit */}
        {isModalOpen && editGenre && (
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
                minWidth: "400px",
              }}
            >
              <h3>✏️ Edit Genre</h3>
              <form onSubmit={handleEditSubmit}>
                <input
                  type="text"
                  value={editGenre.name}
                  onChange={(e) =>
                    setEditGenre({ ...editGenre, name: e.target.value })
                  }
                  required
                />
                <input
                  type="text"
                  value={editGenre.description || ""}
                  onChange={(e) =>
                    setEditGenre({ ...editGenre, description: e.target.value })
                  }
                  style={{ marginLeft: "10px" }}
                />
                <div style={{ marginTop: "10px" }}>
                  <button
                    type="submit"
                    style={{
                      marginRight: "10px",
                      backgroundColor: "orange",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                    }}
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditGenre(null);
                    }}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
