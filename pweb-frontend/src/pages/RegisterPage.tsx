import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { isAxiosError } from "axios";

interface RegisterResponse {
  message: string;
  data: {
    id: string;
    email: string;
    username: string;
    created_at: string;
    updated_at: string;
  };
}

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await api.post<RegisterResponse>("/auth/register", {
        username,
        email,
        password,
      });

      setMessage(res.data.message);
      setUsername("");
      setEmail("");
      setPassword("");
      navigate("/login");
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        setMessage(err.response?.data?.message || "❌ Gagal registrasi");
      } else if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("❌ Terjadi kesalahan");
      }
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>📝 Register</h1>
      <form onSubmit={handleRegister}>
        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Daftar</button>
      </form>
      {message && <p>{message}</p>}
      <p>
        Sudah punya akun? <span style={{ color: "blue", cursor: "pointer" }} onClick={() => navigate("/login")}>Masuk di sini</span>
      </p>
    </div>
  );
}
