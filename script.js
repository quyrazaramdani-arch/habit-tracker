/* ============================================================
   HABIT TRACKER — SCRIPT.JS
   Seluruh logika aplikasi ada di file ini.
   Data disimpan di localStorage browser, jadi tetap ada
   walau halaman ditutup, dan tidak perlu server/internet.
   ============================================================ */

/* ------------------- 1. KONSTANTA ------------------- */

// Kunci penyimpanan di localStorage (kayak "nama folder" datanya)
const KUNCI_DATA = "habit-tracker:data";

// Daftar emoji yang bisa dipilih saat menambah kebiasaan
const DAFTAR_EMOJI = ["💧", "📖", "🏃", "🧘", "💊", "🌙", "✏️", "💪", "🥗", "🙏"];

// Daftar warna yang bisa dipilih untuk kartu kebiasaan
const DAFTAR_WARNA = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

// Nama singkat hari, urut Min-Sab (dipakai di grid 7 hari)
const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/* ------------------- 2. STATE (DATA APLIKASI) ------------------- */

// Wadah semua kebiasaan. Bentuk tiap kebiasaan:
// { id, nama, emoji, warna, ceklis: { "2026-12-23": true, ... } }
let daftarHabit = muatData();

// Emoji & warna yang sedang dipilih di form (nilai awal default)
let emojiDipilih = DAFTAR_EMOJI[0];
let warnaDipilih = DAFTAR_WARNA[0];

/* ------------------- 3. HELPER (FUNGSI BANTU) ------------------- */

// Ambil data dari localStorage. Kalau belum ada, kembalikan array kosong.
function muatData() {
  try {
    const teksJson = localStorage.getItem(KUNCI_DATA);
    return teksJson ? JSON.parse(teksJson) : [];
  } catch (e) {
    // Kalau data rusak/invalid, jangan bikin aplikasi mati — mulai dari kosong.
    console.warn("Data rusak, mulai dari kosong:", e);
    return [];
  }
}

// Simpan data ke localStorage (JSON.stringify mengubah array jadi teks)
function simpanData() {
  localStorage.setItem(KUNCI_DATA, JSON.stringify(daftarHabit));
}

// Ubah objek Date jadi string "YYYY-MM-DD" sesuai waktu lokal
// (bukan UTC, supaya tanggal tidak meleset satu hari di WITA/WIB)
function kunciTanggal(tanggal) {
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, "0");
  const d = String(tanggal.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Hitung streak: berapa hari berturut-turut kebiasaan dicentang,
// dihitung mundur dari hari ini. Kalau hari ini belum dicentang,
// hitung mundur dari kemarin (jadi streak belum "patah" selagi hari belum selesai).
function hitungStreak(habit) {
  let streak = 0;
  const hari = new Date();

  // Kalau hari ini belum dicentang, mulai hitung dari kemarin
  if (!habit.ceklis[kunciTanggal(hari)]) {
    hari.setDate(hari.getDate() - 1);
  }

  // Mundur hari demi hari selama tanggalnya masih tercentang
  while (habit.ceklis[kunciTanggal(hari)]) {
    streak++;
    hari.setDate(hari.getDate() - 1); // mundur 1 hari
  }
  return streak;
}

// Ambil 7 tanggal terakhir (dari 6 hari lalu sampai hari ini)
// Hasilnya array berisi objek { kunci: "2026-12-23", tanggal: Date }
function tujuhHariTerakhir() {
  const hasil = [];
  for (let i = 6; i >= 0; i--) {
    const tanggal = new Date();
    tanggal.setDate(tanggal.getDate() - i);
    hasil.push({ kunci: kunciTanggal(tanggal), tanggal: tanggal, adalahHariIni: i === 0 });
  }
  return hasil;
}

// Pengaman kecil: terjemahkan teks user jadi aman ditampilkan di HTML,
// supaya nama kebiasaan berisi karakter aneh tidak merusak halaman.
function escapeHTML(teks) {
  const wadah = document.createElement("div");
  wadah.textContent = teks; // browser "menelan" tag HTML kalau pakai textContent
  return wadah.innerHTML;
}

/* ------------------- 4. FORM: EMOJI & WARNA ------------------- */

// Bangun tombol-tombol emoji di form
function bangunPilihEmoji() {
  const wadah = document.getElementById("pilih-emoji");
  wadah.innerHTML = "";
  DAFTAR_EMOJI.forEach((emoji) => {
    const tombol = document.createElement("button");
    tombol.type = "button"; // biar tidak mengirim form
    tombol.className = "tombol-emoji";
    tombol.textContent = emoji;
    if (emoji === emojiDipilih) tombol.classList.add("dipilih");
    tombol.addEventListener("click", () => {
      emojiDipilih = emoji;
      // Bersihkan sorotan lama, sorot tombol yang baru dipilih
      wadah.querySelectorAll(".dipilih").forEach((t) => t.classList.remove("dipilih"));
      tombol.classList.add("dipilih");
    });
    wadah.appendChild(tombol);
  });
}

// Bangun tombol-tombol warna di form (logika sama seperti emoji)
function bangunPilihWarna() {
  const wadah = document.getElementById("pilih-warna");
  wadah.innerHTML = "";
  DAFTAR_WARNA.forEach((warna) => {
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "tombol-warna";
    tombol.style.background = warna;
    tombol.title = warna;
    if (warna === warnaDipilih) tombol.classList.add("dipilih");
    tombol.addEventListener("click", () => {
      warnaDipilih = warna;
      wadah.querySelectorAll(".dipilih").forEach((t) => t.classList.remove("dipilih"));
      tombol.classList.add("dipilih");
    });
    wadah.appendChild(tombol);
  });
}

/* ------------------- 5. TAMBAH & HAPUS KEBIASAAN ------------------- */

// Jalankan saat form di-submit (tombol "Simpan kebiasaan" diklik)
function handleSubmit(event) {
  event.preventDefault(); // cegah halaman reload

  const inputNama = document.getElementById("input-nama");
  const nama = inputNama.value.trim(); // buang spasi kosong di depan/belakang

  // Validasi sederhana: jangan simpan kalau nama kosong
  if (!nama) return;

  // Buat kebiasaan baru lalu tambahkan ke daftar
  const habitBaru = {
    id: Date.now() + "-" + Math.random().toString(36).slice(2, 8), // id unik sederhana
    nama: nama,
    emoji: emojiDipilih,
    warna: warnaDipilih,
    ceklis: {}, // belum ada hari yang dicentang
  };
  daftarHabit.push(habitBaru);

  simpanData();   // simpan ke localStorage
  render();       // gambar ulang daftar

  // Rapikan form: kosongkan nama & fokus lagi ke kolom input
  inputNama.value = "";
  inputNama.focus();
}

// Hapus kebiasaan setelah konfirmasi (supaya tidak kehapus nyasar)
function hapusHabit(id) {
  const habit = daftarHabit.find((h) => h.id === id);
  if (!habit) return;

  const yakin = confirm(`Hapus "${habit.nama}" beserta seluruh riwayatnya?`);
  if (!yakin) return; // batal kalau user tidak setuju

  // Saring daftar: sisakan semua kebiasaan KECUALI yang id-nya cocok
  daftarHabit = daftarHabit.filter((h) => h.id !== id);

  simpanData();
  render();
}

/* ------------------- 6. CENTANG HARI ------------------- */

// Toggle (nyala/matikan) centang pada tanggal tertentu
function toggleCeklis(id, kunci) {
  const habit = daftarHabit.find((h) => h.id === id);
  if (!habit) return;

  if (habit.ceklis[kunci]) {
    delete habit.ceklis[kunci]; // batalkan centang
  } else {
    habit.ceklis[kunci] = true; // beri centang
  }

  simpanData();
  render();
}

/* ------------------- 7. RENDER (GAMBAR ULANG LAYAR) ------------------- */

// Fungsi utama: bangun ulang seluruh daftar kebiasaan dari data terbaru.
// Pola "render ulang semuanya" paling gampang dipahami pemula:
// data berubah -> panggil render() -> tampilan ikut berubah.
function render() {
  const wadah = document.getElementById("daftar-habit");
  const pesanKosong = document.getElementById("kosong");
  const hariIni = kunciTanggal(new Date());

  wadah.innerHTML = ""; // kosongkan dulu, lalu isi ulang dari data

  // Tampilkan/sembunyikan pesan "belum ada kebiasaan"
  pesanKosong.hidden = daftarHabit.length > 0;

  daftarHabit.forEach((habit) => {
    const kartu = document.createElement("div");
    kartu.className = "kartu-habit";
    kartu.style.setProperty("--warna-habit", habit.warna); // warna aksen kartu

    const streak = hitungStreak(habit);

    // --- Baris atas: emoji, nama, tombol hapus ---
    const atas = document.createElement("div");
    atas.className = "habit-atas";
    atas.innerHTML = `
      <span class="emoji">${habit.emoji}</span>
      <span class="nama">${escapeHTML(habit.nama)}</span>
    `;

    const tombolHapus = document.createElement("button");
    tombolHapus.className = "tombol hapus";
    tombolHapus.textContent = "Hapus";
    tombolHapus.addEventListener("click", () => hapusHabit(habit.id));
    atas.appendChild(tombolHapus);
    kartu.appendChild(atas);

    // --- Label streak ---
    const labelStreak = document.createElement("div");
    labelStreak.className = "streak";
    labelStreak.textContent = streak > 0 ? `🔥 Streak: ${streak} hari berturut-turut` : "Belum ada streak — mulai hari ini!";
    kartu.appendChild(labelStreak);

    // --- Centang hari ini ---
    const barisCeklis = document.createElement("label");
    barisCeklis.className = "baris-ceklis";

    const kotak = document.createElement("input");
    kotak.type = "checkbox";
    kotak.className = "ceklis";
    kotak.checked = Boolean(habit.ceklis[hariIni]);
    kotak.addEventListener("change", () => toggleCeklis(habit.id, hariIni));

    const teksCeklis = document.createElement("span");
    teksCeklis.className = "teks-ceklis";
    teksCeklis.textContent = "Sudah dikerjakan hari ini?";

    barisCeklis.appendChild(kotak);
    barisCeklis.appendChild(teksCeklis);
    kartu.appendChild(barisCeklis);

    // --- Grid 7 hari terakhir ---
    const grid = document.createElement("div");
    grid.className = "grid-hari";

    tujuhHariTerakhir().forEach((hari) => {
      const kotakHari = document.createElement("button");
      kotakHari.type = "button";
      kotakHari.className = "kotak-hari";
      if (habit.ceklis[hari.kunci]) kotakHari.classList.add("terisi");
      if (hari.adalahHariIni) kotakHari.classList.add("hari-ini");

      const huruf = document.createElement("span");
      huruf.className = "huruf";
      huruf.textContent = HARI_SINGKAT[hari.tanggal.getDay()];

      const angka = document.createElement("span");
      angka.className = "angka";
      angka.textContent = hari.tanggal.getDate();

      kotakHari.appendChild(huruf);
      kotakHari.appendChild(angka);
      kotakHari.title = hari.kunci; // tanggal lengkap muncul saat kotak di-hover
      kotakHari.addEventListener("click", () => toggleCeklis(habit.id, hari.kunci));

      grid.appendChild(kotakHari);
    });

    kartu.appendChild(grid);
    wadah.appendChild(kartu);
  });
}

/* ------------------- 8. MULAI APLIKASI ------------------- */

// Pasang "pendengar" event form, bangun pilihan emoji/warna,
// lalu gambar isi halaman pertama kali.
document.getElementById("form-habit").addEventListener("submit", handleSubmit);
bangunPilihEmoji();
bangunPilihWarna();
render();
