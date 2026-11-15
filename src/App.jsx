
import { useEffect, useMemo, useState } from "react";

import AppHeader from "./components/AppHeader.jsx";
import HeroSection from "./components/HeroSection.jsx";
import MountainForm from "./components/MountainForm.jsx";
import MountainList from "./components/MountainList.jsx";
import SummaryCard from "./components/SummaryCard.jsx";
import HikingArticles from "./components/HikingArticles.jsx";

const API_URL = "http://localhost:3000/mountains";

function ubahFormatGunung(data) {
  return {
    id: data.id,
    nama: data.name,
    lokasi: data.location,
    ketinggian: data.elevation,
    tingkatKesulitan: data.difficulty,
    deskripsi: data.description,
  };
}

export default function App() {
  const [daftarGunung, setDaftarGunung] = useState([]);
  const [kataKunci, setKataKunci] = useState("");
  const [loading, setLoading] = useState(true);
  const [pesanError, setPesanError] = useState("");

  const [gunungDiedit, setGunungDiedit] = useState(null);
  const [gunungDetail, setGunungDetail] = useState(null);

  // Mengambil data gunung dari backend
  async function ambilDataGunung() {
    try {
      setLoading(true);
      setPesanError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Gagal mengambil data gunung.");
      }

      const data = await response.json();

      setDaftarGunung(data.map(ubahFormatGunung));
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilDataGunung();
  }, []);

  // Menambahkan data gunung
  async function tambahGunung(gunungBaru) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: gunungBaru.nama,
        location: gunungBaru.lokasi,
        elevation: Number(gunungBaru.ketinggian),
        difficulty: gunungBaru.tingkatKesulitan,
        description: gunungBaru.deskripsi,
      }),
    });

    if (!response.ok) {
      throw new Error("Gagal menambahkan data gunung.");
    }

    const hasil = await response.json();

    setDaftarGunung((sebelumnya) => [
      ...sebelumnya,
      ubahFormatGunung(hasil.data),
    ]);
  }

  // Memilih data untuk diedit
  function mulaiEditGunung(gunung) {
    setGunungDiedit(gunung);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Membatalkan proses edit
  function batalEditGunung() {
    setGunungDiedit(null);
  }

  // Memperbarui data gunung
  async function updateGunung(id, dataGunung) {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: dataGunung.nama,
        location: dataGunung.lokasi,
        elevation: Number(dataGunung.ketinggian),
        difficulty: dataGunung.tingkatKesulitan,
        description: dataGunung.deskripsi,
      }),
    });

    if (!response.ok) {
      throw new Error("Gagal memperbarui data gunung.");
    }

    const hasil = await response.json();

    setDaftarGunung((sebelumnya) =>
      sebelumnya.map((item) =>
        item.id === id ? ubahFormatGunung(hasil.data) : item
      )
    );

    setGunungDiedit(null);
  }

  // Menghapus data gunung
  async function hapusGunung(id) {
    const konfirmasi = window.confirm(
      "Apakah Anda yakin ingin menghapus data gunung ini?"
    );

    if (!konfirmasi) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Gagal menghapus data gunung.");
      }

      setDaftarGunung((sebelumnya) =>
        sebelumnya.filter((item) => item.id !== id)
      );

      if (gunungDiedit?.id === id) {
        setGunungDiedit(null);
      }

      if (gunungDetail?.id === id) {
        setGunungDetail(null);
      }
    } catch (error) {
      alert(error.message);
    }
  }

  // Menampilkan detail gunung
  function lihatDetailGunung(gunung) {
    setGunungDetail(gunung);
  }

  // Fitur pencarian
  const gunungTerfilter = useMemo(() => {
    return daftarGunung.filter((item) => {
      const pencarian = kataKunci.toLowerCase();

      return (
        item.nama.toLowerCase().includes(pencarian) ||
        item.lokasi.toLowerCase().includes(pencarian)
      );
    });
  }, [daftarGunung, kataKunci]);

  return (
    <>
      <AppHeader />

      <main>
        <HeroSection />

        <section className="container">
          <SummaryCard jumlahGunung={daftarGunung.length} />

          <div className="section-heading">
            <div>
              <h2>Daftar Gunung</h2>
              <p>Temukan informasi gunung untuk petualangan berikutnya.</p>
            </div>

            <input
              type="text"
              placeholder="Cari nama atau lokasi gunung..."
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
            />
          </div>

          {loading && <p>Memuat data gunung...</p>}

          {pesanError && (
            <p className="error-message">{pesanError}</p>
          )}

          {!loading && !pesanError && (
            <MountainList
              gunung={gunungTerfilter}
              onHapus={hapusGunung}
              onEdit={mulaiEditGunung}
              onDetail={lihatDetailGunung}
            />
          )}
        </section>

        <section className="container">
          <MountainForm
            onTambah={tambahGunung}
            onUpdate={updateGunung}
            gunungEdit={gunungDiedit}
            onBatalEdit={batalEditGunung}
          />
        </section>

        <HikingArticles />
      </main>

      {/* Modal detail gunung */}
      {gunungDetail && (
        <div
          className="detail-overlay"
          onClick={() => setGunungDetail(null)}
        >
          <div
            className="detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="detail-close"
              onClick={() => setGunungDetail(null)}
              aria-label="Tutup detail"
            >
              ×
            </button>

            <span className="location-tag">
              ⌖ {gunungDetail.lokasi}
            </span>

            <h2>{gunungDetail.nama}</h2>

            <p>{gunungDetail.deskripsi}</p>

            <div className="detail-info">
              <p>
                <strong>Ketinggian:</strong>{" "}
                {Number(gunungDetail.ketinggian).toLocaleString("id-ID")} mdpl
              </p>

              <p>
                <strong>Tingkat Kesulitan:</strong>{" "}
                {gunungDetail.tingkatKesulitan}
              </p>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => setGunungDetail(null)}
            >
              Tutup detail
            </button>
          </div>
        </div>
      )}
    </>
  );
}
