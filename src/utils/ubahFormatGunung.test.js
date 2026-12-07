import { describe, expect, it } from "vitest";
import { ubahFormatGunung } from "./gunung.js";

const responsApi = {
  id: 1,
  name: "Merapi",
  location: "Yogyakarta",
  elevation: 2930,
  difficulty: "Sulit",
  description: "Gunung aktif",
};

describe("ubahFormatGunung", () => {
  it("mengubah semua nama properti tanpa mengubah nilai", () => {
    // Arrange
    const data = Object.freeze({ id: 1, name: "Merapi", location: "Yogyakarta", elevation: 2930, difficulty: "Sulit", description: "Gunung aktif" });

    // Act
    const hasil = ubahFormatGunung(data);

    // Assert
    expect(hasil).toEqual({ id: 1, nama: "Merapi", lokasi: "Yogyakarta", ketinggian: 2930, tingkatKesulitan: "Sulit", deskripsi: "Gunung aktif" });
  });

  it("mempertahankan deskripsi kosong", () => {
    // Arrange
    const data = { ...responsApi, description: "" };

    // Act
    const hasil = ubahFormatGunung(data);

    // Assert
    expect(hasil.deskripsi).toBe("");
  });

  it("tidak mengubah nilai elevasi dari kontrak API", () => {
    // Arrange
    const data = { ...responsApi, elevation: "2930" };

    // Act
    const hasil = ubahFormatGunung(data);

    // Assert
    expect(hasil.ketinggian).toBe("2930");
  });
});
