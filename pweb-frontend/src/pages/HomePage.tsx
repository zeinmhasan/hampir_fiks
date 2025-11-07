// src/pages/HomePage.tsx
import Navbar from "../components/Navbar";

function HomePage() {
  return (
    <>
      <Navbar />
      <div style={{ padding: "20px" }}>
        <h1>Welcome to the BookStore Dashboard 📚</h1>
        <p>Silakan pilih menu di atas untuk mengelola buku atau transaksi.</p>
      </div>
    </>
  );
}

export default HomePage;
