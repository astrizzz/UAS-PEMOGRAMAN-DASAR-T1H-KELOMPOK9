import { tanya, tutupInput, tampilSemuaData, tampilkanMenu, tampilDetailData, tampilHasilSearch } from './tampilan';
import { daftarPeminjaman, tambahPeminjaman, hitungTotalBuku, hitungRataRataBuku, cariDetailPeminjamanById, ubahPeminjaman, hapusPeminjaman, cariPeminjamanFilter } from './peminjaman';
import { dataStok } from './stok';

// Menu utama berulang sampai pengguna memilih keluar (while + switch)
async function menuUtama(): Promise<void> {
  let jalan = true;
  while (jalan) {
    tampilkanMenu();
    const pilihan = (await tanya('Pilih menu: ')).trim();
    switch (pilihan) {
      case '1':
        await tambahPeminjaman();
        break;
      case '2': {
        const totalStok = dataStok.akademik + dataStok.novel + dataStok.teknologi; // jumlah seluruh stok
        tampilSemuaData(
          daftarPeminjaman,
          hitungTotalBuku(daftarPeminjaman),
          hitungRataRataBuku(daftarPeminjaman),
          totalStok
        );
        break;
      }
           case '3':
        await ubahPeminjaman(); // fitur Update
        break;

      case '4':
        await hapusPeminjaman(); // fitur Delete
        break;
      case '5': {
        const inputId = (await tanya('Masukkan ID peminjaman yang dicari: ')).trim();
        const idNumber = Number(inputId);

        if (isNaN(idNumber)) {
          console.log('ID harus berupa angka!');
        } else {
          const hasilCari = cariDetailPeminjamanById(idNumber);
          tampilDetailData(hasilCari, idNumber);
        }
        break;
      }
      case '6': {
      const kataKunci = (await tanya('Masukkan kata kunci nama peminjam (kosongkan untuk semua): ')) || '';
      console.log('Filter Status: [1] Aktif | [2] Selesai | [3] Semua');
      const filterStatus = (await tanya('Pilih filter (1/2/3): ')) || '3';

      const hasilPencarian = cariPeminjamanFilter(kataKunci, filterStatus);
      tampilHasilSearch(hasilPencarian);
      break;
    }
      case '0':
        console.log('\nTerima kasih. Program selesai.');
        jalan = false; // hentikan perulangan menu
        break;
      default:
        console.log('\nPilihan menu tidak valid, silakan coba lagi.');
    }
  }
  tutupInput(); // tutup pembacaan input
}

// Titik masuk program
menuUtama(); 
