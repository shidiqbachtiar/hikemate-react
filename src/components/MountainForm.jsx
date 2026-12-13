
import { useRef, useState } from "react";
import MountainDraft from "./MountainDraft.jsx";
import { siapkanDataGunung, ubahFormatGunung } from "../utils/gunung.js";

const formAwal = {
  nama: "",
  lokasi: "",
  ketinggian: "",
  tingkatKesulitan: "Menengah",
  deskripsi: "",
};

export default function MountainForm({ onTambah, onUpdate, gunungEdit, onBatalEdit, onBuatDraf }) {
  const [form, setForm] = useState(gunungEdit ?? formAwal);
  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDraft, setShowDraft] = useState(false);
  const [appliedDraft, setAppliedDraft] = useState(false);
  const draftButton = useRef(null);
  const nameInput = useRef(null);

  function applyDraft(draft) {
    const { nama, lokasi, ketinggian, tingkatKesulitan, deskripsi } = ubahFormatGunung(draft);
    setForm({ nama, lokasi, ketinggian: ketinggian ?? "", tingkatKesulitan: tingkatKesulitan ?? "", deskripsi });
    setAppliedDraft(true);
    setShowDraft(false);
    setPesan("");
    nameInput.current.focus();
  }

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

    const data = siapkanDataGunung(form);
    if (!data || (appliedDraft && (!form.tingkatKesulitan || !form.deskripsi.trim()))) {
      setPesan("Lengkapi data gunung dengan benar.");
      return;
    }

    try {
      setLoading(true);
      setPesan("");

      if (gunungEdit) {
        await onUpdate(gunungEdit.id, data);
        return;
      }

      await onTambah(data);

      setForm(formAwal);
      setAppliedDraft(false);
      setShowDraft(false);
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

        {!gunungEdit && (
          <button
            type="button"
            className="button button-secondary"
            aria-expanded={showDraft}
            aria-controls={showDraft ? "mountain-draft" : undefined}
            ref={draftButton}
            onClick={() => setShowDraft(!showDraft)}
          >
            Isi dengan AI
          </button>
        )}
      </div>

      {showDraft && (
        <MountainDraft
          onGenerate={onBuatDraf}
          onApply={applyDraft}
          hasManualChanges={Object.keys(formAwal).some((field) => form[field] !== formAwal[field])}
          onClose={() => {
            setShowDraft(false);
            draftButton.current.focus();
          }}
        />
      )}
      {appliedDraft && <p className="draft-hint" role="status">Draf diterapkan. Periksa dan lengkapi isian, lalu tekan Simpan gunung.</p>}

      <form className="mountain-form" onSubmit={kirimForm}>
        <label>
          Nama gunung
          <input
            name="nama"
            ref={nameInput}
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
            required={appliedDraft}
          >
            {appliedDraft && <option value="" disabled>Pilih tingkat kesulitan</option>}
            <option value="Mudah">Mudah</option>
            <option value="Menengah">Menengah</option>
            <option value="Sulit">Sulit</option>
          </select>
        </label>

        <label className="form-full">
          Deskripsi singkat
          <textarea
            name="deskripsi"
            value={form.deskripsi}
            onChange={ubahInput}
            rows="3"
            required={appliedDraft}
            placeholder={appliedDraft ? "Ceritakan ciri khas gunung" : "Ceritakan ciri khas gunung (opsional)"}
          />
        </label>

        <div className="form-actions form-full">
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
            {loading ? "Menyimpan..." : gunungEdit ? "Simpan perubahan" : "Simpan gunung"}
          </button>
        </div>
      </form>

      <p className="form-footnote">
        Data gunung disimpan di PostgreSQL.
      </p>
    </section>
  );
}
