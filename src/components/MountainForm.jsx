
import { useState } from "react";

const formAwal = {
  nama: "",
  lokasi: "",
  ketinggian: "",
  tingkatKesulitan: "Menengah",
  deskripsi: "",
};

export default function MountainForm({ onTambah, onUpdate, gunungEdit, onBatalEdit }) {
  const [form, setForm] = useState(gunungEdit ?? formAwal);
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  function ubahInput(event) {
    const { name, value } = event.target;

    setForm((formSebelumnya) => ({
      ...formSebelumnya,
      [name]: value,
    }));

    setPesan("");
  }

  async function kirimForm(event) {
    event.preventDefault();

    const ketinggian = Number(form.ketinggian);

    if (
      !form.nama.trim() ||
      !form.lokasi.trim() ||
      !Number.isFinite(ketinggian) ||
      ketinggian <= 0
    ) {
      setPesan("Lengkapi data gunung dengan benar.");
      return;
    }

    try {
      setLoading(true);
      setPesan("");

      const data = {
        nama: form.nama.trim(),
        lokasi: form.lokasi.trim(),
        ketinggian,
        tingkatKesulitan: form.tingkatKesulitan,
        deskripsi:
          form.deskripsi.trim() ||
          "Informasi tambahan belum tersedia.",
      };

      if (gunungEdit) {
        await onUpdate(gunungEdit.id, data);
        return;
      }

      await onTambah(data);

      setForm(formAwal);
      setPesan("Data gunung berhasil ditambahkan ke database.");
    } catch (error) {
      setPesan(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel form-panel" id="tambah-gunung">
      <div className="section-heading">
        <div>
          <h2>{gunungEdit ? "Edit Gunung" : "Tambah Gunung"}</h2>
          <p className="muted">
            {gunungEdit ? `Perbarui informasi ${gunungEdit.nama}.` : "Tambahkan destinasi baru ke daftar HikeMate."}
          </p>
        </div>

        <span className="form-badge">Formulir data</span>
      </div>

      <form className="mountain-form" onSubmit={kirimForm}>
        <label>
          Nama gunung
          <input
            name="nama"
            value={form.nama}
            onChange={ubahInput}
            placeholder="Contoh: Gunung Cikuray"
            required
          />
        </label>

        <label>
          Lokasi
          <input
            name="lokasi"
            value={form.lokasi}
            onChange={ubahInput}
            placeholder="Contoh: Garut, Jawa Barat"
            required
          />
        </label>

        <label>
          Ketinggian (mdpl)
          <input
            name="ketinggian"
            type="number"
            min="1"
            value={form.ketinggian}
            onChange={ubahInput}
            placeholder="Contoh: 2821"
            required
          />
        </label>

        <label>
          Tingkat kesulitan
          <select
            name="tingkatKesulitan"
            value={form.tingkatKesulitan}
            onChange={ubahInput}
          >
            <option value="Mudah">Mudah</option>
            <option value="Menengah">Menengah</option>
            <option value="Sulit">Sulit</option>
          </select>
        </label>

        <label className="full-width">
          Deskripsi singkat
          <textarea
            name="deskripsi"
            value={form.deskripsi}
            onChange={ubahInput}
            rows="3"
            placeholder="Ceritakan ciri khas gunung (opsional)"
          />
        </label>

        <div className="form-actions full-width">
          <p
            className={
              pesan.startsWith("Data")
                ? "form-message success"
                : "form-message"
            }
            role="status"
          >
            {pesan}
          </p>

          {gunungEdit && <button className="text-button" type="button" onClick={onBatalEdit}>Batal edit</button>}

          <button
            className="button button-primary"
            type="submit"
            disabled={loading}
          >
            {loading ? "Menyimpan..." : gunungEdit ? "Simpan perubahan" : "+ Tambah gunung"}
          </button>
        </div>
      </form>

      <p className="form-footnote">
        Data gunung disimpan di PostgreSQL.
      </p>
    </section>
  );
}
