
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import AppHeader from "./components/AppHeader.jsx";
import AuthPage from "./components/AuthPage.jsx";
import HeroSection from "./components/HeroSection.jsx";
import MountainForm from "./components/MountainForm.jsx";
import MountainList from "./components/MountainList.jsx";
import SummaryCard from "./components/SummaryCard.jsx";
import HikingArticles from "./components/HikingArticles.jsx";
import { cariGunung, ubahFormatGunung } from "./utils/gunung.js";

const API_BASE = (import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "http://localhost:3000" : "")).replace(/\/+$/, "");
const API_URL = `${API_BASE}/mountains`;

function getExpiry(token) {
  const payload = token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/");
  return JSON.parse(atob(payload)).exp * 1000;
}

export default function App() {
  const [daftarGunung, setDaftarGunung] = useState([]);
  const [kataKunci, setKataKunci] = useState("");
  const [kataKunciPencarian, setKataKunciPencarian] = useState("");
  const [loading, setLoading] = useState(true);
  const [pesanError, setPesanError] = useState("");

  const [gunungDiedit, setGunungDiedit] = useState(null);
  const [gunungDetail, setGunungDetail] = useState(null);
  const [hash, setHash] = useState(window.location.hash);
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState("");
  const activeToken = useRef(null);
  const page = hash === "#login" || hash === "#register" ? hash.slice(1) : null;

  useEffect(() => {
    function updateHash() {
      setHash(window.location.hash);
    }
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  useEffect(() => {
    if (page) {
      document.getElementById("auth-title")?.focus();
    } else if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash, page]);

  const clearSession = useCallback((message) => {
    activeToken.current = null;
    setSession(null);
    setGunungDiedit(null);
    setGunungDetail(null);
    setNotice(message);
    window.location.hash = "login";
  }, []);

  useEffect(() => {
    if (!session) return;

    let timeout;
    function checkExpiry() {
      window.clearTimeout(timeout);
      if (activeToken.current !== session.accessToken) return;
      const remaining = session.expiresAt - Date.now();
      if (remaining <= 0) {
        clearSession("Sesi telah berakhir. Silakan login kembali.");
      } else {
        timeout = window.setTimeout(checkExpiry, Math.min(remaining, 2_147_483_647));
      }
    }

    checkExpiry();
    window.addEventListener("focus", checkExpiry);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("focus", checkExpiry);
    };
  }, [session, clearSession]);

  async function submitAuth(mode, values, signal) {
    setNotice("");
    const response = await fetch(`${API_BASE}/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      signal,
    });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 429) throw new Error("Terlalu banyak percobaan login. Coba lagi dalam satu menit.");
      const message = Array.isArray(result.message) ? result.message.join(" ") : result.message;
      throw new Error(message || "Permintaan autentikasi gagal.");
    }

    if (mode === "register") {
      setNotice("Akun berhasil dibuat. Silakan login.");
      window.location.hash = "login";
      return;
    }

    const { accessToken } = result;
    const profile = await fetch(`${API_BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal,
    });
    if (!profile.ok) {
      throw new Error(profile.status === 401
        ? "Sesi telah berakhir. Silakan login kembali."
        : "Profil gagal dimuat. Silakan coba lagi.");
    }

    const user = await profile.json();
    if (signal.aborted) return;
    activeToken.current = accessToken;
    setSession({ accessToken, user, expiresAt: getExpiry(accessToken) });
    window.location.hash = "beranda";
  }

  async function fetchPrivate(url, options) {
    const token = activeToken.current;
    if (!token) throw new Error("Silakan login terlebih dahulu.");

    const response = await fetch(url, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) {
      if (activeToken.current === token) clearSession("Sesi telah berakhir. Silakan login kembali.");
      throw new DOMException("Sesi telah berakhir.", "AbortError");
    }
    return response;
  }

  async function buatDrafGunung(text, signal) {
    const response = await fetchPrivate(`${API_BASE}/ai/mountain-draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal,
    });
    if (response.status === 429) {
      throw new Error("Terlalu banyak permintaan draf. Coba lagi dalam satu menit.");
    }
    const result = await response.json();
    if (!response.ok) {
      throw new Error(typeof result.message === "string" ? result.message : "Periksa kembali deskripsi gunung.");
    }
    return result;
  }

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
    const response = await fetchPrivate(API_URL, {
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

    document.getElementById("tambah-gunung")?.scrollIntoView();
  }

  // Membatalkan proses edit
  function batalEditGunung() {
    setGunungDiedit(null);
  }

  // Memperbarui data gunung
  async function updateGunung(id, dataGunung) {
    const response = await fetchPrivate(`${API_URL}/${id}`, {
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
      const response = await fetchPrivate(`${API_URL}/${id}`, {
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
      if (error.name !== "AbortError") alert(error.message);
    }
  }

  // Menampilkan detail gunung
  function lihatDetailGunung(gunung) {
    setGunungDetail(gunung);
  }

  // Fitur pencarian
  useEffect(() => {
    const timer = window.setTimeout(() => setKataKunciPencarian(kataKunci), 300);
    return () => window.clearTimeout(timer);
  }, [kataKunci]);

  const gunungTerfilter = useMemo(
    () => cariGunung(daftarGunung, kataKunciPencarian),
    [daftarGunung, kataKunciPencarian],
  );

  const user = session?.user;
  const header = <AppHeader user={user} page={page} onLogout={() => clearSession("Anda sudah logout.")} />;

  if (page && !user) {
    return <>{header}<AuthPage key={page} mode={page} notice={page === "login" ? notice : ""} onSubmit={submitAuth} /></>;
  }

  return (
    <>
      {header}

      <main>
        <HeroSection />

        <section className="container" id="daftar-gunung">
          <SummaryCard jumlah={daftarGunung.length} />

          <div className="section-heading">
            <div>
              <h2>Daftar Gunung</h2>
              <p>Temukan informasi gunung untuk petualangan berikutnya.</p>
            </div>

            <input
              type="text"
              aria-label="Cari nama atau lokasi gunung"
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
              onHapus={user ? hapusGunung : undefined}
              onEdit={user ? mulaiEditGunung : undefined}
              onDetail={lihatDetailGunung}
            />
          )}
        </section>

        <section className="container">
          {user ? (
            <MountainForm
              key={gunungDiedit?.id ?? "baru"}
              onTambah={tambahGunung}
              onBuatDraf={buatDrafGunung}
              onUpdate={updateGunung}
              gunungEdit={gunungDiedit}
              onBatalEdit={batalEditGunung}
            />
          ) : (
            <p className="form-panel">Untuk mengelola data gunung, <a className="text-button" href="#login">login ke akun Anda</a>.</p>
          )}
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
