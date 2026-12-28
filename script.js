/* ==========================================================================
   ລະບົບຕິດຕາມການເຂົ້າຮ່ວມຮຽນ ແລະ ຄະແນນ (Student Attendance & Score Tracker)

   สารบัญ
   1. ตั้งค่า (Config)            6. หน้าคะแนน (Grades) + กราฟ
   2. ข้อมูลตัวอย่าง (Data)        7. หน้าสรุปคะแนน (Summary)
   3. สถานะและการบันทึก (State)    8. หน้าสรุปวันขาด (Absence Summary)
   4. ฟังก์ชันช่วย (Helpers)       9. นำเข้า/ส่งออก CSV & จัดการนักศึกษา
   5. หน้าเช็คชื่อ & Dashboard     10. การสลับหน้าและเริ่มต้นระบบ
   ========================================================================== */

/* ---------- 1. ตั้งค่า (Config) ---------- */

const ABSENCE_LIMIT = 4; // ขาดครบ 4 วัน = หมดสิทธิ์สอบ
const ABSENCE_WARNING = 3; // ขาดตั้งแต่ 3 วัน = เริ่มเตือน
const MAX_SCORES = [10, 30, 40]; // คะแนนเต็มที่ครูกรอก: กิจกรรม, กลางภาค, ปลายภาค
const ATTENDANCE_POINTS = 20; // คะแนนมาเรียน เต็ม 20 (คิดอัตโนมัติจากอัตราเข้าเรียน)
const SUBJECTS = [
  "Web Programming 2 - JavaScript",
  "System Analysis and Design",
  "Micro Robot Development",
  "Software Programming 2 - Python 2",
  "Database Programming 2 - SQL Server",
];
const SHORT_SUBJECTS = ["JavaScript", "SAD", "Robot", "Python", "SQL"];
const TERM_DAYS = 40; // จำนวนวันเรียนทั้งภาคเรียน (ใช้คิด % การเข้าเรียน)
const STORAGE_KEY = "sit-v6";
const PREFS_KEY = "sit-prefs";

const DAY_NAMES = ["ອາທິດ", "ຈັນ", "ອັງຄານ", "ພຸດ", "ພະຫັດ", "ສຸກ", "ເສົາ"];
// วันละ 1 วิชา แบ่งเป็น 2 ช่วงเวลา (ขาด 1 ช่วง = 0.5 วัน, ขาด 2 ช่วง = 1 วัน)
const SESSIONS = [
  { key: "s1", short: "ຊົ່ວໂມງ 1", label: "08:30–10:00" },
  { key: "s2", short: "ຊົ່ວໂມງ 2", label: "10:15–11:30" },
];

// ตารางเรียนเริ่มต้นตามวัน (0=อาทิตย์, 1=จันทร์, ..., 6=เสาร์) — วันละ 1 วิชา แยกตามห้อง
const DEFAULT_SCHEDULE = {
  0: { BCSP5B: null, BCSP5C: null },
  1: { BCSP5B: SUBJECTS[0], BCSP5C: null },
  2: { BCSP5B: SUBJECTS[1], BCSP5C: SUBJECTS[0] },
  3: { BCSP5B: SUBJECTS[3], BCSP5C: SUBJECTS[2] },
  4: { BCSP5B: SUBJECTS[2], BCSP5C: SUBJECTS[1] },
  5: { BCSP5B: SUBJECTS[4], BCSP5C: SUBJECTS[3] },
  6: { BCSP5B: null, BCSP5C: null },
};
let SCHEDULE = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));

// สถานะการเข้าเรียน (key ใช้เป็นชื่อคลาส CSS ของปุ่มด้วย)
const STATUSES = [
  { key: "p", short: "ມາ", label: "ມາຮຽນ", color: "--grn" },
  { key: "l", short: "ຊ້າ", label: "ມາຊ້າ", color: "--gold" },
  { key: "a", short: "ຂາດ", label: "ຂາດຮຽນ", color: "--red" },
  { key: "e", short: "ລາ", label: "ລາ", color: "--teal" },
];

// เกณฑ์เกรด: คะแนนรวมตั้งแต่ [min] ขึ้นไป ได้เกรดนั้น
const GRADES = [
  [80, "A"],
  [70, "B"],
  [60, "C"],
  [50, "D"],
  [0, "F"],
];

// แท็บย่อยของหน้า "การเข้าเรียน" และ "คะแนน"
const SUBTAB_GROUPS = [
  [
    ["attendance", "ເຊັກຊື່"],
    ["absence", "ສະຫຼຸບວັນຂາດ"],
  ],
  [
    ["grades", "ກອກຄະແນນ"],
    ["summary", "ສະຫຼຸບຄະແນນ"],
  ],
];

/* ---------- 2. ข้อมูลตัวอย่าง (Data) ---------- */
/* scores[วิชา] = [กิจกรรม, กลางภาค, ปลายภาค]
   absentBefore = จำนวนวันที่ขาดมาก่อนเริ่มใช้ระบบนี้ */

const students = [
  {
    name: "ລິບອຍ ດວງວິໄລ",
    id: "S-2041",
    room: "BCSP5B",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 1,
    scores: [
      [10, 30, 40],
      [8, 25, 33],
      [8, 24, 32],
      [8, 24, 31],
      [9, 27, 36],
    ],
  },
  {
    name: "ຈິນທ່າວ ວ່າງເນັ່ງ",
    id: "S-2042",
    room: "BCSP5B",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 6,
    scores: [
      [7, 20, 26],
      [6, 19, 25],
      [7, 21, 28],
      [6, 20, 27],
      [7, 20, 27],
    ],
  },
  {
    name: "ຊົວໄຊ ວີ່",
    id: "S-2043",
    room: "BCSP5C",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 2,
    scores: [
      [8, 24, 30],
      [9, 22, 32],
      [8, 23, 30],
      [8, 23, 29],
      [8, 24, 30],
    ],
  },
  {
    name: "ດາລະນີ ສຸວັນ",
    id: "S-2044",
    room: "BCSP5B",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 8,
    scores: [
      [5, 15, 20],
      [6, 17, 22],
      [7, 20, 26],
      [5, 16, 21],
      [6, 18, 23],
    ],
  },
  {
    name: "ເອກະພອນ ທອງດີ",
    id: "S-2045",
    room: "BCSP5C",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 0,
    scores: [
      [10, 29, 38],
      [10, 28, 37],
      [9, 27, 35],
      [9, 28, 36],
      [10, 28, 36],
    ],
  },
  {
    name: "ຄຳລາ ອິນທະວົງ",
    id: "S-2046",
    room: "BCSP5C",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 3,
    scores: [
      [8, 22, 31],
      [7, 21, 29],
      [8, 24, 31],
      [7, 22, 30],
      [8, 23, 31],
    ],
  },
  {
    name: "ລັດຕະນາ ບູຜາ",
    id: "S-2047",
    room: "BCSP5B",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 7,
    scores: [
      [6, 18, 24],
      [5, 16, 21],
      [6, 19, 27],
      [6, 17, 23],
      [6, 18, 26],
    ],
  },
  {
    name: "ມະນີວອນ ໄຊຍະວົງ",
    id: "S-2048",
    room: "BCSP5C",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBefore: 1,
    scores: [
      [9, 25, 35],
      [9, 26, 34],
      [9, 25, 33],
      [9, 26, 34],
      [9, 25, 34],
    ],
  },
];

/* ---------- 3. สถานะและการบันทึก (State) ---------- */

let currentDate = todayString();
let currentSession = "s1";
let subjectIndex = 0;
let invalidInputs = 0;
let hasUnsaved = false;
let goal = 85;
let editingGoal = false;
let schedExpanded = false;
let scheduleDraft = null;
let editingStudentId = null;
let prefs = { theme: "dark", hide: false };
let history = {};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && saved.students) {
      students.length = 0;
      students.push(
        ...saved.students.map((s) => ({
          year: "",
          major: "",
          dept: "",
          ...s,
        })),
      );
      history = saved.history || {};
      // แปลงข้อมูลเก่า (ถ้าเคยเก็บเป็น "p" รายวัน) ให้รองรับ 2 ช่วงเวลาอัตโนมัติ
      for (const date of Object.keys(history)) {
        const day = history[date] || {};
        for (const id of Object.keys(day)) {
          if (typeof day[id] === "string") {
            const v = day[id];
            day[id] = { s1: v, s2: v };
          }
        }
      }
      goal = saved.goal || goal;
      if (saved.schedule) SCHEDULE = saved.schedule;
    }
  } catch (error) {
    /* อ่านไม่ได้ ก็ใช้ข้อมูลตัวอย่างต่อไป */
  }
}

function saveData() {
  // ลบข้อมูลว่าง/วันที่ที่ไม่มีข้อมูลทิ้งก่อนบันทึก
  for (const date of Object.keys(history)) {
    const day = history[date];
    for (const id of Object.keys(day)) {
      if (
        day[id] &&
        typeof day[id] === "object" &&
        Object.keys(day[id]).length === 0
      ) {
        delete day[id];
      }
    }
    if (Object.keys(day).length === 0) delete history[date];
  }
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ students, history, goal, schedule: SCHEDULE }),
    );
    return true;
  } catch (error) {
    return false;
  }
}

let autoSaveTimer = null;

function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function markChanged() {
  hasUnsaved = true;
  clearTimeout(autoSaveTimer);
  if (invalidInputs > 0) {
    $("#save").disabled = true;
    $("#fmsg").textContent = "ມີຄະແນນທີ່ບໍ່ຖືກຕ້ອງ ກວດຊ່ອງສີແດງ";
    return;
  }
  $("#save").disabled = false;
  $("#fmsg").textContent = "ກຳລັງບັນທຶກ...";
  // Auto-save อัตโนมัติหลังแก้ไข 350ms ป้องกันลืมกดบันทึก
  autoSaveTimer = setTimeout(() => {
    const ok = saveData();
    hasUnsaved = !ok;
    $("#save").disabled = ok;
    $("#fmsg").textContent = ok
      ? `ບັນທຶກອັດຕະໂນມັດແລ້ວ ✓ (${formatTimeNow()})`
      : "ບັນທຶກອັດຕະໂນມັດບໍ່ສຳເລັດ";
  }, 350);
}

/* ---------- 4. ฟังก์ชันช่วย (Helpers) ---------- */

const $ = (selector) => document.querySelector(selector);
const mask = (value) => (prefs.hide ? "######" : value);
const sum = (numbers) =>
  numbers.reduce((total, n) => total + (Number(n) || 0), 0);

function esc(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("on");
  setTimeout(() => toast.classList.remove("on"), 2200);
}

const gradeOf = (total) => GRADES.find(([min]) => total >= min)[1];
const attendanceRate = (student) =>
  Math.max(0, ((TERM_DAYS - totalAbsent(student)) / TERM_DAYS) * 100);
const attendancePoints = (student) =>
  Math.round((attendanceRate(student) / 100) * ATTENDANCE_POINTS);
const subjectTotal = (student, k) =>
  sum(student.scores[k]) + attendancePoints(student);
const totalScore = (student) => subjectTotal(student, subjectIndex);
const studentAverage = (student) =>
  sum(SUBJECTS.map((_, k) => subjectTotal(student, k))) / SUBJECTS.length;
const fmtDays = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

const statusBySession = (
  student,
  sess = currentSession,
  date = currentDate,
) => {
  const entry = (history[date] || {})[student.id];
  if (!entry) return undefined;
  return typeof entry === "string" ? entry : entry[sess];
};
const statusOf = (student) =>
  statusBySession(student, currentSession, currentDate);

function setSessionStatus(
  studentId,
  status,
  sess = currentSession,
  date = currentDate,
) {
  const day = (history[date] ||= {});
  let entry = day[studentId];
  if (typeof entry === "string") entry = { s1: entry, s2: entry };
  if (!entry) entry = {};
  if (!status) delete entry[sess];
  else entry[sess] = status;
  if (Object.keys(entry).length === 0) delete day[studentId];
  else day[studentId] = entry;
}

// ขาดสะสมรวม = ขาดก่อนใช้ระบบ + (จำนวนช่วงที่ขาด × 0.5 วัน)
function totalAbsent(student) {
  let missed = 0;
  for (const day of Object.values(history)) {
    const entry = day[student.id];
    if (!entry) continue;
    if (typeof entry === "string") {
      if (entry === "a") missed += 1;
    } else {
      for (const s of SESSIONS) {
        if (entry[s.key] === "a") missed += 0.5;
      }
    }
  }
  return (Number(student.absentBefore) || 0) + missed;
}

// สถิติรวมทุกช่วงและแยกตามวิชา (รองรับข้อมูลเก่าที่เป็น string และรวม absentBefore)
function statsOf(student) {
  const count = { p: 0, l: 0, a: 0, e: 0 };
  const bySubject = SUBJECTS.map(() => 0);
  let unscheduledAbsent = 0;

  for (const [date, day] of Object.entries(history)) {
    const raw = day[student.id];
    if (!raw) continue;
    const entry = typeof raw === "string" ? { s1: raw, s2: raw } : raw;
    const weekday = new Date(`${date}T00:00:00`).getDay();
    const k = SUBJECTS.indexOf((SCHEDULE[weekday] || {})[student.room]);
    for (const { key } of SESSIONS) {
      const status = entry[key];
      if (!status) continue;
      if (count[status] !== undefined) count[status]++;
      if (status === "a") {
        if (k >= 0) bySubject[k] += 0.5;
        else unscheduledAbsent += 0.5;
      }
    }
  }

  const totalAbs = totalAbsent(student);
  const worst = Math.max(totalAbs, ...bySubject);
  const rate = attendanceRate(student);
  return { count, bySubject, unscheduledAbsent, totalAbs, worst, rate };
}

function getVisibleStudents() {
  const keyword = $("#fq").value.trim().toLowerCase();
  const room = $("#fc").value;
  const status = $("#fs").value;
  const onAttendancePage = location.hash === "#attendance";

  return students.filter((student) => {
    const matchText =
      !keyword ||
      student.name.toLowerCase().includes(keyword) ||
      student.id.toLowerCase().includes(keyword);
    const matchRoom = !room || student.room === room;
    const matchStatus =
      !onAttendancePage ||
      !status ||
      (status === "none" ? !statusOf(student) : statusOf(student) === status);
    return matchText && matchRoom && matchStatus;
  });
}

function getAllRooms() {
  const fromStudents = students.map((s) => s.room).filter(Boolean);
  const fromSchedule = Object.values(SCHEDULE).flatMap((slot) =>
    Object.keys(slot || {}),
  );
  return [...new Set([...fromStudents, ...fromSchedule])];
}

function fillRoomFilter() {
  const select = $("#fc");
  const previous = select.value;
  const rooms = getAllRooms();
  select.innerHTML =
    '<option value="">ທຸກຫ້ອງ</option>' +
    rooms.map((r) => `<option>${esc(r)}</option>`).join("");
  select.value = rooms.includes(previous) ? previous : "";
  const list = $("#roomList");
  if (list)
    list.innerHTML = rooms.map((r) => `<option value="${esc(r)}">`).join("");
}

function studentMeta(student) {
  return [student.id, student.room, student.year, student.major, student.dept]
    .filter(Boolean)
    .map(esc)
    .join(" · ");
}

/* ---------- 5. หน้าเช็คชื่อ & ตารางเรียน & Dashboard ---------- */

function renderPeriodOptions() {
  const bar = $("#schedBar");
  if (!bar) return;
  const dayOfWeek = new Date(`${currentDate}T00:00:00`).getDay();
  const slot = SCHEDULE[dayOfWeek] || {};
  const selectedRoom = $("#fc").value;
  const rooms = selectedRoom ? [selectedRoom] : getAllRooms();

  if (!rooms.length) {
    bar.innerHTML =
      '<div class="schedbar-row"><span class="snone">ບໍ່ມີຮຽນ</span></div>';
    return;
  }

  const itemHtml = (room, isChip = false) => {
    const subject = slot[room];
    const body = `<b>${esc(room)}:</b> <span>${
      subject ? esc(subject) : '<span class="snone">ບໍ່ມີຮຽນ</span>'
    }</span>`;
    if (selectedRoom) return `<span class="sitem static">${body}</span>`;
    return `<button type="button" class="sitem${isChip ? " chip" : ""}" data-room="${esc(room)}" title="ກອງເບິ່ງຫ້ອງ ${esc(room)}">${body}</button>`;
  };

  if (selectedRoom || rooms.length <= 2) {
    bar.innerHTML = `<div class="schedbar-row">${rooms.map((r) => itemHtml(r)).join("")}</div>`;
    return;
  }

  const activeCount = rooms.filter((r) => Boolean(slot[r])).length;
  bar.innerHTML =
    `<div class="schedbar-head">
      <span>📅 ມື້ນີ້ມີຮຽນ <b>${activeCount} / ${rooms.length}</b> ຫ້ອງ</span>
      <button type="button" class="stoggle" id="stoggle" aria-expanded="${schedExpanded}">${
        schedExpanded ? "ເຊື່ອງ ▴" : "ເບິ່ງທັງໝົດ ▾"
      }</button>
    </div>` +
    (schedExpanded
      ? `<div class="schedbar-list">${rooms.map((r) => itemHtml(r, true)).join("")}</div>`
      : "");
}

$("#schedBar").addEventListener("click", (event) => {
  if (event.target.closest("#stoggle")) {
    schedExpanded = !schedExpanded;
    renderPeriodOptions();
    return;
  }
  const btn = event.target.closest("[data-room]");
  if (!btn) return;
  $("#fc").value = btn.dataset.room;
  renderPeriodOptions();
  renderAll();
});

function getDraftRooms() {
  const fromStudents = students.map((s) => s.room).filter(Boolean);
  const fromDraft = Object.values(scheduleDraft || {}).flatMap((slot) =>
    Object.keys(slot || {}),
  );
  return [...new Set([...fromStudents, ...fromDraft])];
}

function renderRoomSelect(activeRoom) {
  const rooms = getDraftRooms();
  const sel = $("#troom");
  sel.innerHTML = rooms
    .map((r) => `<option value="${esc(r)}">${esc(r)}</option>`)
    .join("");
  if (rooms.length) {
    sel.value = rooms.includes(activeRoom) ? activeRoom : rooms[0];
    renderScheduleRows(sel.value);
  } else {
    $("#tbody").innerHTML =
      '<tr><td colspan="2" class="hint">ຍັງບໍ່ມີຫ້ອງຮຽນ ກົດ ➕ ເພີ່ມຫ້ອງ</td></tr>';
  }
  $("#tdelRoom").disabled = rooms.length === 0;
}

function renderScheduleRows(room) {
  const activeDay = new Date(`${currentDate}T00:00:00`).getDay();
  const dayOrder = [1, 2, 3, 4, 5, 6, 0];
  $("#tbody").innerHTML = dayOrder
    .map((day) => {
      const current = (scheduleDraft[day] || {})[room] || "";
      const opts =
        '<option value="">ບໍ່ມີຮຽນ</option>' +
        SUBJECTS.map(
          (sub) =>
            `<option value="${esc(sub)}"${sub === current ? " selected" : ""}>${esc(sub)}</option>`,
        ).join("");
      return `<tr class="${day === activeDay ? "today" : ""}">
        <td><b>${DAY_NAMES[day]}</b></td>
        <td><select data-day="${day}" aria-label="${DAY_NAMES[day]} ${esc(room)}">${opts}</select></td>
      </tr>`;
    })
    .join("");
}

function openScheduleDialog() {
  scheduleDraft = JSON.parse(JSON.stringify(SCHEDULE));
  renderRoomSelect($("#fc").value);
  $("#tdlg").showModal();
}

$("#troom").onchange = (event) => renderScheduleRows(event.target.value);
$("#taddRoom").onclick = () => {
  if (!scheduleDraft) return;
  const raw = prompt("ໃສ່ຊື່ຫ້ອງຮຽນໃໝ່ (ເຊັ່ນ: BCSP5D)");
  if (raw === null) return;
  const name = raw.trim();
  if (!name) return showToast("ກະລຸນາໃສ່ຊື່ຫ້ອງ");
  const exists = getDraftRooms().some(
    (r) => r.toLowerCase() === name.toLowerCase(),
  );
  if (exists) return showToast(`ມີຫ້ອງ "${name}" ຢູ່ແລ້ວ`);
  for (let day = 0; day <= 6; day++) {
    scheduleDraft[day] ||= {};
    scheduleDraft[day][name] = null;
  }
  renderRoomSelect(name);
  showToast(`ເພີ່ມຫ້ອງ ${name} ແລ້ວ (ກົດບັນທຶກເພື່ອນຳໃຊ້)`);
};
$("#tdelRoom").onclick = () => {
  if (!scheduleDraft) return;
  const room = $("#troom").value;
  if (!room) return;
  const count = students.filter((s) => s.room === room).length;
  if (count > 0) {
    return alert(
      `ບໍ່ສາມາດລຶບຫ້ອງ "${room}" ໄດ້ ເພາະຍັງມີນັກສຶກສາ ${count} ຄົນຢູ່ໃນຫ້ອງນີ້`,
    );
  }
  if (!confirm(`ຕ້ອງການລຶບຫ້ອງ "${room}" ອອກຈາກຕາຕະລາງຮຽນແທ້ບໍ່?`)) return;
  for (const day of Object.keys(scheduleDraft)) {
    delete scheduleDraft[day][room];
  }
  renderRoomSelect("");
  showToast(`ລຶບຫ້ອງ ${room} ແລ້ວ`);
};
$("#tbody").addEventListener("change", (event) => {
  const sel = event.target.closest("select");
  if (!sel || !scheduleDraft) return;
  const day = Number(sel.dataset.day);
  const room = $("#troom").value;
  scheduleDraft[day] ||= {};
  scheduleDraft[day][room] = sel.value || null;
});
$("#schedBtn").onclick = openScheduleDialog;
$("#tcl").onclick = () => {
  scheduleDraft = null;
  $("#tdlg").close();
};
$("#tsave").onclick = () => {
  if (scheduleDraft) SCHEDULE = scheduleDraft;
  scheduleDraft = null;
  fillRoomFilter();
  renderPeriodOptions();
  renderAll();
  markChanged();
  $("#tdlg").close();
  showToast("ບັນທຶກຕາຕະລາງຮຽນແລ້ວ");
};

function attendanceRow(student) {
  const absent = totalAbsent(student);
  const level =
    absent >= ABSENCE_LIMIT ? "out" : absent >= ABSENCE_WARNING ? "warn" : "";
  const tag = level
    ? `<span class="tg">${level === "out" ? "ໝົດສິດສອບ" : "ໃກ້ໝົດສິດສອບ"}</span>`
    : "";
  const percent = Math.min(100, (absent / ABSENCE_LIMIT) * 100);

  const buttons = STATUSES.map(
    (s) => `<button type="button" class="${s.key}" data-id="${esc(student.id)}"
      data-status="${s.key}" aria-pressed="${statusOf(student) === s.key}"
      title="${s.label}">${s.short}</button>`,
  ).join("");

  const sessSummary = SESSIONS.map((s) => {
    const st = statusBySession(student, s.key);
    const meta = STATUSES.find((item) => item.key === st);
    return `<span class="sbadge ${meta ? meta.key : ""}">${s.label}: ${meta ? meta.short : "—"}</span>`;
  }).join("");

  return `
    <div class="row ${level}">
      <div class="nm">
        <b>${esc(student.name)}${tag}</b>
        <small>${studentMeta(student)}</small>
        <div class="pg ${level}" role="progressbar" aria-label="ຂາດສະສົມ"
             aria-valuemin="0" aria-valuemax="${ABSENCE_LIMIT}" aria-valuenow="${absent}">
          <i style="width:${percent}%"></i>
        </div>
        <small>ຂາດສະສົມ ${mask(fmtDays(absent))}/${ABSENCE_LIMIT} ວັນ</small>
        <div class="sessmeta">${sessSummary}</div>
      </div>
      <div class="rowact">
        <div class="seg" role="group" aria-label="ສະຖານະຂອງ ${esc(student.name)}">${buttons}</div>
        <div class="iconbtns">
          <button type="button" class="iconbtn" data-act="edit" data-id="${esc(student.id)}"
            title="ແກ້ໄຂຂໍ້ມູນ" aria-label="ແກ້ໄຂ ${esc(student.name)}">✏️</button>
          <button type="button" class="iconbtn del" data-act="del" data-id="${esc(student.id)}"
            title="ລຶບນັກສຶກສາ" aria-label="ລຶບ ${esc(student.name)}">🗑</button>
        </div>
      </div>
    </div>`;
}

function renderSessionBar(visible) {
  const bar = $("#sessBar");
  if (!bar) return;
  bar.innerHTML = SESSIONS.map((s) => {
    const done = visible.filter((st) =>
      Boolean(statusBySession(st, s.key)),
    ).length;
    return `<button type="button" class="sessbtn" data-sess="${s.key}" aria-pressed="${currentSession === s.key}">
      <span><small>${s.short}</small><b>${s.label}</b></span>
      <span class="sesscnt">${mask(done)}/${mask(visible.length)}</span>
    </button>`;
  }).join("");
}

function renderAttendance() {
  const visible = getVisibleStudents();
  renderSessionBar(visible);

  $("#alist").innerHTML = visible.length
    ? visible.map(attendanceRow).join("")
    : '<div class="hint">ບໍ່ພົບນັກສຶກສາທີ່ຕົງກັບການຄົ້ນຫາ</div>';

  const countOf = (key) => visible.filter((s) => statusOf(s) === key).length;
  const atRisk = visible.filter(
    (s) => totalAbsent(s) >= ABSENCE_WARNING,
  ).length;
  $("#asum").innerHTML =
    STATUSES.map(
      (s) =>
        `<div style="--c:var(${s.color})"><b>${mask(countOf(s.key))}</b><span>${s.label}</span></div>`,
    ).join("") +
    `<div style="--c:var(--red)"><b>${mask(atRisk)}</b><span>ໃກ້ໝົດສິດສອບ</span></div>`;

  const active = SESSIONS.find((s) => s.key === currentSession);
  const marked = visible.filter((s) => statusOf(s)).length;
  $("#aprog").textContent =
    `${active.label} · ເຊັກແລ້ວ ${marked} / ${visible.length} ຄົນ`;
}

$("#sessBar").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-sess]");
  if (!btn || btn.dataset.sess === currentSession) return;
  currentSession = btn.dataset.sess;
  renderAttendance();
});

$("#alist").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const student = students.find((s) => s.id === button.dataset.id);
  if (!student) return;

  if (button.dataset.act === "edit") {
    openStudentDialog(student);
    return;
  }
  if (button.dataset.act === "del") {
    deleteStudent(student);
    return;
  }

  const current = statusOf(student);
  setSessionStatus(
    student.id,
    current === button.dataset.status ? null : button.dataset.status,
  );
  renderAll();
  markChanged();
});

$("#allp").onclick = () => {
  getVisibleStudents().forEach((s) => {
    if (!statusOf(s)) setSessionStatus(s.id, "p");
  });
  renderAll();
  markChanged();
};

function showDate() {
  $("#adate").textContent = new Date(
    `${currentDate}T00:00:00`,
  ).toLocaleDateString("lo-LA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  renderPeriodOptions();
}

$("#dsel").onchange = (event) => {
  if (!event.target.value) {
    event.target.value = currentDate;
    return;
  }
  currentDate = event.target.value;
  showDate();
  renderAll();
};

function statusBadge(student) {
  const rate = attendanceRate(student);
  const average = studentAverage(student);
  if (average >= 85 && rate >= 90) return ["ດີເລີດ", "ok"];
  if (rate < 85 || average < 60) return ["ສ່ຽງຕົກ", "bad"];
  return ["ປົກກະຕິ", "mid"];
}

function renderDashboard() {
  const list = students;
  const count = list.length || 1;
  const rate = sum(list.map(attendanceRate)) / count;
  const atRisk = list.filter((s) => totalAbsent(s) >= ABSENCE_WARNING).length;
  const average = sum(list.map(studentAverage)) / count;
  const pass = rate >= goal;

  const kpis = [
    ["--grn", "ອັດຕາເຂົ້າຮຽນລວມ", mask(rate.toFixed(1) + "%")],
    ["--red", "ນັກສຶກສາສ່ຽງຂາດເກີນ", mask(atRisk + " ຄົນ")],
    ["--blu", "ຄະແນນສະເລ່ຍຫ້ອງ", mask(average.toFixed(1) + " / 100")],
  ];
  $("#kpis").innerHTML = kpis
    .map(
      ([c, label, value]) =>
        `<div class="kpi" style="--c:var(${c})"><span>${label}</span><b>${value}</b></div>`,
    )
    .join("");

  $("#goalCard").innerHTML = `
    <div class="gh"><h2>🎯 ເກນການເຂົ້າຮຽນຂັ້ນຕ່ຳ (ຕ້ອງບໍ່ຕ່ຳກວ່າ ${goal}%)</h2>
      <button class="pill goalbtn" type="button">⚙️ ຕັ້ງຄ່າເປົ້າໝາຍ</button></div>
    ${editingGoal ? `<div class="ge"><input id="goalIn" type="number" min="1" max="100" value="${goal}" aria-label="ເປົ້າໝາຍ %"><button class="pri" id="goalOk" type="button">ຕົກລົງ</button></div>` : ""}
    <div class="gl"><span>ຄ່າສະເລ່ຍຫ້ອງ: <b>${mask(rate.toFixed(1) + "%")}</b></span><span>ເກນຂັ້ນຕ່ຳ: ${goal.toFixed(1)}%</span></div>
    <div class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate.toFixed(0)}">
      <i style="width:${rate}%;background:var(${pass ? "--grn" : "--red"})"></i><u style="left:${goal}%"></u></div>
    <p class="${pass ? "okt" : "badt"}">${pass ? "🟢 ພາບລວມຫ້ອງຮຽນຜ່ານເກນມາດຕະຖານ" : "🔴 ພາບລວມຫ້ອງຮຽນຕ່ຳກວ່າເກນ"} (${mask(rate.toFixed(1) + "%")})</p>`;

  const subjectAvg = SUBJECTS.map(
    (_, k) => sum(list.map((s) => subjectTotal(s, k))) / count,
  );
  const best = subjectAvg.indexOf(Math.max(...subjectAvg));
  const weakest = subjectAvg.indexOf(Math.min(...subjectAvg));
  $("#insights").innerHTML = `<h2>🤖 Smart Insights (ວິເຄາະອັດຕະໂນມັດ)</h2>
    <div class="ins"><small>🏆 ວິຊາທີ່ຄະແນນສະເລ່ຍສູງສຸດ:</small><b>${SUBJECTS[best]} (${mask(subjectAvg[best].toFixed(1))} ຄະແນນ)</b></div>
    <div class="ins"><small>📉 ວິຊາທີ່ຄວນເສີມ:</small><b>${SUBJECTS[weakest]} (${mask(subjectAvg[weakest].toFixed(1))} ຄະແນນ)</b></div>
    <div class="ins"><small>⚠️ ແຈ້ງເຕືອນຂາດຮຽນ:</small><b>${atRisk ? `ມີນັກສຶກສາ ${mask(atRisk)} ຄົນຂາດຮຽນໃກ້ເກນໝົດສິດສອບ` : "ບໍ່ມີນັກສຶກສາສ່ຽງ"}</b></div>`;

  const barColors = ["--blu", "--pur", "--org", "--grn", "--cyn"];
  const bars = subjectAvg
    .map(
      (v, k) =>
        `<div class="bc"><i style="height:${v * 1.2}px;background:var(${barColors[k]})" title="${mask(v.toFixed(1))}"></i>${SHORT_SUBJECTS[k]}</div>`,
    )
    .join("");
  $("#viz").innerHTML = `
    <div class="vbox"><h3>ຄະແນນສະເລ່ຍແຕ່ລະວິຊາ</h3><div class="bars">${bars}</div></div>
    <div class="vbox"><h3>ສັດສ່ວນ ການເຂົ້າຮຽນ</h3>
      <div class="donut" style="--p:${rate.toFixed(1)}"><b>${mask(Math.round(rate) + "%")}</b></div>
      <div class="leg"><span><i style="background:var(--grn)"></i>ມາຮຽນ</span><span><i style="background:var(--red)"></i>ຂາດ/ລາ</span></div></div>`;

  $("#recent").innerHTML = [...list]
    .sort((a, b) => attendanceRate(a) - attendanceRate(b))
    .slice(0, 6)
    .map((s) => {
      const [text, kind] = statusBadge(s);
      return `<tr><td>${esc(s.name)}</td><td>${mask(attendanceRate(s).toFixed(0) + "%")}</td>
        <td>${mask(studentAverage(s).toFixed(0))}</td><td><span class="bd ${kind}">${text}</span></td></tr>`;
    })
    .join("");
}

$("#goalCard").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.classList.contains("goalbtn")) {
    editingGoal = !editingGoal;
    renderDashboard();
  } else if (button.id === "goalOk") {
    const value = Number($("#goalIn").value);
    if (value >= 1 && value <= 100) {
      goal = value;
      editingGoal = false;
      renderDashboard();
      markChanged();
    } else showToast("ໃສ່ຕົວເລກ 1-100");
  }
});

function applyPrefs() {
  document.documentElement.dataset.theme = prefs.theme;
  $("#theme").textContent =
    prefs.theme === "dark" ? "☀️ ໂໝດກາງເວັນ" : "🌙 ໂໝດກາງຄືນ";
  $("#hide").textContent = prefs.hide ? "👁 ສະແດງຕົວເລກ" : "👁 ເຊື່ອງຕົວເລກ";
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (error) {}
}

function loadPrefs() {
  try {
    Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
  } catch (error) {}
  applyPrefs();
}

$("#theme").onclick = () => {
  prefs.theme = prefs.theme === "dark" ? "light" : "dark";
  applyPrefs();
};

$("#hide").onclick = () => {
  prefs.hide = !prefs.hide;
  applyPrefs();
  renderAll();
};

/* ---------- 6. หน้าคะแนน (Grades) + กราฟ ---------- */

function scoreRow(student) {
  const inputs = student.scores[subjectIndex].map(
    (
      value,
      k,
    ) => `<td><input type="${prefs.hide ? "text" : "number"}" inputmode="decimal" min="0" max="${MAX_SCORES[k]}"
        value="${prefs.hide ? "######" : value}" data-id="${esc(student.id)}" data-k="${k}"
        aria-label="${esc(student.name)} ຊ່ອງ ${k + 1}"></td>`,
  );

  return `<tr>
    <td><b>${esc(student.name)}</b><br>
        <small style="color:var(--mute)">${esc(student.id)} · ${esc(student.room)}</small></td>
    ${inputs[0]}
    <td class="attp">${mask(attendancePoints(student))} / ${ATTENDANCE_POINTS}<br>
      <small style="color:var(--mute)">ເຂົ້າຮຽນ ${mask(attendanceRate(student).toFixed(0) + "%")}</small></td>
    ${inputs.slice(1).join("")}<td class="tot"></td><td class="gc"></td></tr>`;
}

function updateRowResult(row, student) {
  const total = totalScore(student);
  const grade = gradeOf(total);
  row.querySelector(".tot").textContent = mask(total);
  row.querySelector(".gc").innerHTML =
    `<span class="g g${grade}">${grade}</span>`;
}

function syncSaveState() {
  if (invalidInputs > 0) {
    $("#save").disabled = true;
    $("#fmsg").textContent = "ມີຄະແນນທີ່ບໍ່ຖືກຕ້ອງ ກວດຊ່ອງສີແດງ";
  } else {
    $("#save").disabled = !hasUnsaved;
    if (!hasUnsaved) $("#fmsg").textContent = "ຍັງບໍ່ມີການປ່ຽນແປງ";
  }
}

function renderGrades() {
  const visible = getVisibleStudents();
  invalidInputs = 0;

  $("#gbody").innerHTML = visible.length
    ? visible.map(scoreRow).join("")
    : '<tr><td colspan="7" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>';

  if (visible.length) {
    [...$("#gbody").rows].forEach((row, i) => updateRowResult(row, visible[i]));
  }
  renderGradeSummary(visible);
  syncSaveState();
}

function renderGradeSummary(visible = getVisibleStudents()) {
  const totals = visible.map(totalScore);
  const failed = totals.filter((t) => t < 50).length;
  const average = totals.length ? (sum(totals) / totals.length).toFixed(1) : 0;

  const cards = [
    ["--teal", average, "ຄະແນນສະເລ່ຍ"],
    ["--grn", totals.length ? Math.max(...totals) : 0, "ສູງສຸດ"],
    ["--gold", totals.length ? Math.min(...totals) : 0, "ຕ່ຳສຸດ"],
    ["--red", failed, "ນັກສຶກສາທີ່ຕົກ (F)"],
  ];
  $("#gsum").innerHTML = cards
    .map(
      ([color, value, label]) =>
        `<div style="--c:var(${color})"><b>${mask(value)}</b><span>${label}</span></div>`,
    )
    .join("");

  renderCharts(visible);
}

function renderCharts(visible) {
  const averageOf = (subject) =>
    visible.length
      ? sum(visible.map((s) => subjectTotal(s, subject))) / visible.length
      : 0;
  const subjectBars = SUBJECTS.map(
    (name, k) => `<div class="hb"><span>${SHORT_SUBJECTS[k]}</span>
      <span><i style="width:${averageOf(k)}%"></i></span><b>${mask(averageOf(k).toFixed(1))}</b></div>`,
  ).join("");

  const counts = GRADES.map(([, grade]) => [
    grade,
    visible.filter((s) => gradeOf(totalScore(s)) === grade).length,
  ]).reverse();
  const tallest = Math.max(1, ...counts.map(([, count]) => count));
  const gradeColor = (g) =>
    g === "A" || g === "B" ? "--grn" : g === "C" ? "--gold" : "--red";
  const gradeBars = counts
    .map(
      ([grade, count]) => `<div>${mask(count)}
        <i style="height:${(count / tallest) * 105}px;background:var(${gradeColor(grade)})"></i>${grade}</div>`,
    )
    .join("");

  $("#gchart").innerHTML = `
    <div class="card"><h2>ຄະແນນສະເລ່ຍແຕ່ລະວິຊາ</h2>${subjectBars}</div>
    <div class="card"><h2>ການແຈກຢາຍເກຣດ · ${SUBJECTS[subjectIndex]}</h2>
      <div class="vb">${gradeBars}</div></div>`;
}

// โหมดซ่อนตัวเลข: คลิกแก้จะแสดงค่าจริง และล้างสถานะ .bad ไม่ให้ invalidInputs ค้าง
$("#gbody").addEventListener("focusin", (event) => {
  const input = event.target;
  if (!prefs.hide || input.tagName !== "INPUT") return;
  const student = students.find((s) => s.id === input.dataset.id);
  if (!student) return;
  if (input.classList.contains("bad")) {
    input.classList.remove("bad");
    invalidInputs = Math.max(0, invalidInputs - 1);
    syncSaveState();
  }
  input.type = "number";
  input.value = student.scores[subjectIndex][Number(input.dataset.k)];
});

$("#gbody").addEventListener("focusout", (event) => {
  const input = event.target;
  if (!prefs.hide || input.tagName !== "INPUT") return;
  if (input.classList.contains("bad")) {
    input.classList.remove("bad");
    invalidInputs = Math.max(0, invalidInputs - 1);
    syncSaveState();
  }
  input.type = "text";
  input.value = "######";
});

$("#gbody").addEventListener("input", (event) => {
  const input = event.target;
  const student = students.find((s) => s.id === input.dataset.id);
  if (!student) return;
  const k = Number(input.dataset.k);
  const value = input.value === "" ? 0 : Number(input.value);
  const isValid =
    Number.isFinite(value) && value >= 0 && value <= MAX_SCORES[k];
  const wasInvalid = input.classList.contains("bad");

  if (!isValid && !wasInvalid) {
    invalidInputs++;
    input.classList.add("bad");
  } else if (isValid && wasInvalid) {
    invalidInputs = Math.max(0, invalidInputs - 1);
    input.classList.remove("bad");
  }

  if (isValid) {
    student.scores[subjectIndex][k] = value;
    updateRowResult(input.closest("tr"), student);
    renderGradeSummary();
  }
  markChanged();
});

$("#gsub").onchange = (event) => {
  if (invalidInputs > 0) {
    event.target.value = subjectIndex;
    return showToast("ແກ້ຄະແນນທີ່ບໍ່ຖືກຕ້ອງກ່ອນ");
  }
  subjectIndex = Number(event.target.value);
  renderGrades();
};

$("#save").onclick = () => {
  clearTimeout(autoSaveTimer);
  const ok = saveData();
  hasUnsaved = !ok;
  $("#save").disabled = ok;
  $("#fmsg").textContent = ok
    ? `ບັນທຶກແລ້ວ ✓ (${formatTimeNow()})`
    : "ບັນທຶກບໍ່ສຳເລັດ ເບຣົາເຊີບໍ່ອະນຸຍາດໃຫ້ເກັບຂໍ້ມູນ";
  showToast(ok ? "ບັນທຶກຂໍ້ມູນແລ້ວ" : "ບັນທຶກບໍ່ໄດ້");
};

addEventListener("beforeunload", (event) => {
  if (hasUnsaved || invalidInputs > 0) {
    event.preventDefault();
    event.returnValue = "";
  }
});

/* ---------- 7. หน้าสรุปคะแนน (Summary) ---------- */

function renderSummary() {
  const ranked = [...students].sort(
    (a, b) => studentAverage(b) - studentAverage(a),
  );
  const rankOf = (student) => ranked.indexOf(student) + 1;
  const visible = getVisibleStudents().sort((a, b) => rankOf(a) - rankOf(b));

  const averages = visible.map(studentAverage);
  const overallAvg = averages.length ? sum(averages) / averages.length : 0;
  const failedAny = visible.filter((s) =>
    SUBJECTS.some((_, k) => gradeOf(subjectTotal(s, k)) === "F"),
  ).length;
  const noExam = visible.filter((s) => totalAbsent(s) >= ABSENCE_LIMIT).length;
  const needAction = visible.filter(
    (s) =>
      SUBJECTS.some((_, k) => gradeOf(subjectTotal(s, k)) === "F") ||
      totalAbsent(s) >= ABSENCE_LIMIT,
  ).length;
  const passedAll = visible.length - failedAny;
  const passRate = visible.length ? (passedAll / visible.length) * 100 : 0;

  const cards = [
    ["--teal", `${visible.length} ຄົນ`, "ນັກສຶກສາທັງໝົດ"],
    [
      "--blu",
      averages.length ? overallAvg.toFixed(1) : "0",
      averages.length
        ? `ຄະແນນສະເລ່ຍ · ເກຣດ ${gradeOf(overallAvg)}`
        : "ຄະແນນສະເລ່ຍລວມ",
    ],
    [
      passRate === 100 && visible.length ? "--grn" : "--gold",
      passRate.toFixed(0) + "%",
      `ຜ່ານທຸກວິຊາ (${mask(passedAll)}/${mask(visible.length)} ຄົນ)`,
    ],
    [
      needAction ? "--red" : "--grn",
      `${needAction} ຄົນ`,
      needAction
        ? `ຕິດ F ${mask(failedAny)} · ໝົດສິດສອບ ${mask(noExam)}`
        : "ຕິດ F / ໝົດສິດສອບ",
    ],
  ];
  $("#ssum").innerHTML = cards
    .map(
      ([color, value, label]) =>
        `<div style="--c:var(${color})"><b>${mask(value)}</b><span>${label}</span></div>`,
    )
    .join("");

  $("#shead").innerHTML =
    "<tr><th>ອັນດັບ</th><th>ນັກສຶກສາ</th>" +
    SHORT_SUBJECTS.map((name) => `<th>${name}</th>`).join("") +
    "<th>ສະເລ່ຍ</th><th>ເກຣດ</th><th>ອັດຕາເຂົ້າຮຽນ</th></tr>";

  const medals = ["🥇", "🥈", "🥉"];
  $("#sbody").innerHTML = visible.length
    ? visible
        .map((student) => {
          const rank = rankOf(student);
          const average = studentAverage(student);
          const grade = gradeOf(average);
          const subjectCells = SUBJECTS.map((_, k) => {
            const total = subjectTotal(student, k);
            const g = gradeOf(total);
            return `<td>${mask(total)}<span class="g g${g}">${g}</span></td>`;
          }).join("");
          return `<tr><td>${medals[rank - 1] || rank}</td>
            <td><b>${esc(student.name)}</b><br>
              <small style="color:var(--mute)">${esc(student.id)} · ${esc(student.room)}</small></td>
            ${subjectCells}
            <td class="tot">${mask(average.toFixed(1))}</td>
            <td><span class="g g${grade}">${grade}</span></td>
            <td>${mask(attendanceRate(student).toFixed(0) + "%")}</td></tr>`;
        })
        .join("")
    : `<tr><td colspan="${SUBJECTS.length + 5}" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>`;
}

/* ---------- 8. หน้าสรุปวันขาด (Absence Summary) ---------- */

function initAbsenceHeader() {
  const head = $("#absenceHead");
  if (!head) return;
  head.innerHTML =
    "<tr>" +
    [
      "ນັກສຶກສາ",
      "ມາຮຽນ",
      "ມາຊ້າ",
      "ຂາດຮຽນ",
      "ລາ",
      "ຂາດລວມ (ວັນ)",
      "% ມາຮຽນ",
      ...SHORT_SUBJECTS.map((s) => "ຂາດ " + s),
      "ສິດເສັງ",
    ]
      .map((h) => `<th>${h}</th>`)
      .join("") +
    "</tr>";
}

function renderAbsenceSummary() {
  const rows = getVisibleStudents()
    .map((s) => ({ s, ...statsOf(s) }))
    .sort(
      (a, b) => b.totalAbs - a.totalAbs || a.s.name.localeCompare(b.s.name),
    );

  const totalOf = (key) => rows.reduce((n, r) => n + r.count[key], 0);
  const out = rows.filter((r) => r.worst >= ABSENCE_LIMIT).length;
  const warn = rows.filter(
    (r) => r.worst >= ABSENCE_WARNING && r.worst < ABSENCE_LIMIT,
  ).length;

  $("#absenceKpis").innerHTML = [
    ...STATUSES.map((s) => [s.color, totalOf(s.key), s.label + " (ຊ່ວງ)"]),
    ["--gold", warn, "ໃກ້ໝົດສິດເສັງ"],
    ["--red", out, "ໝົດສິດເສັງ"],
  ]
    .map(
      ([c, v, label]) =>
        `<div style="--c:var(${c})"><b>${mask(v)}</b><span>${label}</span></div>`,
    )
    .join("");

  $("#absenceBody").innerHTML = rows.length
    ? rows
        .map(
          ({
            s,
            count,
            bySubject,
            unscheduledAbsent,
            totalAbs,
            rate,
            worst,
          }) => {
            const [text, kind] =
              worst >= ABSENCE_LIMIT
                ? ["ໝົດສິດເສັງ", "bad"]
                : worst >= ABSENCE_WARNING
                  ? ["ໃກ້ໝົດສິດ", "mid"]
                  : ["ມີສິດເສັງ", "ok"];
            const notes = [];
            if (s.absentBefore)
              notes.push(`ຂາດກ່ອນໜ້າ ${mask(fmtDays(s.absentBefore))} ວັນ`);
            if (unscheduledAbsent)
              notes.push(`ນອກຕາຕະລາງ ${mask(fmtDays(unscheduledAbsent))} ວັນ`);
            const noteHtml = notes.length
              ? `<br><small>${notes.join(" · ")}</small>`
              : "";
            return `<tr>
            <td><b>${esc(s.name)}</b><br><small>${esc(s.id)} · ${esc(s.room)}</small>${noteHtml}</td>
            ${["p", "l", "a", "e"].map((k) => `<td>${mask(count[k])}</td>`).join("")}
            <td><b>${mask(fmtDays(totalAbs))}</b>/${ABSENCE_LIMIT}</td>
            <td>${mask(rate.toFixed(0) + "%")}</td>
            ${bySubject.map((n) => `<td>${mask(fmtDays(n))}/${ABSENCE_LIMIT}</td>`).join("")}
            <td><span class="bd ${kind}">${text}</span></td>
          </tr>`;
          },
        )
        .join("")
    : `<tr><td colspan="${SHORT_SUBJECTS.length + 8}" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>`;
}

/* ---------- 9. นำเข้า/ส่งออก CSV & เพิ่ม/แก้ไข/ลบนักศึกษา ---------- */

const csvCell = (value) =>
  /[",\n]/.test(value) ? `"${String(value).replace(/"/g, '""')}"` : value;

function parseCsv(text) {
  return text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const cells = [];
      let cell = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cell += '"';
            i++;
          } else inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          cells.push(cell);
          cell = "";
        } else cell += char;
      }
      cells.push(cell);
      return cells.map((c) => c.trim());
    });
}

function buildExportCsv() {
  const header = [
    "ຊື່",
    "ລະຫັດ",
    "ຫ້ອງ",
    "ຂາດຮຽນ(ວັນ)",
    "ປີ",
    "ສາຂາ",
    "ພາກວິຊາ",
    "ອັດຕາເຂົ້າຮຽນ(%)",
    ...SHORT_SUBJECTS,
    "ສະເລ່ຍ",
    "ເກຣດ",
  ];
  const rows = students.map((s) => [
    s.name,
    s.id,
    s.room,
    fmtDays(totalAbsent(s)),
    s.year || "",
    s.major || "",
    s.dept || "",
    attendanceRate(s).toFixed(0),
    ...SUBJECTS.map((_, k) => subjectTotal(s, k)),
    studentAverage(s).toFixed(1),
    gradeOf(studentAverage(s)),
  ]);
  return [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

function downloadExcelCsv() {
  const csv = "\uFEFF" + buildExportCsv();
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `student-report-${currentDate}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("ດາວໂຫຼດໄຟລ໌ Excel (CSV) ແລ້ວ");
}

function openCsvImportDialog() {
  $("#ta").value = "";
  $("#dlg").showModal();
}

function importCsv() {
  const rows = parseCsv($("#ta").value);
  if (rows.length && /^(id|ລະຫັດ)$/i.test(rows[0][1] || "")) rows.shift();

  let added = 0;
  let skipped = 0;
  for (const [name, id, room, absent, year, major, dept] of rows) {
    const duplicate = students.some(
      (s) => s.id.toLowerCase() === (id || "").toLowerCase(),
    );
    if (!name || !id || duplicate) {
      skipped++;
      continue;
    }
    students.push({
      name,
      id,
      room: room || "-",
      year: year || "",
      major: major || "",
      dept: dept || "",
      absentBefore: Math.max(0, Number(absent) || 0),
      scores: SUBJECTS.map(() => [0, 0, 0]),
    });
    added++;
  }

  fillRoomFilter();
  renderPeriodOptions();
  renderAll();
  if (added) markChanged();
  $("#dlg").close();
  showToast(`ນຳເຂົ້າ ${added} ຄົນ` + (skipped ? ` · ຂ້າມ ${skipped} ແຖວ` : ""));
}

function openStudentDialog(student = null, defaultRoom = "") {
  editingStudentId = student ? student.id : null;
  $("#stitle").textContent = student
    ? "✏️ ແກ້ໄຂຂໍ້ມູນນັກສຶກສາ"
    : "➕ ເພີ່ມນັກສຶກສາໃໝ່";
  $("#sName").value = student ? student.name : "";
  $("#sId").value = student ? student.id : "";
  $("#sRoom").value = student
    ? student.room
    : defaultRoom || $("#fc").value || "";
  $("#sYear").value = student ? student.year || "" : "";
  $("#sMajor").value = student ? student.major || "" : "";
  $("#sDept").value = student ? student.dept || "" : "";
  $("#sAbs").value = student ? student.absentBefore : 0;
  $("#sdel").hidden = !student;
  $("#serr").textContent = "";
  $("#sdlg").showModal();
  $("#sName").focus();
}

function deleteStudent(student) {
  const ok = confirm(
    `ຕ້ອງການລຶບ "${student.name}" (${student.id}) ແທ້ບໍ່?\nຂໍ້ມູນການເຂົ້າຮຽນ ແລະ ຄະແນນຈະຖືກລຶບທັງໝົດ`,
  );
  if (!ok) return;
  const index = students.findIndex((s) => s.id === student.id);
  if (index >= 0) students.splice(index, 1);
  for (const date of Object.keys(history)) {
    delete history[date][student.id];
    if (Object.keys(history[date]).length === 0) delete history[date];
  }
  fillRoomFilter();
  if (scheduleDraft) renderRoomSelect($("#troom").value);
  renderPeriodOptions();
  renderAll();
  markChanged();
  showToast(`ລຶບ ${student.name} ແລ້ວ`);
}

$("#addStu").onclick = () => openStudentDialog(null, $("#troom").value);
$("#scl").onclick = () => $("#sdlg").close();
$("#sdel").onclick = () => {
  const student = students.find((s) => s.id === editingStudentId);
  if (!student) return;
  $("#sdlg").close();
  deleteStudent(student);
};

$("#sform").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#sName").value.trim();
  const id = $("#sId").value.trim();
  const room = $("#sRoom").value.trim();
  const year = $("#sYear").value;
  const major = $("#sMajor").value.trim();
  const dept = $("#sDept").value.trim();
  const absentBefore = Math.max(0, Number($("#sAbs").value) || 0);

  if (!name || !id || !room) {
    $("#serr").textContent = "ກະລຸນາໃສ່ ຊື່, ລະຫັດນັກສຶກສາ ແລະ ຫ້ອງຮຽນ";
    return;
  }
  const duplicate = students.some(
    (s) => s.id.toLowerCase() === id.toLowerCase() && s.id !== editingStudentId,
  );
  if (duplicate) {
    $("#serr").textContent = `ລະຫັດ "${id}" ມີຢູ່ໃນລະບົບແລ້ວ`;
    return;
  }

  if (editingStudentId) {
    const student = students.find((s) => s.id === editingStudentId);
    if (editingStudentId !== id) {
      for (const date of Object.keys(history)) {
        if (history[date][editingStudentId] !== undefined) {
          history[date][id] = history[date][editingStudentId];
          delete history[date][editingStudentId];
        }
      }
    }
    Object.assign(student, { name, id, room, year, major, dept, absentBefore });
    showToast(`ແກ້ໄຂຂໍ້ມູນ ${name} ແລ້ວ`);
  } else {
    students.push({
      name,
      id,
      room,
      year,
      major,
      dept,
      absentBefore,
      scores: SUBJECTS.map(() => [0, 0, 0]),
    });
    showToast(`ເພີ່ມ ${name} ແລ້ວ`);
  }

  fillRoomFilter();
  // ถ้าเปิดหน้าต่างตารางเรียนอยู่ ให้อัปเดต dropdown ห้องทันที
  if (scheduleDraft) {
    for (let day = 0; day <= 6; day++) {
      scheduleDraft[day] ||= {};
      if (!(room in scheduleDraft[day])) scheduleDraft[day][room] = null;
    }
    renderRoomSelect(room);
  }
  renderPeriodOptions();
  renderAll();
  markChanged();
  $("#sdlg").close();
});

$("#csvImport").onclick = openCsvImportDialog;
$("#csvExport").onclick = downloadExcelCsv;
$("#cl").onclick = () => $("#dlg").close();
$("#imp").onclick = importCsv;

$("#fl").onchange = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => ($("#ta").value = reader.result);
  reader.readAsText(file);
};

/* ---------- 10. การสลับหน้าและเริ่มต้นระบบ ---------- */

function renderAll() {
  renderDashboard();
  renderAttendance();
  renderGrades();
  renderSummary();
  renderAbsenceSummary();
}

function syncSubtabs(page) {
  const tabs = $("#subtabs");
  const group = SUBTAB_GROUPS.find((g) => g.some(([id]) => id === page));
  tabs.hidden = !group;
  if (!group) return null;
  tabs.innerHTML = group
    .map(
      ([id, text]) =>
        `<a href="#${id}"${id === page ? ' aria-current="page"' : ""}>${text}</a>`,
    )
    .join("");
  return group[0][0];
}

function route() {
  const hash = location.hash.slice(1);
  const page = ["attendance", "grades", "summary", "absence"].includes(hash)
    ? hash
    : "dashboard";
  document
    .querySelectorAll(".view")
    .forEach((view) => view.classList.toggle("on", view.id === page));

  const mainNavPage = syncSubtabs(page) || page;
  document.querySelectorAll("nav a").forEach((link) => {
    if (link.hash === "#" + mainNavPage)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  $("#fb").hidden = page === "dashboard";
  $("#fs").hidden = page !== "attendance";
  renderAll();
}

["fq", "fc", "fs"].forEach((id) =>
  $("#" + id).addEventListener("input", renderAll),
);
$("#fc").addEventListener("change", renderPeriodOptions);
addEventListener("hashchange", route);

loadPrefs();
loadData();
initAbsenceHeader();
fillRoomFilter();
showDate();
$("#dsel").value = currentDate;
route();
