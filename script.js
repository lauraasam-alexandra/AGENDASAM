/* =========================================================
   AGENDA HARIAN SAMANTHA
   Firebase Firestore + LocalStorage Backup
   ========================================================= */


/* ================= FIREBASE ================= */

const firebaseConfig = {
  apiKey: "AIzaSyAD3Kempgc86CRzNdXpy1sYTwFTPeaUsvU",
  authDomain: "agenda-harian-samantha.firebaseapp.com",
  projectId: "agenda-harian-samantha",
  storageBucket: "agenda-harian-samantha.firebasestorage.app",
  messagingSenderId: "574102365620",
  appId: "1:574102365620:web:bc54ddabca787175b1fee1",
  measurementId: "G-37HL06CC15"
};

let db = null;
let firebaseReady = false;

try {

  if (typeof firebase !== "undefined") {

    firebase.initializeApp(firebaseConfig);

    db = firebase.firestore();

    firebaseReady = true;

    console.log("🔥 Firebase berhasil terhubung.");

  } else {

    console.warn("Firebase SDK tidak ditemukan.");

  }

} catch (error) {

  console.error("Firebase gagal diinisialisasi:", error);

}


/*
  Sementara kita pakai satu document untuk data Samantha.
  Nanti kalau mau login banyak user, bagian ini bisa dikembangkan.
*/

const FIREBASE_USER_ID = "samantha";


/* ================= STATE ================= */

const HARI = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu"
];

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember"
];

const SUBJECT_COLORS = [
  "#4FD1C5",
  "#F5B860",
  "#F0756B",
  "#B79CFF",
  "#7FB8FF",
  "#FF9EC4",
  "#C6E86B",
  "#FFD16A"
];

let jadwal = {};
let subjects = [];
let tugas = [];
let todos = [];

let selectedDay = null;
let selectedSubject = null;

let calDate = new Date();
calDate.setDate(1);

let selectedCalDay = null;


/* ================= TEMPLATE JADWAL ================= */

const TEMPLATE_JADWAL = {

  Senin: [
    {mulai:"07:00", selesai:"07:45", kegiatan:"PJOK: Ibu Roch"},
    {mulai:"07:45", selesai:"08:30", kegiatan:"PJOK: Ibu Roch"},
    {mulai:"08:30", selesai:"09:15", kegiatan:"PPKN: Ibu Friska"},
    {mulai:"09:40", selesai:"10:25", kegiatan:"PPKN: Ibu Friska"},
    {mulai:"10:25", selesai:"11:10", kegiatan:"BIO: Ibu Lina"},
    {mulai:"11:10", selesai:"11:55", kegiatan:"BIO: Ibu Lina"},
    {mulai:"12:15", selesai:"13:00", kegiatan:"MAT: Ibu Rosa"},
    {mulai:"13:00", selesai:"13:45", kegiatan:"MAT: Ibu Rosa"}
  ],

  Selasa: [
    {mulai:"07:00", selesai:"07:45", kegiatan:"EKO: Ibu Ambar"},
    {mulai:"07:45", selesai:"08:30", kegiatan:"EKO: Ibu Ambar"},
    {mulai:"08:30", selesai:"09:15", kegiatan:"ADV ENG: Mr Paul"},
    {mulai:"09:40", selesai:"10:25", kegiatan:"AGAMA: Pak Ben"},
    {mulai:"10:25", selesai:"11:10", kegiatan:"AGAMA: Pak Ben"},
    {mulai:"11:10", selesai:"11:55", kegiatan:"TIK: Pak Cahyo"},
    {mulai:"12:15", selesai:"13:00", kegiatan:"MATH: Mr Chris"},
    {mulai:"13:00", selesai:"13:45", kegiatan:"MATH: Mr Chris"}
  ],

  Rabu: [
    {mulai:"07:00", selesai:"07:45", kegiatan:"BI: Ibu Christi"},
    {mulai:"07:45", selesai:"08:30", kegiatan:"BI: Ibu Christi"},
    {mulai:"08:30", selesai:"09:15", kegiatan:"KIMIA: Pak Manik"},
    {mulai:"09:40", selesai:"10:25", kegiatan:"KIMIA: Pak Manik"},
    {mulai:"10:25", selesai:"11:10", kegiatan:"SENBUD: Pak Iko"},
    {mulai:"11:10", selesai:"11:55", kegiatan:"SENBUD: Pak Iko"},
    {mulai:"12:15", selesai:"13:00", kegiatan:"GEO: Ibu Tyas"},
    {mulai:"13:00", selesai:"13:45", kegiatan:"GEO: Ibu Tyas"}
  ],

  Kamis: [
    {mulai:"07:00", selesai:"07:45", kegiatan:"FISIKA: Ibu Maria"},
    {mulai:"07:45", selesai:"08:30", kegiatan:"FISIKA: Ibu Maria"},
    {mulai:"08:30", selesai:"09:15", kegiatan:"SOS: Ibu Icha"},
    {mulai:"09:40", selesai:"10:25", kegiatan:"SOS: Ibu Icha"},
    {mulai:"10:25", selesai:"11:10", kegiatan:"BI: Ibu Christi"},
    {mulai:"11:10", selesai:"11:55", kegiatan:"JERMAN: Frau Murni"},
    {mulai:"12:15", selesai:"13:00", kegiatan:"Com Science: Ms Mila"},
    {mulai:"13:00", selesai:"13:45", kegiatan:"Com Science: Ms Mila"}
  ],

  Jumat: [
    {mulai:"07:00", selesai:"07:45", kegiatan:"ENG: Ms Woro"},
    {mulai:"07:45", selesai:"08:30", kegiatan:"ENG: Ms Woro"},
    {mulai:"08:30", selesai:"09:15", kegiatan:"Sejarah: Ibu Yovi"},
    {mulai:"09:40", selesai:"10:25", kegiatan:"Sejarah: Ibu Yovi"},
    {mulai:"10:25", selesai:"11:10", kegiatan:"Logistik: Pak Ben"},
    {mulai:"11:10", selesai:"11:55", kegiatan:"STEAM X: Ibu Roch"},
    {mulai:"12:15", selesai:"13:00", kegiatan:"STEAM X: Ibu Roch"},
    {mulai:"13:00", selesai:"13:45", kegiatan:"BK/WK: Ibu Roch"}
  ],

  Sabtu: [],

  Minggu: []

};


/* ================= UTILITY ================= */

function dayNameOf(date) {

  const map = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu"
  ];

  return map[date.getDay()];

}


function pad(n) {

  return n < 10 ? "0" + n : "" + n;

}


function isoDate(date) {

  return (
    date.getFullYear() +
    "-" +
    pad(date.getMonth() + 1) +
    "-" +
    pad(date.getDate())
  );

}


function uid() {

  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 7)
  );

}


function colorForSubject(name) {

  let h = 0;

  for (let i = 0; i < name.length; i++) {

    h += name.charCodeAt(i);

  }

  return SUBJECT_COLORS[
    h % SUBJECT_COLORS.length
  ];

}


function escapeHtml(str) {

  const div = document.createElement("div");

  div.textContent = str ?? "";

  return div.innerHTML;

}


function toast(msg) {

  const t = document.getElementById("toast");

  if (!t) return;

  t.textContent = msg;

  t.classList.add("show");

  clearTimeout(t._timer);

  t._timer = setTimeout(() => {

    t.classList.remove("show");

  }, 1800);

}


/* =========================================================
   DATA NORMALIZATION
   ========================================================= */

function normalizeData(data) {

  data = data || {};

  jadwal = data.jadwal || {};
  subjects = Array.isArray(data.subjects)
    ? data.subjects
    : [];

  tugas = Array.isArray(data.tugas)
    ? data.tugas
    : [];

  todos = Array.isArray(data.todos)
    ? data.todos
    : [];


  HARI.forEach(hari => {

    if (!Array.isArray(jadwal[hari])) {

      jadwal[hari] = [];

    }

  });

}


/* =========================================================
   LOCAL STORAGE
   ========================================================= */

function getLocalData() {

  try {

    const raw =
      localStorage.getItem("planner-data");

    if (!raw) {

      return null;

    }

    return JSON.parse(raw);

  } catch (error) {

    console.error(
      "LocalStorage gagal dibaca:",
      error
    );

    return null;

  }

}


function saveLocalData() {

  try {

    localStorage.setItem(
      "planner-data",
      JSON.stringify({
        jadwal,
        subjects,
        tugas,
        todos
      })
    );

    return true;

  } catch (error) {

    console.error(
      "LocalStorage gagal disimpan:",
      error
    );

    return false;

  }

}


/* =========================================================
   FIRESTORE
   ========================================================= */

function getFirebaseDocument() {

  if (!firebaseReady || !db) {

    return null;

  }

  return db
    .collection("users")
    .doc(FIREBASE_USER_ID);

}


async function loadFirebaseData() {

  if (!firebaseReady || !db) {

    return null;

  }

  try {

    const doc =
      await getFirebaseDocument().get();

    if (!doc.exists) {

      console.log(
        "📁 Document Firebase belum ada."
      );

      return null;

    }

    console.log(
      "☁️ Data berhasil diambil dari Firebase."
    );

    return doc.data();

  } catch (error) {

    console.error(
      "❌ Gagal mengambil data Firebase:",
      error
    );

    return null;

  }

}


async function saveFirebaseData() {

  if (!firebaseReady || !db) {

    console.warn(
      "Firebase tidak aktif. Data tetap disimpan di LocalStorage."
    );

    return false;

  }

  try {

    await getFirebaseDocument().set({

      jadwal,
      subjects,
      tugas,
      todos,

      updatedAt:
        firebase.firestore.FieldValue.serverTimestamp()

    }, {

      merge: true

    });

    console.log(
      "☁️ Data berhasil disimpan ke Firebase."
    );

    return true;

  } catch (error) {

    console.error(
      "❌ Gagal menyimpan ke Firebase:",
      error
    );

    return false;

  }

}


/* =========================================================
   SAVE ALL
   ========================================================= */

async function saveAll() {

  /*
    PENTING:
    LocalStorage disimpan terlebih dahulu.
    Jadi kalau Firebase error,
    data custom tetap aman.
  */

  saveLocalData();

  /*
    Setelah itu baru Firebase.
  */

  await saveFirebaseData();

}


/* =========================================================
   LOAD ALL
   ========================================================= */

async function loadAll() {

  console.log(
    "📦 Memulai proses load data..."
  );


  const localData =
    getLocalData();


  /*
    Kalau ada data LocalStorage,
    kita prioritaskan data tersebut.

    Ini sengaja supaya data custom
    yang sudah kamu punya TIDAK HILANG.
  */

  if (localData) {

    console.log(
      "💾 Menggunakan data LocalStorage yang sudah ada."
    );

    normalizeData(localData);

  } else {

    /*
      Kalau belum ada LocalStorage,
      baru coba ambil Firebase.
    */

    const firebaseData =
      await loadFirebaseData();

    if (firebaseData) {

      console.log(
        "☁️ Menggunakan data Firebase."
      );

      normalizeData(firebaseData);

      saveLocalData();

    } else {

      /*
        Kalau dua-duanya belum ada,
        buat jadwal template.
      */

      normalizeData({});

      const kosong =
        HARI.every(
          h => jadwal[h].length === 0
        );

      if (kosong) {

        HARI.forEach(h => {

          jadwal[h] =
            TEMPLATE_JADWAL[h].map(x => ({

              id: uid(),

              mulai: x.mulai,

              selesai: x.selesai,

              kegiatan: x.kegiatan

            }));

        });

      }

      saveLocalData();

    }

  }


  /*
    Pastikan semua hari selalu tersedia.
  */

  HARI.forEach(h => {

    if (!Array.isArray(jadwal[h])) {

      jadwal[h] = [];

    }

  });


  /*
    Kalau Firebase belum memiliki data,
    upload data LocalStorage sekarang.

    Kalau Firebase sudah ada,
    data custom lokal tetap dipertahankan
    untuk saat ini.
  */

  if (firebaseReady) {

    const firebaseData =
      await loadFirebaseData();

    if (!firebaseData) {

      await saveFirebaseData();

    }

  }

}


/* =========================================================
   TABS
   ========================================================= */

function setupTabs() {

  document
    .querySelectorAll(".tab-btn")
    .forEach(btn => {

      btn.addEventListener(
        "click",
        () => {

          document
            .querySelectorAll(".tab-btn")
            .forEach(b =>
              b.classList.remove("active")
            );

          document
            .querySelectorAll(".tab-panel")
            .forEach(p =>
              p.classList.remove("active")
            );

          btn.classList.add("active");

          const panel =
            document.getElementById(
              "tab-" + btn.dataset.tab
            );

          if (panel) {

            panel.classList.add("active");

          }

          if (
            btn.dataset.tab ===
            "kalender"
          ) {

            renderCalendar();

          }

        }
      );

    });

}


/* =========================================================
   CLOCK
   ========================================================= */

function tickClock() {

  const now = new Date();

  const dateEl =
    document.getElementById("todayDate");

  const timeEl =
    document.getElementById("todayTime");


  if (dateEl) {

    dateEl.textContent =
      dayNameOf(now) +
      ", " +
      now.getDate() +
      " " +
      BULAN[now.getMonth()] +
      " " +
      now.getFullYear();

  }


  if (timeEl) {

    timeEl.textContent =
      pad(now.getHours()) +
      ":" +
      pad(now.getMinutes()) +
      ":" +
      pad(now.getSeconds());

  }

}


/* =========================================================
   JADWAL - DAY BUTTONS
   ========================================================= */

function renderDayRow() {

  const tomorrow = new Date();

  tomorrow.setDate(
    tomorrow.getDate() + 1
  );

  const tomorrowName =
    dayNameOf(tomorrow);


  const row =
    document.getElementById("dayRow");

  if (!row) return;

  row.innerHTML = "";


  HARI.forEach(h => {

    const btn =
      document.createElement("button");


    btn.type = "button";


    btn.className =
      "day-btn" +
      (h === selectedDay
        ? " active"
        : "") +
      (h === tomorrowName
        ? " is-tomorrow"
        : "");


    btn.textContent = h;


    btn.addEventListener(
      "click",
      () => {

        selectedDay = h;

        renderDayRow();

        renderJadwalList();

      }
    );


    row.appendChild(btn);

  });

}


/* =========================================================
   BESOK
   ========================================================= */

function renderBesok() {

  const tomorrow =
    new Date();

  tomorrow.setDate(
    tomorrow.getDate() + 1
  );


  const nama =
    dayNameOf(tomorrow);


  const title =
    document.getElementById(
      "besokTitle"
    );

  if (title) {

    title.textContent =
      nama +
      ", " +
      tomorrow.getDate() +
      " " +
      BULAN[tomorrow.getMonth()];

  }


  const data =
    (jadwal[nama] || [])
      .slice()
      .sort(
        (a, b) =>
          a.mulai.localeCompare(
            b.mulai
          )
      );


  const list =
    document.getElementById(
      "besokList"
    );

  if (!list) return;

  list.innerHTML = "";


  if (data.length === 0) {

    list.innerHTML =
      '<div class="empty-state">Belum ada jadwal.</div>';

    return;

  }


  data.forEach(item => {

    const li =
      document.createElement("li");

    li.className =
      "banner-item";


    li.innerHTML = `
      <span class="banner-time">
        ${escapeHtml(item.mulai)}–${escapeHtml(item.selesai)}
      </span>

      <span>
        ${escapeHtml(item.kegiatan)}
      </span>
    `;


    list.appendChild(li);

  });

}


/* =========================================================
   RENDER JADWAL
   ========================================================= */

function renderJadwalList() {

  const list =
    document.getElementById(
      "jadwalList"
    );

  if (!list) return;

  list.innerHTML = "";


  if (!selectedDay) {

    list.innerHTML =
      '<div class="empty-state">Pilih hari.</div>';

    return;

  }


  const data =
    (jadwal[selectedDay] || [])
      .slice()
      .sort(
        (a, b) =>
          a.mulai.localeCompare(
            b.mulai
          )
      );


  if (data.length === 0) {

    list.innerHTML =
      `<div class="empty-state">
        Tidak ada jadwal hari ${escapeHtml(selectedDay)}.
      </div>`;

    return;

  }


  data.forEach(item => {

    const li =
      document.createElement("li");

    li.className =
      "item";


    li.innerHTML = `

      <span class="item-time">
        ${escapeHtml(item.mulai)}–${escapeHtml(item.selesai)}
      </span>

      <div class="item-body">

        <div class="item-title">
          ${escapeHtml(item.kegiatan)}
        </div>

      </div>

      <button
        type="button"
        class="icon-btn"
        aria-label="Hapus jadwal"
      >
        ✕
      </button>

    `;


    const deleteBtn =
      li.querySelector(
        ".icon-btn"
      );


    deleteBtn.addEventListener(
      "click",
      async () => {

        jadwal[selectedDay] =
          jadwal[selectedDay]
            .filter(
              x => x.id !== item.id
            );


        await saveAll();

        renderJadwalList();

        renderBesok();

        toast(
          "Jadwal dihapus"
        );

      }
    );


    list.appendChild(li);

  });

}


/* =========================================================
   ADD JADWAL
   ========================================================= */

async function addJadwal() {

  const mulai =
    document.getElementById(
      "jadwalMulai"
    ).value;


  const selesai =
    document.getElementById(
      "jadwalSelesai"
    ).value;


  const kegiatan =
    document
      .getElementById(
        "jadwalKegiatan"
      )
      .value
      .trim();


  if (!selectedDay) {

    toast(
      "Pilih hari terlebih dahulu."
    );

    return;

  }


  if (!kegiatan) {

    toast(
      "Isi nama kegiatan"
    );

    return;

  }


  if (!Array.isArray(
    jadwal[selectedDay]
  )) {

    jadwal[selectedDay] = [];

  }


  jadwal[selectedDay].push({

    id: uid(),

    mulai,

    selesai,

    kegiatan

  });


  document.getElementById(
    "jadwalKegiatan"
  ).value = "";


  await saveAll();


  renderJadwalList();

  renderBesok();


  toast(
    "Jadwal ditambahkan"
  );

}


/* =========================================================
   SUBJECT
   ========================================================= */

function renderSubjectChips() {

  const wrap =
    document.getElementById(
      "subjectChips"
    );

  if (!wrap) return;

  wrap.innerHTML = "";


  if (subjects.length === 0) {

    wrap.innerHTML =
      '<div class="empty-state">Belum ada mata pelajaran.</div>';

    const form =
      document.getElementById(
        "tugasFormCard"
      );

    if (form) {

      form.style.display =
        "none";

    }

    const list =
      document.getElementById(
        "tugasList"
      );

    if (list) {

      list.innerHTML = "";

    }

    return;

  }


  subjects.forEach(subject => {

    const color =
      colorForSubject(subject);


    const chip =
      document.createElement(
        "button"
      );


    chip.type = "button";


    chip.className =
      "chip" +
      (
        subject === selectedSubject
          ? " active"
          : ""
      );


    if (
      subject === selectedSubject
    ) {

      chip.style.background =
        color;

    }


    chip.innerHTML = `
      <span
        class="dot-sm"
        style="background:${color}"
      ></span>

      ${escapeHtml(subject)}
    `;


    chip.addEventListener(
      "click",
      () => {

        selectedSubject =
          subject;

        renderSubjectChips();

        renderTugasList();

      }
    );


    wrap.appendChild(chip);

  });


  const form =
    document.getElementById(
      "tugasFormCard"
    );


  if (form) {

    form.style.display =
      selectedSubject
        ? "block"
        : "none";

  }

}


/* =========================================================
   ADD SUBJECT
   ========================================================= */

async function addSubject() {

  const input =
    document.getElementById(
      "subjectInput"
    );


  const nama =
    input.value.trim();


  if (!nama) {

    toast(
      "Isi nama mapel."
    );

    return;

  }


  if (subjects.includes(nama)) {

    toast(
      "Mapel sudah ada."
    );

    return;

  }


  subjects.push(nama);

  selectedSubject = nama;

  input.value = "";


  await saveAll();


  renderSubjectChips();

  renderTugasList();


  toast(
    "Mapel ditambahkan."
  );

}


/* =========================================================
   TUGAS
   ========================================================= */

function renderTugasList() {

  const list =
    document.getElementById(
      "tugasList"
    );

  if (!list) return;

  list.innerHTML = "";


  if (!selectedSubject) {

    return;

  }


  const data =
    tugas
      .filter(
        x =>
          x.matpel ===
          selectedSubject
      )
      .sort(
        (a, b) =>
          (a.tgl || "9999")
            .localeCompare(
              b.tgl || "9999"
            ) ||
          (a.jam || "")
            .localeCompare(
              b.jam || ""
            )
      );


  if (data.length === 0) {

    list.innerHTML =
      `<div class="empty-state">
        Belum ada tugas.
      </div>`;

    return;

  }


  const now =
    new Date();


  data.forEach(item => {

    let tag = "";

    let deadline = "";


    if (item.tgl) {

      const dl =
        new Date(
          item.tgl +
          "T" +
          (item.jam || "23:59")
        );


      deadline =
        `Deadline: ${escapeHtml(item.tgl)}${
          item.jam
            ? " · " +
              escapeHtml(item.jam)
            : ""
        }`;


      if (
        !item.done &&
        dl < now
      ) {

        tag =
          '<span class="tag overdue">Terlambat</span>';

      } else if (
        !item.done &&
        isoDate(dl) ===
          isoDate(now)
      ) {

        tag =
          '<span class="tag today">Hari ini</span>';

      }

    }


    const li =
      document.createElement("li");


    li.className =
      "item" +
      (
        item.done
          ? " done"
          : ""
      );


    li.innerHTML = `

      <input
        class="checkbox"
        type="checkbox"
        ${item.done ? "checked" : ""}
      >

      <div class="item-body">

        <div class="item-title">
          ${escapeHtml(item.judul)}
        </div>

        ${
          deadline
            ? `<div class="item-sub">
                ${deadline}
                ${tag}
              </div>`
            : ""
        }

      </div>

      <button
        type="button"
        class="icon-btn"
      >
        ✕
      </button>

    `;


    li.querySelector(
      ".checkbox"
    ).addEventListener(
      "change",
      async e => {

        item.done =
          e.target.checked;

        await saveAll();

        renderTugasList();

      }
    );


    li.querySelector(
      ".icon-btn"
    ).addEventListener(
      "click",
      async () => {

        tugas =
          tugas.filter(
            x =>
              x.id !== item.id
          );

        await saveAll();

        renderTugasList();

        toast(
          "Tugas dihapus."
        );

      }
    );


    list.appendChild(li);

  });

}


/* =========================================================
   ADD TUGAS
   ========================================================= */

async function addTugas() {

  const judul =
    document
      .getElementById(
        "tugasJudul"
      )
      .value
      .trim();


  const tgl =
    document.getElementById(
      "tugasTgl"
    ).value;


  const jam =
    document.getElementById(
      "tugasJam"
    ).value;


  if (!selectedSubject) {

    toast(
      "Pilih mata pelajaran."
    );

    return;

  }


  if (!judul) {

    toast(
      "Isi judul tugas."
    );

    return;

  }


  tugas.push({

    id: uid(),

    matpel:
      selectedSubject,

    judul,

    tgl:
      tgl || null,

    jam:
      jam || null,

    done: false

  });


  document.getElementById(
    "tugasJudul"
  ).value = "";


  document.getElementById(
    "tugasTgl"
  ).value = "";


  document.getElementById(
    "tugasJam"
  ).value = "";


  await saveAll();


  renderTugasList();


  toast(
    "Tugas ditambahkan."
  );

}


/* =========================================================
   TODO
   ========================================================= */

function renderTodoList() {

  const list =
    document.getElementById(
      "todoList"
    );

  if (!list) return;

  list.innerHTML = "";


  if (todos.length === 0) {

    list.innerHTML = `
      <div class="empty-state">
        Belum ada to-do.
      </div>
    `;

    return;

  }


  const now =
    new Date();


  const data =
    todos
      .slice()
      .sort(
        (a, b) => {

          const da =
            new Date(
              a.tgl +
              "T" +
              (a.jam || "23:59")
            );

          const db =
            new Date(
              b.tgl +
              "T" +
              (b.jam || "23:59")
            );

          return da - db;

        }
      );


  data.forEach(item => {

    const dl =
      new Date(
        item.tgl +
        "T" +
        (item.jam || "23:59")
      );


    let tag = "";


    if (
      !item.done &&
      dl < now
    ) {

      tag =
        '<span class="tag overdue">Terlambat</span>';

    } else if (
      !item.done &&
      isoDate(dl) ===
        isoDate(now)
    ) {

      tag =
        '<span class="tag today">Hari ini</span>';

    }


    const li =
      document.createElement(
        "li"
      );


    li.className =
      "item" +
      (
        item.done
          ? " done"
          : ""
      );


    li.innerHTML = `

      <input
        type="checkbox"
        class="checkbox"
        ${item.done ? "checked" : ""}
      >

      <div class="item-body">

        <div class="item-title">
          ${escapeHtml(item.judul)}
        </div>

        <div class="item-sub">

          ${escapeHtml(item.tgl)}

          ${
            item.jam
              ? " · " +
                escapeHtml(item.jam)
              : ""
          }

          ${tag}

        </div>

      </div>

      <button
        type="button"
        class="icon-btn"
      >
        ✕
      </button>

    `;


    li.querySelector(
      ".checkbox"
    ).addEventListener(
      "change",
      async e => {

        item.done =
          e.target.checked;

        await saveAll();

        renderTodoList();

      }
    );


    li.querySelector(
      ".icon-btn"
    ).addEventListener(
      "click",
      async () => {

        todos =
          todos.filter(
            x =>
              x.id !== item.id
          );

        await saveAll();

        renderTodoList();

        toast(
          "To-do dihapus."
        );

      }
    );


    list.appendChild(li);

  });

}


/* =========================================================
   ADD TODO
   ========================================================= */

async function addTodo() {

  const judul =
    document
      .getElementById(
        "todoJudul"
      )
      .value
      .trim();


  const tgl =
    document.getElementById(
      "todoTgl"
    ).value;


  const jam =
    document.getElementById(
      "todoJam"
    ).value ||
    "23:59";


  if (!judul) {

    toast(
      "Isi judul."
    );

    return;

  }


  if (!tgl) {

    toast(
      "Isi tanggal."
    );

    return;

  }


  todos.push({

    id: uid(),

    judul,

    tgl,

    jam,

    done: false

  });


  document.getElementById(
    "todoJudul"
  ).value = "";


  document.getElementById(
    "todoTgl"
  ).value = "";


  document.getElementById(
    "todoJam"
  ).value = "23:59";


  await saveAll();


  renderTodoList();


  toast(
    "To-do ditambahkan."
  );

}


/* =========================================================
   KALENDER
   ========================================================= */

function shiftMonth(n) {

  calDate.setMonth(
    calDate.getMonth() + n
  );

  selectedCalDay = null;

  renderCalendar();

}


/* =========================================================
   EVENTS
   ========================================================= */

function eventsForDate(iso) {

  return {

    t:
      tugas.filter(
        x => x.tgl === iso
      ),

    d:
      todos.filter(
        x => x.tgl === iso
      )

  };

}


/* =========================================================
   RENDER CALENDAR
   ========================================================= */

function renderCalendar() {

  const title =
    document.getElementById(
      "calTitle"
    );


  if (title) {

    title.textContent =
      BULAN[calDate.getMonth()] +
      " " +
      calDate.getFullYear();

  }


  const grid =
    document.getElementById(
      "calGrid"
    );


  if (!grid) return;

  grid.innerHTML = "";


  const first =
    new Date(
      calDate.getFullYear(),
      calDate.getMonth(),
      1
    );


  let offset =
    first.getDay() - 1;


  if (offset < 0) {

    offset = 6;

  }


  const days =
    new Date(
      calDate.getFullYear(),
      calDate.getMonth() + 1,
      0
    ).getDate();


  const today =
    new Date();


  for (
    let i = 0;
    i < offset;
    i++
  ) {

    const blank =
      document.createElement(
        "div"
      );

    blank.className =
      "cal-cell blank";

    grid.appendChild(blank);

  }


  for (
    let day = 1;
    day <= days;
    day++
  ) {

    const cellDate =
      new Date(
        calDate.getFullYear(),
        calDate.getMonth(),
        day
      );


    const iso =
      isoDate(cellDate);


    const event =
      eventsForDate(iso);


    const cell =
      document.createElement(
        "div"
      );


    cell.className =
      "cal-cell";


    if (
      isoDate(today) ===
      iso
    ) {

      cell.classList.add(
        "today"
      );

    }


    if (
      selectedCalDay ===
      iso
    ) {

      cell.classList.add(
        "selected"
      );

    }


    cell.innerHTML = `

      <span class="cal-daynum">
        ${day}
      </span>

      <div class="cal-dots">

        ${
          event.t.length
            ? '<span class="cal-dot" style="background:var(--amber)"></span>'
            : ""
        }

        ${
          event.d.length
            ? '<span class="cal-dot" style="background:var(--coral)"></span>'
            : ""
        }

      </div>

    `;


    cell.addEventListener(
      "click",
      () => {

        selectedCalDay =
          iso;

        renderCalendar();

        renderCalDetail(
          iso
        );

      }
    );


    grid.appendChild(cell);

  }


  if (selectedCalDay) {

    renderCalDetail(
      selectedCalDay
    );

  }

}


/* =========================================================
   CALENDAR DETAIL
   ========================================================= */

function renderCalDetail(iso) {

  const data =
    eventsForDate(iso);


  const date =
    new Date(
      iso +
      "T00:00:00"
    );


  const title =
    document.getElementById(
      "calDetailTitle"
    );


  if (title) {

    title.textContent =
      dayNameOf(date) +
      ", " +
      date.getDate() +
      " " +
      BULAN[date.getMonth()] +
      " " +
      date.getFullYear();

  }


  const list =
    document.getElementById(
      "calDetailList"
    );


  if (!list) return;

  list.innerHTML = "";


  if (
    data.t.length === 0 &&
    data.d.length === 0
  ) {

    list.innerHTML = `
      <div class="empty-state">
        Tidak ada kegiatan.
      </div>
    `;

    return;

  }


  data.t.forEach(item => {

    const color =
      colorForSubject(
        item.matpel
      );


    const li =
      document.createElement(
        "li"
      );


    li.className =
      "item";


    li.innerHTML = `

      <span
        class="dot-sm"
        style="
          background:${color};
          width:10px;
          height:10px;
          border-radius:50%;
          flex:0 0 auto;
        "
      ></span>

      <div class="item-body">

        <div class="item-title">
          ${escapeHtml(item.judul)}
        </div>

        <div class="item-sub">

          Tugas ·
          ${escapeHtml(item.matpel)}

          ${
            item.jam
              ? " · " +
                escapeHtml(item.jam)
              : ""
          }

        </div>

      </div>

    `;


    list.appendChild(li);

  });


  data.d.forEach(item => {

    const li =
      document.createElement(
        "li"
      );


    li.className =
      "item";


    li.innerHTML = `

      <span
        class="dot-sm"
        style="
          background:var(--coral);
          width:10px;
          height:10px;
          border-radius:50%;
          flex:0 0 auto;
        "
      ></span>

      <div class="item-body">

        <div class="item-title">
          ${escapeHtml(item.judul)}
        </div>

        <div class="item-sub">

          To-do

          ${
            item.jam
              ? " · " +
                escapeHtml(item.jam)
              : ""
          }

        </div>

      </div>

    `;


    list.appendChild(li);

  });

}


/* =========================================================
   INIT
   ========================================================= */

async function init() {

  console.log(
    "🚀 Agenda Harian dimulai..."
  );


  tickClock();


  await loadAll();


  const tomorrow =
    new Date();


  tomorrow.setDate(
    tomorrow.getDate() + 1
  );


  selectedDay =
    dayNameOf(tomorrow);


  if (
    subjects.length > 0
  ) {

    selectedSubject =
      subjects[0];

  }


  setupTabs();


  renderDayRow();

  renderBesok();

  renderJadwalList();

  renderSubjectChips();

  renderTugasList();

  renderTodoList();

  renderCalendar();


  /*
    Tampilkan status Firebase
    di Console saja.
  */

  if (firebaseReady) {

    console.log(
      "☁️ Status: Firebase READY"
    );

  } else {

    console.log(
      "💾 Status: LocalStorage mode"
    );

  }

}


/* ================= START ================= */

setInterval(
  tickClock,
  1000
);


init();