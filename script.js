/* Habit Planner: data tetap memakai kunci lama supaya kebiasaan yang sudah disimpan tidak hilang. */
const KUNCI_DATA = "habit-tracker:data";
const NAMA_HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_HARI_PANJANG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
let daftarHabit = muatData();

// Muat struktur data lama juga: properti emoji dan ceklis tetap dipakai.
function muatData() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI_DATA) || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter((h) => h && typeof h === "object").map((h) => ({
      id: String(h.id || `${Date.now()}-${Math.random()}`),
      nama: String(h.nama || "Kebiasaan baru"),
      emoji: typeof h.emoji === "string" ? h.emoji : "",
      ceklis: h.ceklis && typeof h.ceklis === "object" ? h.ceklis : {},
      // Data lama belum punya tanggal pembuatan; kebiasaan lama dianggap sudah ada.
      dibuatPada: typeof h.dibuatPada === "string" ? h.dibuatPada : "",
    }));
  } catch (error) {
    console.warn("Data kebiasaan tidak terbaca:", error);
    return [];
  }
}

function simpanData() {
  try {
    localStorage.setItem(KUNCI_DATA, JSON.stringify(daftarHabit));
  } catch (error) {
    alert("Data belum berhasil disimpan. Coba kosongkan sedikit ruang penyimpanan browser.");
    console.error(error);
  }
}

// Bentuk tanggal lokal sebagai YYYY-MM-DD, tanpa pergeseran zona waktu.
function kunciTanggal(tanggal) {
  return `${tanggal.getFullYear()}-${String(tanggal.getMonth() + 1).padStart(2, "0")}-${String(tanggal.getDate()).padStart(2, "0")}`;
}

function tanggalDariKunci(kunci) {
  const [tahun, bulan, hari] = kunci.split("-").map(Number);
  return new Date(tahun, bulan - 1, hari);
}

function buatRentangMinggu() {
  const hasil = [];
  for (let mundur = 6; mundur >= 0; mundur--) {
    const tanggal = new Date();
    tanggal.setDate(tanggal.getDate() - mundur);
    hasil.push({ tanggal, kunci: kunciTanggal(tanggal), hariIni: mundur === 0 });
  }
  return hasil;
}

function hitungStreak(habit) {
  let jumlah = 0;
  const tanggal = new Date();
  if (!habit.ceklis[kunciTanggal(tanggal)]) tanggal.setDate(tanggal.getDate() - 1);
  while (habit.ceklis[kunciTanggal(tanggal)]) {
    jumlah++;
    tanggal.setDate(tanggal.getDate() - 1);
  }
  return jumlah;
}

function habitAktifPada(tanggalKunci) {
  return daftarHabit.filter((habit) => !habit.dibuatPada || habit.dibuatPada <= tanggalKunci);
}

function formatTanggal(tanggal, opsi = {}) {
  return new Intl.DateTimeFormat("id-ID", opsi).format(tanggal);
}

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
    const tombol = buatElemen("button", "history-day", `${NAMA_HARI[hari.tanggal.getDay()]}\n${hari.tanggal.getDate()}`);
    const sudah = Boolean(habit.ceklis[hari.kunci]);
    tombol.type = "button";
    tombol.classList.toggle("is-done", sudah);
    tombol.classList.toggle("is-today", hari.hariIni);
    tombol.setAttribute("aria-pressed", String(sudah));
    tombol.setAttribute("aria-label", `${NAMA_HARI_PANJANG[hari.tanggal.getDay()]} ${formatTanggal(hari.tanggal, { day: "numeric", month: "long" })}: ${sudah ? "selesai" : "belum selesai"}. Klik untuk mengubah.`);
    tombol.title = `${kunciTanggal(hari.tanggal)} · klik untuk mengubah`;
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

    const namaPembungkus = buatElemen("div", "task-name-wrap");
    if (habit.emoji) namaPembungkus.appendChild(buatElemen("span", "task-icon", habit.emoji));
    namaPembungkus.appendChild(buatElemen("span", "task-name", habit.nama));
    utama.appendChild(namaPembungkus);

    const streak = hitungStreak(habit);
    if (streak > 0) utama.appendChild(buatElemen("span", "streak-tag", `Streak ${streak}h`));

    const hapus = buatElemen("button", "delete-button", "Hapus");
    hapus.type = "button";
    hapus.setAttribute("aria-label", `Hapus kebiasaan ${habit.nama}`);
    hapus.addEventListener("click", () => hapusHabit(habit.id));
    utama.appendChild(hapus);

    item.appendChild(utama);
    item.appendChild(gambarRiwayat(habit));
    wadah.appendChild(item);
  });
}

function gambarGrafik() {
  const wadah = document.getElementById("grafik-mingguan");
  wadah.replaceChildren();
  const rentang = buatRentangMinggu();

  rentang.forEach((hari) => {
    const aktif = habitAktifPada(hari.kunci);
    const selesai = aktif.filter((habit) => Boolean(habit.ceklis[hari.kunci])).length;
    const persentase = aktif.length ? Math.round((selesai / aktif.length) * 100) : 0;

    const kolom = buatElemen("div", `chart-day${hari.hariIni ? " today" : ""}`);
    const angka = buatElemen("span", "chart-number", String(selesai));
    const track = buatElemen("div", "chart-bar-track");
    const batang = buatElemen("span", "chart-bar");
    batang.style.height = `${persentase ? Math.max(8, persentase) : 3}%`;
    track.appendChild(batang);
    const label = buatElemen("span", "chart-label", NAMA_HARI[hari.tanggal.getDay()]);
    kolom.setAttribute("aria-label", `${NAMA_HARI_PANJANG[hari.tanggal.getDay()]}, ${selesai} dari ${aktif.length} rencana selesai`);
    kolom.title = `${formatTanggal(hari.tanggal, { day: "numeric", month: "short" })}: ${selesai}/${aktif.length} selesai`;
    kolom.append(angka, track, label);
    wadah.appendChild(kolom);
  });
}

function gambarRingkasan() {
  const hariIni = kunciTanggal(new Date());
  const selesai = daftarHabit.filter((habit) => Boolean(habit.ceklis[hariIni])).length;
  const total = daftarHabit.length;
  const persen = total ? Math.round((selesai / total) * 100) : 0;
  const progres = document.getElementById("progress-track");

  document.getElementById("tanggal-header").textContent = formatTanggal(new Date(), { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("tanggal-hari-ini").textContent = formatTanggal(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  document.getElementById("persen-hari-ini").textContent = `${persen}%`;
  document.getElementById("stat-selesai").textContent = `${selesai}/${total}`;
  document.getElementById("stat-total").textContent = String(total);
  document.getElementById("stat-streak").textContent = `${daftarHabit.reduce((tertinggi, h) => Math.max(tertinggi, hitungStreak(h)), 0)} hari`;
  document.getElementById("jumlah-rencana").textContent = `${total} ${total === 1 ? "item" : "item"}`;
  document.getElementById("teks-progres").textContent = total ? `${selesai} dari ${total} rencana selesai` : "Tambahkan kebiasaan untuk mulai menyusun hari.";
  progres.setAttribute("aria-valuenow", String(persen));
  document.getElementById("progress-fill").style.width = `${persen}%`;
}

function render() {
  gambarRingkasan();
  gambarDaftar();
  gambarGrafik();
}

function toggleCeklis(id, tanggalKunci) {
  const habit = daftarHabit.find((item) => item.id === id);
  if (!habit) return;
  if (habit.ceklis[tanggalKunci]) delete habit.ceklis[tanggalKunci];
  else habit.ceklis[tanggalKunci] = true;
  simpanData();
  render();
}

function hapusHabit(id) {
  const habit = daftarHabit.find((item) => item.id === id);
  if (!habit) return;
  if (!confirm(`Hapus "${habit.nama}" beserta seluruh riwayatnya?`)) return;
  daftarHabit = daftarHabit.filter((item) => item.id !== id);
  simpanData();
  render();
}

document.getElementById("form-habit").addEventListener("submit", (event) => {
  event.preventDefault();
  const nama = document.getElementById("input-nama").value.trim();
  const emoji = document.getElementById("input-ikon").value.trim();
  if (!nama) return;
  daftarHabit.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nama,
    emoji,
    dibuatPada: kunciTanggal(new Date()),
    ceklis: {},
  });
  simpanData();
  render();
  event.currentTarget.reset();
  document.getElementById("input-nama").focus();
});

render();
