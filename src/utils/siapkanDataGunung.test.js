import { describe, expect, it } from "vitest";
import { siapkanDataGunung } from "./gunung.js";

const formValid = {
  nama: "Merapi",
  lokasi: "Yogyakarta",
  ketinggian: "2930",
  tingkatKesulitan: "Sulit",
  deskripsi: "Gunung aktif",
};

describe("siapkanDataGunung", () => {
  it("merapikan teks dan mengubah ketinggian menjadi angka", () => {
    // Arrange
    const form = Object.freeze({ ...formValid, nama: " Merapi ", lokasi: " Yogyakarta ", deskripsi: " Gunung aktif " });

    // Act
    const hasil = siapkanDataGunung(form);

    // Assert
    expect(hasil).toEqual({ ...formValid, ketinggian: 2930, deskripsi: "Gunung aktif" });
  });

  it("mengisi deskripsi bawaan ketika hanya berisi spasi", () => {
    // Arrange
    const form = { ...formValid, deskripsi: "  " };

    // Act
    const hasil = siapkanDataGunung(form);

    // Assert
    expect(hasil.deskripsi).toBe("Informasi tambahan belum tersedia.");
  });

  it("menolak ketinggian kosong, nol, negatif, atau bukan angka", () => {
    // Arrange
    const dataForm = ["", "0", "-10", "abc", "Infinity"].map((ketinggian) => ({ ...formValid, ketinggian }));

    // Act
    const hasil = dataForm.map(siapkanDataGunung);

    // Assert
    expect(hasil).toEqual([null, null, null, null, null]);
  });

  it("menolak nama atau lokasi yang kosong", () => {
    // Arrange
    const tanpaNama = { ...formValid, nama: "  " };
    const tanpaLokasi = { ...formValid, lokasi: "" };

    // Act
    const hasil = [tanpaNama, tanpaLokasi].map(siapkanDataGunung);

    // Assert
    expect(hasil).toEqual([null, null]);
  });
});
