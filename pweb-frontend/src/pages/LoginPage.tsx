// src/pages/LoginPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { isAxiosError } from "axios";

interface LoginResponse {
  message: string;
  token: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await api.post<LoginResponse>("/auth/login", {
        email,
        password,
      });

      // Simpan token di localStorage
      localStorage.setItem("token", res.data.token);

      setMessage(res.data.message);
      setEmail("");
      setPassword("");

      // Redirect ke halaman home setelah login sukses
      navigate("/home"); // ← ganti dari "/" menjadi "/home"
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal login");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>🔑 Login</h1>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Masuk</button>
      </form>
      {message && <p>{message}</p>}
      <p>
        Belum punya akun?{" "}
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => navigate("/register")}
        >
          Daftar di sini
        </span>
      </p>
    </div>
  );
}
