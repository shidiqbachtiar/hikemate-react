export function ubahFormatGunung(data) {
  return {
    id: data.id,
    nama: data.name,
    lokasi: data.location,
    ketinggian: data.elevation,
    tingkatKesulitan: data.difficulty,
    deskripsi: data.description,
  };
}

export function cariGunung(daftarGunung, kataKunci) {
  return daftarGunung.filter((item) => {
    const pencarian = kataKunci.toLowerCase();
    return item.nama.toLowerCase().includes(pencarian) ||
      item.lokasi.toLowerCase().includes(pencarian);
  });
}

export function siapkanDataGunung(form) {
  const nama = form.nama.trim();
  const lokasi = form.lokasi.trim();
  const ketinggian = Number(form.ketinggian);

  if (!nama || !lokasi || !Number.isFinite(ketinggian) || ketinggian <= 0) {
    return null;
  }

  return {
    nama,
    lokasi,
    ketinggian,
    tingkatKesulitan: form.tingkatKesulitan,
    deskripsi: form.deskripsi.trim() || "Informasi tambahan belum tersedia.",
  };
}
