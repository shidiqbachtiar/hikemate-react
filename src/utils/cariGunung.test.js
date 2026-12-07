import { describe, expect, it } from "vitest";
import { cariGunung } from "./gunung.js";

describe("cariGunung", () => {
  it("menemukan nama dan lokasi dengan kata kunci beda kapital", () => {
    // Arrange
    const daftar = [{ nama: "Merapi", lokasi: "Yogyakarta" }, { nama: "Slamet", lokasi: "Area Merapi" }, { nama: "Gede", lokasi: "Bogor" }];

    // Act
    const hasil = cariGunung(daftar, "MERAPI");

    // Assert
    expect(hasil).toEqual(daftar.slice(0, 2));
  });

  it("mengembalikan semua gunung dalam urutan awal jika kata kunci kosong", () => {
    // Arrange
    const daftar = [{ nama: "Merapi", lokasi: "Yogyakarta" }, { nama: "Gede", lokasi: "Bogor" }];

    // Act
    const hasil = cariGunung(daftar, "");

    // Assert
    expect(hasil).toEqual(daftar);
  });

  it("menghasilkan daftar kosong jika kata kunci tidak cocok", () => {
    // Arrange
    const daftar = [{ nama: "Merapi", lokasi: "Yogyakarta" }];

    // Act
    const hasil = cariGunung(daftar, "Papandayan");

    // Assert
    expect(hasil).toEqual([]);
  });
});
