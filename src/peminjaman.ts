import { tanya, cetakNota, bacaAngka, bacaKonfirmasi, tampilDetailData } from './tampilan';
import { dataStok, cekStokCukup, kurangiStok, tambahStok, tampilkanPeringatanStok } from './stok';

// Tipe untuk kode kategori buku yang valid
export type KategoriBuku = 'akademik' | 'novel' | 'teknologi';

// Struktur satu data peminjaman (entitas utama aplikasi)
export interface Peminjaman {
  id: number;             // nomor unik peminjaman
  nama: string;           // nama peminjam
  statusAktif: boolean;   // true jika keanggotaan aktif
  jenisAnggota: string;   // Mahasiswa / Umum / Dosen
  kategori: KategoriBuku; // kategori buku yang dipinjam
  jumlah: number;         // jumlah buku yang dipinjam
  lamaPinjam: number;     // lama peminjaman dalam hari
}

// Struktur stok buku per kategori
export interface StokBuku {
  akademik: number;
  novel: number;
  teknologi: number;
}

// Tarif denda per hari keterlambatan (nilai tetap, rupiah)
export const TARIF_DENDA_PER_HARI: number = 1000;

// Data awal (seed) peminjaman, disimpan di memori dalam array
export const daftarPeminjaman: Peminjaman[] = [
  { id: 1, nama: 'Budi Santoso', statusAktif: true, jenisAnggota: 'Mahasiswa', kategori: 'akademik', jumlah: 2, lamaPinjam: 7 },
  { id: 2, nama: 'Siti Aminah', statusAktif: true, jenisAnggota: 'Umum', kategori: 'novel', jumlah: 1, lamaPinjam: 5 },
  { id: 3, nama: 'Rahmat Hidayat', statusAktif: true, jenisAnggota: 'Dosen', kategori: 'teknologi', jumlah: 3, lamaPinjam: 7 },
  { id: 4, nama: 'Dewi Lestari', statusAktif: true, jenisAnggota: 'Mahasiswa', kategori: 'novel', jumlah: 2, lamaPinjam: 5 },
  { id: 5, nama: 'Andi Wijaya', statusAktif: true, jenisAnggota: 'Mahasiswa', kategori: 'teknologi', jumlah: 1, lamaPinjam: 7 },
];

// ID berikutnya yang akan dipakai (berubah tiap ada data baru)
let idBerikutnya: number = 6;

// Menentukan jenis anggota dan batas pinjam (switch dengan 3 case + default)
export function tentukanJenisAnggota(pilihan: number): { jenis: string; batas: number } {
  let jenis = '';
  let batas = 0;
  switch (pilihan) {
    case 1:
      jenis = 'Mahasiswa';
      batas = 3;
      break;
    case 2:
      jenis = 'Umum';
      batas = 2;
      break;
    case 3:
      jenis = 'Dosen';
      batas = 4;
      break;
    default:
      jenis = 'Tidak Valid';
      batas = 0;
  }
  return { jenis, batas };
}

// Menentukan kategori buku dan lama pinjam (switch dengan 3 case + default)
export function tentukanKategori(pilihan: number): { kode: KategoriBuku | ''; nama: string; lama: number } {
  let kode: KategoriBuku | '' = '';
  let nama = '';
  let lama = 0;
  switch (pilihan) {
    case 1:
      kode = 'akademik';
      nama = 'Akademik';
      lama = 7;
      break;
    case 2:
      kode = 'novel';
      nama = 'Novel';
      lama = 5;
      break;
    case 3:
      kode = 'teknologi';
      nama = 'Teknologi';
      lama = 7;
      break;
    default:
      kode = '';
      nama = 'Tidak Valid';
      lama = 0;
  }
  return { kode, nama, lama };
}

// Menghitung total buku yang sedang dipinjam (for...of + operator compound +=)
export function hitungTotalBuku(daftar: Peminjaman[]): number {
  let total = 0;
  for (const p of daftar) {
    total += p.jumlah; // tambahkan jumlah tiap peminjaman
  }
  return total;
}

// Menghitung denda keterlambatan (operator aritmatika *)
export function hitungDenda(hariTerlambat: number, tarifPerHari: number): number {
  let denda = hariTerlambat * tarifPerHari;
  if (hariTerlambat > 7) {
    denda *= 2; // denda berlipat jika terlambat lebih dari seminggu
  }
  if (denda < 0) {
    denda = 0; // denda tidak boleh negatif
  }
  return denda;
}

// Menghitung rata-rata buku per peminjaman (operator compound /=)
export function hitungRataRataBuku(daftar: Peminjaman[]): number {
  if (daftar.length === 0) {
    return 0; // hindari pembagian dengan nol
  }
  let rata = hitungTotalBuku(daftar);
  rata /= daftar.length;
  return rata;
}

// Fitur Create: menambah data peminjaman baru (alur dari flowchart UTS)
export async function tambahPeminjaman(): Promise<void> {
  // Input data dasar peminjam
  const nama = (await tanya('Nama peminjam: ')).trim();
  const kodeStatus = (await tanya('Status anggota (A = aktif / T = tidak): ')).trim().toLowerCase();

  // Validasi input kosong atau status di luar A/T (operator logika || dan !)
  if (nama === '' || !(kodeStatus === 'a' || kodeStatus === 't')) {
    console.log('\nPeminjaman gagal: Nama tidak boleh kosong dan status harus A atau T!');
    return;
  }

  console.log('\nPilih Jenis Anggota: 1. Mahasiswa  2. Umum  3. Dosen');
  const jenis = tentukanJenisAnggota(Number(await tanya('Masukkan pilihan (1/2/3): ')));

  console.log('\nPilih Kategori Buku (Sisa Stok Saat Ini):');
  console.log(`1. Akademik  (Stok: ${dataStok.akademik})`);
  console.log(`2. Novel     (Stok: ${dataStok.novel})`);
  console.log(`3. Teknologi (Stok: ${dataStok.teknologi})`);
  const pilihanKategori = Number(await tanya('Masukkan pilihan (1/2/3): '));
  const kategori = tentukanKategori(pilihanKategori);
  const jumlahBuku = Number(await tanya('Jumlah buku yang dipinjam: '));

  const kodeBuku = kategori.kode; // kode kategori hasil switch

  // Validasi kelayakan, cek stok, simpan data, dan cetak nota (nested if sampai tingkat 4)
  if (kodeStatus === 'a') {
    if (kodeBuku !== '' && jumlahBuku > 0 && jumlahBuku <= jenis.batas) {
      if (cekStokCukup(kodeBuku, jumlahBuku)) {
        kurangiStok(kodeBuku, jumlahBuku); // kurangi stok kategori
        const dataBaru: Peminjaman = {
          id: idBerikutnya,
          nama: nama,
          statusAktif: true,
          jenisAnggota: jenis.jenis,
          kategori: kodeBuku,
          jumlah: jumlahBuku,
          lamaPinjam: kategori.lama,
        };
        daftarPeminjaman.push(dataBaru); // simpan ke array
        idBerikutnya += 1;               // siapkan ID berikutnya
        cetakNota(dataBaru, dataStok[kodeBuku], hitungDenda(1, TARIF_DENDA_PER_HARI));
        if (pilihanKategori === 3) {
          console.log('Tips: Jaga buku teknologi agar tidak rusak.');
        }
        tampilkanPeringatanStok(kodeBuku);
      } else {
        console.log(`\nPeminjaman gagal: Stok buku ${kategori.nama} tidak mencukupi! (Sisa stok: ${dataStok[kodeBuku]})`);
      }
    } else {
      console.log('\nPeminjaman gagal: Jumlah buku melebihi batas atau pilihan tidak valid!');
    }
  } else {
    console.log('\nPeminjaman gagal: Keanggotaan tidak aktif!');
  }
}

export function cariDetailPeminjamanById(idDicari: number): Peminjaman | undefined {
  return daftarPeminjaman.find((item) => item.id === idDicari);
}

// Fitur Update: ubah data berdasarkan ID (Enter = tidak diubah)
export async function ubahPeminjaman(): Promise<void> {
  if (daftarPeminjaman.length === 0) {
    console.log('\nData peminjaman masih kosong.');
    return;
  }

  const id = await bacaAngka('ID peminjaman yang diubah: ');
  const data = cariDetailPeminjamanById(id);

  if (!data) {
    console.log(`\nData dengan ID ${id} tidak ditemukan.`);
    return;
  }

  tampilDetailData(data, id); // tampilkan nilai lama
  console.log('\nTekan Enter jika tidak ingin mengubah.');

  // Input nama dan status baru
  const nama = (await tanya(`Nama baru [${data.nama}]: `)).trim() || data.nama;
  const status = (await tanya('Status (A = aktif / T = tidak): ')).trim().toLowerCase();
  if (status !== '' && status !== 'a' && status !== 't') {
    console.log('\nUpdate gagal: status harus A atau T.');
    return;
  }

  // Input jenis anggota baru
  const inputJenis = (await tanya(`Jenis 1. Mahasiswa 2. Umum 3. Dosen [${data.jenisAnggota}]: `)).trim();
  const jenis = inputJenis === ''
    ? [1, 2, 3].map(tentukanJenisAnggota).find((j) => j.jenis === data.jenisAnggota)
    : tentukanJenisAnggota(Number(inputJenis));
  if (!jenis || jenis.batas === 0) {
    console.log('\nUpdate gagal: jenis anggota tidak valid.');
    return;
  }

  // Input kategori baru
  const inputKategori = (await tanya(`Kategori 1. Akademik 2. Novel 3. Teknologi [${data.kategori}]: `)).trim();
  let kategori: KategoriBuku = data.kategori;
  let lama = data.lamaPinjam;
  if (inputKategori !== '') {
    const hasil = tentukanKategori(Number(inputKategori));
    if (hasil.kode === '') {
      console.log('\nUpdate gagal: kategori tidak valid.');
      return;
    }
    kategori = hasil.kode;
    lama = hasil.lama;
  }

  // Input jumlah baru dan validasi batas pinjam
  const inputJumlah = (await tanya(`Jumlah buku [${data.jumlah}]: `)).trim();
  const jumlah = inputJumlah === '' ? data.jumlah : Number(inputJumlah);
  if (!Number.isInteger(jumlah) || jumlah <= 0 || jumlah > jenis.batas) {
    console.log(`\nUpdate gagal: jumlah harus bilangan bulat 1 sampai ${jenis.batas}.`);
    return;
  }

  // Kembalikan stok lama, lalu ambil stok baru
  tambahStok(data.kategori, data.jumlah);
  if (!cekStokCukup(kategori, jumlah)) {
    kurangiStok(data.kategori, data.jumlah); // batalkan pengembalian
    console.log('\nUpdate gagal: stok tidak mencukupi.');
    return;
  }
  kurangiStok(kategori, jumlah);

  // Simpan perubahan
  data.nama = nama;
  if (status !== '') data.statusAktif = status === 'a';
  data.jenisAnggota = jenis.jenis;
  data.kategori = kategori;
  data.jumlah = jumlah;
  data.lamaPinjam = lama;

  console.log('\nData berhasil diubah.');
}

// Fitur Delete: hapus data berdasarkan ID dengan konfirmasi Y/N
export async function hapusPeminjaman(): Promise<void> {
  if (daftarPeminjaman.length === 0) {
    console.log('\nData peminjaman masih kosong.');
    return;
  }

  const id = await bacaAngka('ID peminjaman yang dihapus: ');
  const index = daftarPeminjaman.findIndex((item) => item.id === id);
  const data = daftarPeminjaman[index];

  if (!data) {
    console.log(`\nData dengan ID ${id} tidak ditemukan.`);
    return;
  }

  tampilDetailData(data, id);

  // Minta konfirmasi sebelum menghapus
  if (!(await bacaKonfirmasi('Yakin hapus data ini?'))) {
    console.log('\nPenghapusan dibatalkan.');
    return;
  }

  daftarPeminjaman.splice(index, 1);      // hapus 1 data dari array
  tambahStok(data.kategori, data.jumlah); // stok buku dikembalikan

  console.log('\nData berhasil dihapus.');
}

// Fungsi Search: kata kunci nama (case-insensitive) + filter status
export function cariPeminjamanFilter(
  kataKunci: string,
  filterStatus: string
): Peminjaman[] {
  const hasil: Peminjaman[] = [];
  const keywordKecil = kataKunci.toLowerCase().trim();

  for (const item of daftarPeminjaman) {
    // Tingkat 1: Cek kecocokan kata kunci dengan nama peminjam
    if (item.nama.toLowerCase().includes(keywordKecil)) {
      // Tingkat 2: Cek pilihan filter status
      if (filterStatus === '1') {
        // Tingkat 3: Cek apakah statusnya Aktif (true)
        if (item.statusAktif === true) {
          hasil.push(item);
        }
      } else if (filterStatus === '2') {
        if (item.statusAktif === false) {
          hasil.push(item);
        }
      } else {
        hasil.push(item);
      }
    }
  }

  return hasil;
}