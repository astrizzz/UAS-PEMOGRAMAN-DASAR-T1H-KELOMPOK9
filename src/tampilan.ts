import * as readline from 'readline';
import type { Peminjaman } from './peminjaman';

// Membuat interface untuk membaca input dari terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Fungsi pembantu: menampilkan pertanyaan lalu menunggu jawaban pengguna
export function tanya(pertanyaan: string): Promise<string> {
  return new Promise((selesai) => rl.question(pertanyaan, (jawaban) => selesai(jawaban)));
}

// Menutup pembacaan input saat program selesai
export function tutupInput(): void {
  rl.close();
}

// Mencetak nota peminjaman
export function cetakNota(p: Peminjaman, sisaStok: number, dendaPerHari: number): void {
  const minggu = Math.floor(p.lamaPinjam / 7); // jumlah minggu penuh
  const sisaHari = p.lamaPinjam % 7;           // sisa hari di luar minggu penuh
  console.log('\n        NOTA PEMINJAMAN           ');
  console.log('ID Peminjaman   :', p.id);
  console.log('Nama Peminjam   :', p.nama);
  console.log('Jenis Anggota   :', p.jenisAnggota);
  console.log('Kategori Buku   :', p.kategori);
  console.log('Jumlah Pinjam   :', p.jumlah);
  console.log('Lama Peminjaman :', p.lamaPinjam, 'hari (' + minggu + ' minggu ' + sisaHari + ' hari)');
  console.log('Sisa Stok       :', sisaStok);
  console.log('Denda per hari  : Rp' + dendaPerHari);
}

// Menampilkan seluruh data peminjaman (for + pesan jika data kosong)
export function tampilSemuaData(
  daftar: Peminjaman[],
  totalBuku: number,
  rataRata: number,
  totalStok: number
): void {
  const terakhir = daftar[daftar.length - 1]; // data peminjaman paling akhir

  if (!terakhir) {
    console.log('\nData peminjaman masih kosong.');
    return;
  }

  console.log('\n=== DAFTAR PEMINJAMAN ===');
  for (let i = 0; i < daftar.length; i++) {
    const p = daftar[i];
    if (!p) continue;
    console.log(`${p.id}. ${p.nama} | ${p.jenisAnggota} | ${p.kategori} | ${p.jumlah} buku | ${p.lamaPinjam} hari`);
  }
  console.log(`Total buku dipinjam : ${totalBuku}`);
  console.log(`Rata-rata per pinjam: ${rataRata.toFixed(1)} buku`);
  console.log(`Total stok tersedia : ${totalStok}`);
  console.log(`Peminjaman terakhir : ${terakhir.nama}`);
}

// Menampilkan daftar pilihan menu utama
export function tampilkanMenu(): void {
  console.log('\n===== SISTEM PEMINJAMAN BUKU PERPUSTAKAAN =====');
  console.log('1. Tambah peminjaman (Create)');
  console.log('2. Lihat semua peminjaman (Read)');
  console.log('3. Ubah peminjaman (Update)');
  console.log('4. Hapus peminjaman (Delete)');
  console.log('5. Cari detail peminjaman by ID (Search)');
  console.log('6. Cari Peminjaman (Kata Kunci & Filter Status)');
  console.log('0. Keluar');
}

// Placeholder fitur yang belum dikerjakan (diisi pada progress berikutnya)
export function belumTersedia(fitur: string): void {
  console.log(`\nFitur ${fitur} belum tersedia (dikerjakan pada progress berikutnya).`);
}
// Membaca teks; mengulang sampai tidak kosong (validasi input kosong)
export async function bacaTeks(pertanyaan: string): Promise<string> {
  while (true) {
    const teks = (await tanya(pertanyaan)).trim();
    if (teks === '') {
      console.log('  [!] Input tidak boleh kosong.');
      continue;
    }
    return teks;
  }
}

// Membaca angka bulat >= 0; menolak kosong, NaN, negatif, dan desimal
export async function bacaAngka(pertanyaan: string): Promise<number> {
  while (true) {
    const angka = Number(await bacaTeks(pertanyaan)); // cek kosong dulu
    if (Number.isNaN(angka)) {
      console.log('  [!] Input harus berupa angka yang valid.');
    } else if (angka < 0) {
      console.log('  [!] Angka tidak boleh negatif.');
    } else if (!Number.isInteger(angka)) {
      console.log('  [!] Angka harus bilangan bulat.');
    } else {
      return angka;
    }
  }
}

export function tampilDetailData(data: Peminjaman | undefined, idDicari: number): void {
  console.log('\n========================================');
  console.log(`       DETAIL PEMINJAMAN (ID: ${idDicari})       `);
  console.log('========================================');

  if (!data) {
    console.log(`Peringatan: Data peminjaman dengan ID ${idDicari} tidak ditemukan!`);
    return;
  }

  console.log(`ID Peminjaman   : ${data.id}`);
  console.log(`Nama Peminjam   : ${data.nama}`);
  console.log(`Status Anggota  : ${data.statusAktif ? 'Aktif' : 'Tidak Aktif'}`);
  console.log(`Jenis Anggota   : ${data.jenisAnggota}`);
  console.log(`Kategori Buku   : ${data.kategori}`);
  console.log(`Jumlah Buku     : ${data.jumlah} eksemplar`);
  console.log(`Lama Pinjam     : ${data.lamaPinjam} hari`);
}
// Membaca konfirmasi Y/N; mengulang sampai jawabannya valid (true jika Y) 
export async function bacaKonfirmasi(pertanyaan: string): Promise<boolean> {
  while (true) {
    const jawab = (await tanya(`\n[?] ${pertanyaan} (Y/N): `)).trim().toLowerCase();
    if (jawab === 'y' || jawab === 'n') {
       return jawab === 'y';
    }
console.log(' [!] Jawab dengan Y atau N.');

  }
}


export function tampilHasilSearch(hasil: Peminjaman[]): void {
  console.log('\n========================================');
  console.log('         HASIL PENCARIAN DATA');
  console.log('========================================');

  // Cek jika hasil pencarian kosong
  if (hasil.length === 0) {
    console.log('Data peminjaman tidak ditemukan sesuai kriteria tersebut.');
    return;
  }

  // Tampilkan jumlah hasil yang ditemukan
  console.log(`Ditemukan sebanyak ${hasil.length} data:\n`);

  // Tampilkan daftar data yang cocok
  let i = 0;
  while (i < hasil.length) {
    const item = hasil[i];
    if (!item) continue;
    const status = item.statusAktif ? 'Aktif' : 'Selesai';
    console.log(
      `${i + 1}. [ID: ${item.id}] ${item.nama} - Kategori Buku: "${item.kategori}" (${status})`
    );
    i++;
  }
}