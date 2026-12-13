import { useEffect, useRef, useState } from "react";

const labels = {
  name: "Nama gunung",
  location: "Lokasi",
  elevation: "Ketinggian",
  difficulty: "Tingkat kesulitan",
  description: "Deskripsi",
};

export default function MountainDraft({ onGenerate, onApply, onClose, hasManualChanges }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const request = useRef(null);
  const input = useRef(null);
  const preview = useRef(null);
  const confirmation = useRef(null);

  useEffect(() => {
    input.current.focus();
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (result) preview.current?.focus();
  }, [result]);

  useEffect(() => {
    if (confirm) confirmation.current?.focus();
  }, [confirm]);

  async function generate(event) {
    event.preventDefault();
    if (request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    setResult(null);
    setConfirm(false);

    try {
      setResult(await onGenerate(text.trim(), controller.signal));
    } catch (error) {
      if (error.name !== "AbortError") {
        setError(error instanceof TypeError || error instanceof SyntaxError
          ? "Draf tidak dapat dimuat. Coba lagi atau isi formulir secara manual."
          : error.message);
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="draft-panel" id="mountain-draft" aria-labelledby="mountain-draft-title">
      <h3 id="mountain-draft-title">Draf gunung dengan AI</h3>
      <form onSubmit={generate}>
        <label htmlFor="mountain-source">Deskripsi untuk AI</label>
        <textarea
          id="mountain-source"
          ref={input}
          rows="3"
          maxLength={2000}
          value={text}
          disabled={pending}
          aria-describedby="mountain-source-hint"
          onChange={(event) => {
            setText(event.target.value);
            setError("");
            setResult(null);
            setConfirm(false);
          }}
        />
        <p className="draft-hint" id="mountain-source-hint">
          Contoh: Gunung Papandayan berada di Garut dengan ketinggian 2665 mdpl.
          Gunakan 10–2000 karakter dan hindari data pribadi atau kredensial. Deskripsi dikirim ke Groq.
        </p>
        <div className="draft-actions">
          <button className="button button-primary" disabled={pending || text.trim().length < 10}>
            {pending ? "Membuat draf…" : "Buat Draf AI"}
          </button>
          <button type="button" className="button button-secondary" onClick={onClose}>Batal</button>
        </div>
        <span className="draft-status" role="status">{pending ? "AI sedang membuat draf." : ""}</span>
        {error && <p className="draft-error" role="alert">{error}</p>}
      </form>

      {result && (
        <div className="draft-preview">
          <h4 tabIndex="-1" ref={preview}>Pratinjau draf</h4>
          <p>Periksa kembali fakta sebelum memakai draf.</p>
          <dl>
            {Object.entries(labels).map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{result.draft[key] ? result.draft[key] + (key === "elevation" ? " mdpl" : "") : "Perlu dilengkapi"}</dd>
              </div>
            ))}
          </dl>
          {result.warnings.map((warning) => <p className="draft-warning" key={warning}>{warning}</p>)}
          {confirm ? (
            <div className="draft-confirmation">
              <p ref={confirmation} tabIndex="-1">Ganti isian formulir yang sudah Anda ubah dengan draf ini?</p>
              <div className="draft-actions">
                <button type="button" className="button button-primary" onClick={() => onApply(result.draft)}>Ganti isian</button>
                <button type="button" className="button button-secondary" onClick={() => {
                  setConfirm(false);
                  preview.current?.focus();
                }}>Pertahankan isian</button>
              </div>
            </div>
          ) : (
            <button type="button" className="button button-secondary" onClick={() => {
              if (hasManualChanges) setConfirm(true);
              else onApply(result.draft);
            }}>Gunakan Draf</button>
          )}
        </div>
      )}
    </section>
  );
}
