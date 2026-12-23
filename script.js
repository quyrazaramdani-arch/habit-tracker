/* Habit Planner: data tetap memakai kunci lama supaya kebiasaan yang sudah disimpan tidak hilang. */
const KUNCI_DATA = "habit-tracker:data";
const NAMA_HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_HARI_PANJANG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
let daftarHabit = muatData();

// Muat data yang pernah disimpan. Properti emoji lama boleh tetap ada di data,
// tapi tidak ditampilkan di tampilan aplikasi.
function muatData() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI_DATA) || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((habit) => habit && typeof habit === "object").map((habit) => ({
      id: String(habit.id || `${Date.now()}-${Math.random()}`),
      nama: String(habit.nama || "Kebiasaan baru"),
      ceklis: habit.ceklis && typeof habit.ceklis === "object" ? habit.ceklis : {},
      // Kebiasaan lama tetap muncul di daftar meskipun belum memiliki tanggal dibuat.
      dibuatPada: typeof habit.dibuatPada === "string" ? habit.dibuatPada : "",
    }));
  } catch (error) {
    console.warn("Data kebiasaan tidak terbaca:", error);
    return [];
  }
}

// Simpan otomatis setiap kali ada perubahan.
function simpanData() {
  try {
    localStorage.setItem(KUNCI_DATA, JSON.stringify(daftarHabit));
  } catch (error) {
    alert("Data belum berhasil disimpan. Coba kosongkan sedikit ruang penyimpanan browser.");
    console.error(error);
  }
}

// Buat kunci tanggal lokal YYYY-MM-DD tanpa pergeseran zona waktu.
function kunciTanggal(tanggal) {
  return `${tanggal.getFullYear()}-${String(tanggal.getMonth() + 1).padStart(2, "0")}-${String(tanggal.getDate()).padStart(2, "0")}`;
}

function buatRentangMinggu() {
  const hari = [];
  for (let mundur = 6; mundur >= 0; mundur--) {
    const tanggal = new Date();
    tanggal.setDate(tanggal.getDate() - mundur);
    hari.push({ tanggal, kunci: kunciTanggal(tanggal), hariIni: mundur === 0 });
  }
  return hari;
}

function hitungStreak(habit) {
  let streak = 0;
  const tanggal = new Date();
  // Kalau belum selesai hari ini, streak masih dihitung dari kemarin.
  if (!habit.ceklis[kunciTanggal(tanggal)]) tanggal.setDate(tanggal.getDate() - 1);
  while (habit.ceklis[kunciTanggal(tanggal)]) {
    streak++;
    tanggal.setDate(tanggal.getDate() - 1);
  }
  return streak;
}

function habitAktifPada(kunci) {
  return daftarHabit.filter((habit) => !habit.dibuatPada || habit.dibuatPada <= kunci);
}

function formatTanggal(tanggal, opsi = {}) {
  return new Intl.DateTimeFormat("id-ID", opsi).format(tanggal);
}

// Buat elemen dan isi teks sebagai teks biasa, bukan HTML dari input pengguna.
function buatElemen(tag, kelas, teks) {
  const elemen = document.createElement(tag);
  if (kelas) elemen.className = kelas;
  if (teks !== undefined) elemen.textContent = teks;
  return elemen;
}

function gambarRiwayat(habit) {
  const baris = buatElemen("div", "history-row");
  baris.setAttribute("aria-label", `Riwayat tujuh hari untuk ${habit.nama}`);
  baris.appendChild(buatElemen("span", "history-title", "7 hari"));

  buatRentangMinggu().forEach((hari) => {
    const sudah = Boolean(habit.ceklis[hari.kunci]);
    const tombol = buatElemen("button", "history-day", `${NAMA_HARI[hari.tanggal.getDay()]}\n${hari.tanggal.getDate()}`);
    tombol.type = "button";
    tombol.classList.toggle("is-done", sudah);
    tombol.classList.toggle("is-today", hari.hariIni);
    tombol.setAttribute("aria-pressed", String(sudah));
    tombol.setAttribute("aria-label", `${NAMA_HARI_PANJANG[hari.tanggal.getDay()]} ${formatTanggal(hari.tanggal, { day: "numeric", month: "long" })}: ${sudah ? "selesai" : "belum selesai"}. Klik untuk mengubah.`);
    tombol.title = `${hari.kunci} · klik untuk mengubah`;
    tombol.addEventListener("click", () => toggleCeklis(habit.id, hari.kunci));
    baris.appendChild(tombol);
  });
  return baris;
}

function gambarDaftar() {
  const wadah = document.getElementById("daftar-habit");
  const kosong = document.getElementById("pesan-kosong");
  wadah.replaceChildren();
  kosong.hidden = daftarHabit.length !== 0;

  daftarHabit.forEach((habit) => {
    const item = buatElemen("article", "task-item");
    const sudahHariIni = Boolean(habit.ceklis[kunciTanggal(new Date())]);
    item.classList.toggle("is-done", sudahHariIni);

    const utama = buatElemen("div", "task-main");
    const centang = document.createElement("input");
    centang.type = "checkbox";
    centang.className = "task-check";
    centang.checked = sudahHariIni;
    centang.setAttribute("aria-label", `Tandai ${habit.nama} selesai hari ini`);
    centang.addEventListener("change", () => toggleCeklis(habit.id, kunciTanggal(new Date())));
    utama.appendChild(centang);
    utama.appendChild(buatElemen("span", "task-name", habit.nama));

    const streak = hitungStreak(habit);
    if (streak > 0) utama.appendChild(buatElemen("span", "streak-tag", `Streak ${streak}h`));

    const hapus = buatElemen("button", "delete-button", "Hapus");
    hapus.type = "button";
    hapus.setAttribute("aria-label", `Hapus kebiasaan ${habit.nama}`);
    hapus.addEventListener("click", () => hapusHabit(habit.id));
    utama.appendChild(hapus);

    item.append(utama, gambarRiwayat(habit));
    wadah.appendChild(item);
  });
}

function gambarGrafik() {
  const wadah = document.getElementById("grafik-mingguan");
  wadah.replaceChildren();

  buatRentangMinggu().forEach((hari) => {
    const aktif = habitAktifPada(hari.kunci);
    const selesai = aktif.filter((habit) => Boolean(habit.ceklis[hari.kunci])).length;
    const persen = aktif.length ? Math.round((selesai / aktif.length) * 100) : 0;
    const kolom = buatElemen("div", `chart-day${hari.hariIni ? " today" : ""}`);
    const angka = buatElemen("span", "chart-number", String(selesai));
    const track = buatElemen("div", "chart-bar-track");
    const batang = buatElemen("span", "chart-bar");
    batang.style.height = `${persen ? Math.max(8, persen) : 3}%`;
    track.appendChild(batang);
    kolom.append(angka, track, buatElemen("span", "chart-label", NAMA_HARI[hari.tanggal.getDay()]));
    kolom.setAttribute("aria-label", `${NAMA_HARI_PANJANG[hari.tanggal.getDay()]}: ${selesai} dari ${aktif.length} rencana selesai`);
    kolom.title = `${formatTanggal(hari.tanggal, { day: "numeric", month: "short" })}: ${selesai}/${aktif.length} selesai`;
    wadah.appendChild(kolom);
  });
}

function gambarRingkasan() {
  const hariIni = kunciTanggal(new Date());
  const selesai = daftarHabit.filter((habit) => Boolean(habit.ceklis[hariIni])).length;
  const total = daftarHabit.length;
  const persen = total ? Math.round((selesai / total) * 100) : 0;
  const track = document.getElementById("progress-track");

  document.getElementById("tanggal-header").textContent = formatTanggal(new Date(), { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("tanggal-hari-ini").textContent = formatTanggal(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  document.getElementById("persen-hari-ini").textContent = `${persen}%`;
  document.getElementById("stat-selesai").textContent = `${selesai}/${total}`;
  document.getElementById("stat-total").textContent = String(total);
  document.getElementById("stat-streak").textContent = `${daftarHabit.reduce((maks, habit) => Math.max(maks, hitungStreak(habit)), 0)} hari`;
  document.getElementById("jumlah-rencana").textContent = `${total} ${total === 1 ? "item" : "item"}`;
  document.getElementById("teks-progres").textContent = total ? `${selesai} dari ${total} rencana selesai` : "Tambahkan kebiasaan untuk mulai menyusun hari.";
  track.setAttribute("aria-valuenow", String(persen));
  document.getElementById("progress-fill").style.width = `${persen}%`;
}

function render() {
  gambarRingkasan();
  gambarDaftar();
  gambarGrafik();
}

function toggleCeklis(id, kunci) {
  const habit = daftarHabit.find((item) => item.id === id);
  if (!habit) return;
  if (habit.ceklis[kunci]) delete habit.ceklis[kunci];
  else habit.ceklis[kunci] = true;
  simpanData();
  render();
}

function hapusHabit(id) {
  const habit = daftarHabit.find((item) => item.id === id);
  if (!habit || !confirm(`Hapus "${habit.nama}" beserta seluruh riwayatnya?`)) return;
  daftarHabit = daftarHabit.filter((item) => item.id !== id);
  simpanData();
  render();
}

document.getElementById("form-habit").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("input-nama");
  const nama = input.value.trim();
  if (!nama) return;
  daftarHabit.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nama,
    dibuatPada: kunciTanggal(new Date()),
    ceklis: {},
  });
  simpanData();
  render();
  event.currentTarget.reset();
  input.focus();
});

render();
