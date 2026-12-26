/* ==========================================================================
   ລະບົບຕິດຕາມການເຂົ້າຮ່ວມຮຽນ ແລະ ຄະແນນ  (Student Attendance & Score Tracker)

   สารบัญ
   1. ตั้งค่า (Config)            5. หน้าเช็คชื่อ (Attendance)
   2. ข้อมูลตัวอย่าง (Data)        6. หน้าคะแนน (Grades) + กราฟ
   3. สถานะและการบันทึก (State)    7. นำเข้า/ส่งออก CSV
   4. ฟังก์ชันช่วย (Helpers)       8. การสลับหน้า และเริ่มต้นระบบ
   ========================================================================== */

/* ---------- 1. ตั้งค่า (Config) ---------- */

const ABSENCE_LIMIT = 8; // ขาดครบกี่วัน = หมดสิทธิ์สอบ
const ABSENCE_WARNING = 6; // ขาดตั้งแต่กี่วัน = เริ่มเตือนสีแดง
const MAX_SCORES = [10, 30, 40]; // คะแนนเต็มที่ครูกรอก: กิจกรรม, กลางภาค, ปลายภาค
const ATTENDANCE_POINTS = 20; // คะแนนมาเรียน เต็ม 20 แทนช่อง "แบบทดสอบ" (คิดอัตโนมัติจากอัตราเข้าเรียน)
const SUBJECTS = [
  "Web Programming 2 - JavaScript",
  "System Analysis and Design",
  "Micro Robot Development",
  "Software Programming 2 - Python 2",
  "Database Programming 2 - SQL Server",
];
const SHORT_SUBJECTS = ["JavaScript", "SAD", "Robot", "Python", "SQL"]; // ชื่อสั้นสำหรับกราฟและหัวตาราง
const TERM_DAYS = 40; // จำนวนวันเรียนทั้งภาคเรียน (ใช้คิด % การเข้าเรียน)
const STORAGE_KEY = "sit-v6";
const PREFS_KEY = "sit-prefs";

// ตารางเรียนตามวัน (0=อาทิตย์, 1=จันทร์, ..., 6=เสาร์) — วันละ 1 วิชา แยกตามห้อง
const SCHEDULE = {
  0: { BCSP5B: null, BCSP5C: null },
  1: { BCSP5B: SUBJECTS[0], BCSP5C: null },
  2: { BCSP5B: SUBJECTS[1], BCSP5C: SUBJECTS[0] },
  3: { BCSP5B: SUBJECTS[3], BCSP5C: SUBJECTS[2] },
  4: { BCSP5B: SUBJECTS[2], BCSP5C: SUBJECTS[1] },
  5: { BCSP5B: SUBJECTS[4], BCSP5C: SUBJECTS[3] },
  6: { BCSP5B: null, BCSP5C: null },
};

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

/* ---------- 2. ข้อมูลตัวอย่าง (Data) ---------- */
/* scores[วิชา] = [กิจกรรม, กลางภาค, ปลายภาค]  (คะแนนมาเรียนไม่เก็บ เพราะคิดจากข้อมูลเช็คชื่อ)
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

let currentDate = todayString(); // วันที่ที่กำลังเช็คชื่อ (รูปแบบ 2026-12-21)
let subjectIndex = 0; // วิชาที่เลือกในหน้าคะแนน
let invalidInputs = 0; // จำนวนช่องคะแนนที่กรอกผิด
let hasUnsaved = false; // มีการแก้ไขที่ยังไม่กดบันทึกหรือไม่
let goal = 85; // เป้าหมายอัตราเข้าเรียนขั้นต่ำ (%)
let editingGoal = false;
let prefs = { theme: "dark", hide: false }; // โหมดสี และการเบลอตัวเลข

let editingStudentId = null; // null = โหมดเพิ่มใหม่, string = รหัสเดิมที่กำลังแก้ไข
// ประวัติเช็คชื่อทุกวัน: { "2026-12-21": { "S-2041": "p", "S-2042": "a" } }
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
      goal = saved.goal || goal;
    }
  } catch (error) {
    /* อ่านไม่ได้ ก็ใช้ข้อมูลตัวอย่างต่อไป */
  }
}

function saveData() {
  // ลบวันที่ที่ไม่มีข้อมูลทิ้งก่อนบันทึก
  for (const date of Object.keys(history)) {
    if (Object.keys(history[date]).length === 0) delete history[date];
  }
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ students, history, goal }),
    );
    return true;
  } catch (error) {
    return false;
  }
}

function markChanged() {
  hasUnsaved = true;
  $("#save").disabled = invalidInputs > 0;
  $("#fmsg").textContent =
    invalidInputs > 0
      ? "ມີຄະແນນທີ່ບໍ່ຖືກຕ້ອງ ກວດຊ່ອງສີແດງ"
      : "ມີການປ່ຽນແປງທີ່ຍັງບໍ່ໄດ້ບັນທຶກ";
}

/* ---------- 4. ฟังก์ชันช่วย (Helpers) ---------- */

const $ = (selector) => document.querySelector(selector);
// โหมด "ເຊື່ອງຕົວເລກ": แทนตัวเลขด้วย ###### (ใช้ครอบทุกจุดที่แสดงตัวเลขข้อมูล)
const mask = (value) => (prefs.hide ? "######" : value);
const sum = (numbers) =>
  numbers.reduce((total, n) => total + (Number(n) || 0), 0);

// ป้องกันข้อความ (เช่นชื่อจาก CSV) ที่มีอักขระ HTML พิเศษ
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
// คะแนนมาเรียน (เต็ม ATTENDANCE_POINTS) คิดอัตโนมัติจากอัตราเข้าเรียน
const attendancePoints = (student) =>
  Math.round((attendanceRate(student) / 100) * ATTENDANCE_POINTS);
// คะแนนรวมของวิชา k = คะแนนกิจกรรมที่ครูกรอก + คะแนนมาเรียน
const subjectTotal = (student, k) =>
  sum(student.scores[k]) + attendancePoints(student);
const totalScore = (student) => subjectTotal(student, subjectIndex);
const statusOf = (student) => (history[currentDate] || {})[student.id];

// ขาดสะสม = ขาดก่อนใช้ระบบ + จำนวนวันที่ถูกบันทึกว่า "ขาด"
const totalAbsent = (student) =>
  student.absentBefore +
  Object.values(history).filter((day) => day[student.id] === "a").length;

// รายชื่อที่ผ่านตัวกรอง (ค้นหา / ห้อง / สถานะ)
function getVisibleStudents() {
  const keyword = $("#fq").value.trim().toLowerCase();
  const room = $("#fc").value;
  const status = $("#fs").value;
  const onAttendancePage = location.hash === "#attendance"; // ตัวกรองสถานะใช้เฉพาะหน้าเช็คชื่อ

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

function fillRoomFilter() {
  const select = $("#fc");
  const previous = select.value;
  const rooms = [...new Set(students.map((s) => s.room).filter(Boolean))];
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

/* ---------- 5. หน้าเช็คชื่อ (Attendance) ---------- */

function formatPeriodLabel(slot, room = $("#fc").value) {
  if (room) return `${room}: ${slot[room] || "ບໍ່ມີຮຽນ"}`;
  const active = Object.entries(slot).filter(([, subject]) => Boolean(subject));
  if (active.length === 0) return "ບໍ່ມີຮຽນ";
  if (active.length === 1) return `${active[0][0]}: ${active[0][1]}`;
  return `ມີຮຽນ ${active.length} ຫ້ອງ (ເລືອກຫ້ອງ)`;
}

function renderPeriodOptions() {
  const dayOfWeek = new Date(`${currentDate}T00:00:00`).getDay();
  const slot = SCHEDULE[dayOfWeek] || {};
  const label = formatPeriodLabel(slot, $("#fc").value);
  $("#aper").innerHTML = `<option value="0">${esc(label)}</option>`;
}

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

  return `
    <div class="row ${level}">
      <div class="nm">
        <b>${esc(student.name)}${tag}</b>
        <small>${studentMeta(student)}</small>
        <div class="pg ${level}" role="progressbar" aria-label="ຂາດສະສົມ"
             aria-valuemin="0" aria-valuemax="${ABSENCE_LIMIT}" aria-valuenow="${absent}">
          <i style="width:${percent}%"></i>
        </div>
        <small>ຂາດສະສົມ ${mask(absent)}/${ABSENCE_LIMIT} ວັນ</small>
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

function renderAttendance() {
  const visible = getVisibleStudents();

  $("#alist").innerHTML = visible.length
    ? visible.map(attendanceRow).join("")
    : '<div class="hint">ບໍ່ພົບນັກສຶກສາທີ່ຕົງກັບການຄົ້ນຫາ</div>';

  // การ์ดสรุป: นับแต่ละสถานะ + คนที่ใกล้หมดสิทธิ์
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

  const marked = visible.filter((s) => statusOf(s)).length;
  $("#aprog").textContent = `ເຊັກແລ້ວ ${marked} / ${visible.length} ຄົນ`;
}

// กดปุ่มในแถวนักศึกษา: แก้ไข / ลบ / สถานะเช็คชื่อ (กดซ้ำที่สถานะเดิม = ยกเลิก)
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

  const day = (history[currentDate] ||= {});
  if (day[student.id] === button.dataset.status) delete day[student.id];
  else day[student.id] = button.dataset.status;

  renderAttendance();
  markChanged();
});

// "ໝາຍມາຮຽນທັງໝົດ": ตั้งเป็น "มา" เฉพาะคนที่ยังไม่ได้เช็ค (และผ่านตัวกรองอยู่)
$("#allp").onclick = () => {
  const day = (history[currentDate] ||= {});
  getVisibleStudents().forEach((s) => (day[s.id] ||= "p"));
  renderAttendance();
  markChanged();
};

// เลือกวันที่เพื่อดู/แก้ไขย้อนหลัง พร้อมอัปเดตตัวเลือกวิชาตามวันนั้น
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

/* ---------- 5.5 หน้าพาดหัว Dashboard ---------- */

// อัตราเข้าเรียน (%) = (วันเรียนทั้งหมด - วันที่ขาด) / วันเรียนทั้งหมด
const attendanceRate = (student) =>
  Math.max(0, ((TERM_DAYS - totalAbsent(student)) / TERM_DAYS) * 100);
// คะแนนเฉลี่ยของนักเรียน (เต็ม 100) จากทุกวิชา
const studentAverage = (student) =>
  sum(SUBJECTS.map((_, k) => subjectTotal(student, k))) / SUBJECTS.length;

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

  // การ์ดตัวเลขหลัก 3 ใบ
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

  // เกณฑ์การเข้าเรียนขั้นต่ำ + แถบเทียบกับเป้าหมาย
  $("#goalCard").innerHTML = `
    <div class="gh"><h2>🎯 ເກນການເຂົ້າຮຽນຂັ້ນຕ່ຳ (ຕ້ອງບໍ່ຕ່ຳກວ່າ ${goal}%)</h2>
      <button class="pill goalbtn" type="button">⚙️ ຕັ້ງຄ່າເປົ້າໝາຍ</button></div>
    ${editingGoal ? `<div class="ge"><input id="goalIn" type="number" min="1" max="100" value="${goal}" aria-label="ເປົ້າໝາຍ %"><button class="pri" id="goalOk" type="button">ຕົກລົງ</button></div>` : ""}
    <div class="gl"><span>ຄ່າສະເລ່ຍຫ້ອງ: <b>${mask(rate.toFixed(1) + "%")}</b></span><span>ເກນຂັ້ນຕ່ຳ: ${goal.toFixed(1)}%</span></div>
    <div class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate.toFixed(0)}">
      <i style="width:${rate}%;background:var(${pass ? "--grn" : "--red"})"></i><u style="left:${goal}%"></u></div>
    <p class="${pass ? "okt" : "badt"}">${pass ? "🟢 ພາບລວມຫ້ອງຮຽນຜ່ານເກນມາດຕະຖານ" : "🔴 ພາບລວມຫ້ອງຮຽນຕ່ຳກວ່າເກນ"} (${mask(rate.toFixed(1) + "%")})</p>`;

  // Smart Insights: วิเคราะห์อัตโนมัติจากข้อมูล
  const subjectAvg = SUBJECTS.map(
    (_, k) => sum(list.map((s) => subjectTotal(s, k))) / count,
  );
  const best = subjectAvg.indexOf(Math.max(...subjectAvg));
  const weakest = subjectAvg.indexOf(Math.min(...subjectAvg));
  $("#insights").innerHTML = `<h2>🤖 Smart Insights (ວິເຄາະອັດຕະໂນມັດ)</h2>
    <div class="ins"><small>🏆 ວິຊາທີ່ຄະແນນສະເລ່ຍສູງສຸດ:</small><b>${SUBJECTS[best]} (${mask(subjectAvg[best].toFixed(1))} ຄະແນນ)</b></div>
    <div class="ins"><small>📉 ວິຊາທີ່ຄວນເສີມ:</small><b>${SUBJECTS[weakest]} (${mask(subjectAvg[weakest].toFixed(1))} ຄະແນນ)</b></div>
    <div class="ins"><small>⚠️ ແຈ້ງເຕືອນຂາດຮຽນ:</small><b>${atRisk ? `ມີນັກສຶກສາ ${mask(atRisk)} ຄົນຂາດຮຽນໃກ້ເກນຫມົດສິດສອບ` : "ບໍ່ມີນັກສຶກສາສ່ຽງ"}</b></div>`;

  // กราฟแท่ง (คะแนนเฉลี่ยแต่ละวิชา) + วงกลม (สัดส่วนการเข้าเรียน)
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

  // ตารางสถานะ: เรียงคนที่เข้าเรียนน้อยสุดขึ้นก่อน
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

// ตั้งค่าเป้าหมาย: กดปุ่มเพื่อเปิด/ปิดช่องกรอก แล้วกด "ຕົກລົງ"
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

/* ---------- ปุ่มบนหัวเว็บ: โหมดสี / เบลอตัวเลข ---------- */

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
  renderAll(); // วาดหน้าใหม่ เพื่อเปลี่ยนตัวเลข <-> ######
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

// อัปเดตช่อง "รวม" และ "เกรด" ของแถวเดียว
function updateRowResult(row, student) {
  const total = totalScore(student);
  const grade = gradeOf(total);
  row.querySelector(".tot").textContent = mask(total);
  row.querySelector(".gc").innerHTML =
    `<span class="g g${grade}">${grade}</span>`;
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
  $("#save").disabled = !hasUnsaved;
}

function renderGradeSummary(visible = getVisibleStudents()) {
  const totals = visible.map(totalScore);
  const failed = totals.filter((t) => t < 50).length;
  const average = totals.length ? (sum(totals) / totals.length).toFixed(1) : 0;

  const cards = [
    ["--teal", average, "ຄະແນນສະເລ່ຍ"],
    ["--grn", totals.length ? Math.max(...totals) : 0, "ສູງສຸດ"],
    ["--gold", totals.length ? Math.min(...totals) : 0, "ຕ່ຳສຸດ"],
    ["--red", failed, "ນັກຮຽນທີ່ຕົກ (F)"],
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
  // กราฟ 1: คะแนนเฉลี่ยของแต่ละวิชา
  const averageOf = (subject) =>
    visible.length
      ? sum(visible.map((s) => subjectTotal(s, subject))) / visible.length
      : 0;
  const subjectBars = SUBJECTS.map(
    (name, k) => `<div class="hb"><span>${SHORT_SUBJECTS[k]}</span>
      <span><i style="width:${averageOf(k)}%"></i></span><b>${mask(averageOf(k).toFixed(1))}</b></div>`,
  ).join("");

  // กราฟ 2: จำนวนนักเรียนในแต่ละเกรด (วิชาที่เลือก)
  const counts = GRADES.map(([, grade]) => [
    grade,
    visible.filter((s) => gradeOf(totalScore(s)) === grade).length,
  ]).reverse(); // แสดง F → A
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

// โหมดซ่อนตัวเลข: ช่องคะแนนแสดง ###### แต่เมื่อคลิกเพื่อแก้ จะเห็นค่าจริงชั่วคราว
$("#gbody").addEventListener("focusin", (event) => {
  const input = event.target;
  if (!prefs.hide || input.tagName !== "INPUT") return;
  const student = students.find((s) => s.id === input.dataset.id);
  input.type = "number";
  input.value = student.scores[subjectIndex][Number(input.dataset.k)];
});
$("#gbody").addEventListener("focusout", (event) => {
  const input = event.target;
  if (!prefs.hide || input.tagName !== "INPUT") return;
  input.type = "text";
  input.value = "######";
});

// พิมพ์คะแนน: ตรวจไม่ให้เกินคะแนนเต็ม แล้วคำนวณใหม่ทันที
$("#gbody").addEventListener("input", (event) => {
  const input = event.target;
  const student = students.find((s) => s.id === input.dataset.id);
  const k = Number(input.dataset.k);
  const value = input.value === "" ? 0 : Number(input.value);
  const isValid = value >= 0 && value <= MAX_SCORES[k];
  const wasInvalid = input.classList.contains("bad");

  if (!isValid && !wasInvalid) {
    invalidInputs++;
    input.classList.add("bad");
  } else if (isValid && wasInvalid) {
    invalidInputs--;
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
    event.target.value = subjectIndex; // ยังไม่ให้เปลี่ยนวิชาถ้ามีช่องผิด
    return showToast("ແກ້ຄະແນນທີ່ບໍ່ຖືກຕ້ອງກ່ອນ");
  }
  subjectIndex = Number(event.target.value);
  renderGrades();
};

/* ---------- ปุ่มบันทึก ---------- */

$("#save").onclick = () => {
  const ok = saveData();
  hasUnsaved = !ok;
  $("#save").disabled = ok;
  $("#fmsg").textContent = ok
    ? `ບັນທຶກແລ້ວ ✓ (${currentDate})`
    : "ບັນທຶກບໍ່ສຳເລັດ ເບຣົາເຊີບໍ່ອະນຸຍາດໃຫ້ເກັບຂໍ້ມູນ";
  showToast(ok ? "ບັນທຶກຂໍ້ມູນແລ້ວ" : "ບັນທຶກບໍ່ໄດ້");
};

/* ---------- 6.5 หน้าสรุปคะแนน (Summary) ---------- */

// ตารางอันดับ: คะแนนรวมแต่ละวิชา + คะแนนเฉลี่ยทุกวิชา + เกรด + อัตราเข้าเรียน
function renderSummary() {
  // อันดับคิดจากนักศึกษาทั้งหมด จึงไม่เปลี่ยนเมื่อค้นหาหรือกรองห้อง
  const ranked = [...students].sort(
    (a, b) => studentAverage(b) - studentAverage(a),
  );
  const rankOf = (student) => ranked.indexOf(student) + 1;
  const visible = getVisibleStudents().sort((a, b) => rankOf(a) - rankOf(b));

  // การ์ดสรุป 4 ใบ (ไม่ซ้ำซ้อน เน้นข้อมูลที่ครูใช้ตัดสินใจได้จริง)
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

  // หัวตาราง สร้างจากรายชื่อวิชา
  $("#shead").innerHTML =
    "<tr><th>ອັນດັບ</th><th>ນັກສຶກສາ</th>" +
    SHORT_SUBJECTS.map((name) => `<th>${name}</th>`).join("") +
    "<th>ສະເລ່ຍ</th><th>ເກຣດ</th><th>ອັດຕາເຂົ້າຮຽນ</th></tr>";

  // แถวนักศึกษา (3 อันดับแรกมีเหรียญ)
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

/* ---------- 7. นำเข้า/ส่งออก CSV ---------- */

// ใส่เครื่องหมายคำพูดครอบ ถ้าข้อความมี , หรือ " หรือขึ้นบรรทัดใหม่
const csvCell = (value) =>
  /[",\n]/.test(value) ? `"${String(value).replace(/"/g, '""')}"` : value;

// แปลงข้อความ CSV เป็น array ของแถว (รองรับ "..." ที่มีจุลภาคอยู่ข้างใน)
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

// ส่งออก: คอลัมน์เดียวกับหน้า "ສະຫຼຸບຄະແນນ" (7 คอลัมน์แรกนำเข้ากลับได้)
function exportCsv() {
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
    totalAbsent(s),
    s.year || "",
    s.major || "",
    s.dept || "",
    attendanceRate(s).toFixed(0),
    ...SUBJECTS.map((_, k) => subjectTotal(s, k)),
    studentAverage(s).toFixed(1),
    gradeOf(studentAverage(s)),
  ]);
  $("#ta").value = [header, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");
}

// เปิดหน้าต่าง CSV ตามโหมด: "import" (วาง/เลือกไฟล์) หรือ "export" (สร้างให้อัตโนมัติ)
function openCsvDialog(mode) {
  const isImport = mode === "import";
  $("#dlg").dataset.mode = mode;
  $("#dtitle").textContent = isImport
    ? "📥 ນຳເຂົ້າລາຍຊື່ນັກສຶກສາ (CSV)"
    : "📤 ສົ່ງອອກຂໍ້ມູນ (CSV)";
  $("#dhelp").textContent = isImport
    ? "ຄໍລຳ: ຊື່, ລະຫັດ, ຫ້ອງ, ຂາດຮຽນ(ວັນ), ປີ, ສາຂາ, ພາກວິຊາ (3 ຄໍລຳຫຼັງບໍ່ໃສ່ກໍໄດ້)"
    : "ກົດສຳເນົາ ແລ້ວນຳໄປວາງໃນ Excel ຫຼື Google Sheets";
  $("#ta").readOnly = !isImport;
  if (isImport) $("#ta").value = "";
  else exportCsv();
  $("#dlg").showModal();
}

function importCsv() {
  const rows = parseCsv($("#ta").value);
  if (rows.length && /^(id|ລະຫັດ)$/i.test(rows[0][1] || "")) rows.shift(); // ข้ามแถวหัวตาราง

  let added = 0;
  let skipped = 0;
  for (const [name, id, room, absent, year, major, dept] of rows) {
    const duplicate = students.some((s) => s.id === id);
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
      absentBefore: Number(absent) || 0,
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

/* ---------- 7.5 เพิ่ม / แก้ไข / ลบ นักศึกษา ---------- */

function openStudentDialog(student = null) {
  editingStudentId = student ? student.id : null;
  $("#stitle").textContent = student
    ? "✏️ ແກ້ໄຂຂໍ້ມູນນັກສຶກສາ"
    : "➕ ເພີ່ມນັກສຶກສາໃໝ່";
  $("#sName").value = student ? student.name : "";
  $("#sId").value = student ? student.id : "";
  $("#sRoom").value = student ? student.room : $("#fc").value || "";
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
  // ลบประวัติเช็คชื่อของรหัสนี้ออกจากทุกวัน
  for (const date of Object.keys(history)) {
    delete history[date][student.id];
    if (Object.keys(history[date]).length === 0) delete history[date];
  }
  fillRoomFilter();
  renderPeriodOptions();
  renderAll();
  markChanged();
  showToast(`ລຶບ ${student.name} ແລ້ວ`);
}

$("#addStu").onclick = () => openStudentDialog(null);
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
    (s) => s.id === id && s.id !== editingStudentId,
  );
  if (duplicate) {
    $("#serr").textContent = `ລະຫັດ "${id}" ມີຢູ່ໃນລະບົບແລ້ວ`;
    return;
  }

  if (editingStudentId) {
    const student = students.find((s) => s.id === editingStudentId);
    // ถ้ารหัสนักศึกษาเปลี่ยน ย้ายประวัติเช็คชื่อตามไปด้วย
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
  renderPeriodOptions();
  renderAll();
  markChanged();
  $("#sdlg").close();
});

$("#csvImport").onclick = () => openCsvDialog("import");
$("#csvExport").onclick = () => openCsvDialog("export");
$("#cl").onclick = () => $("#dlg").close();
$("#imp").onclick = importCsv;

$("#cp").onclick = async () => {
  const box = $("#ta");
  try {
    await navigator.clipboard.writeText(box.value);
  } catch (error) {
    box.select();
    document.execCommand("copy");
  }
  showToast("ສຳເນົາແລ້ວ");
};

$("#fl").onchange = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => ($("#ta").value = reader.result);
  reader.readAsText(file);
};

/* ---------- 8. การสลับหน้า และเริ่มต้นระบบ ---------- */

function renderAll() {
  renderDashboard();
  renderAttendance();
  renderGrades();
  renderSummary();
}

// หน้าปัจจุบันอ่านจาก URL: #dashboard, #attendance, #grades หรือ #summary
function route() {
  const hash = location.hash.slice(1);
  const page = ["attendance", "grades", "summary"].includes(hash)
    ? hash
    : "dashboard";
  document
    .querySelectorAll(".view")
    .forEach((view) => view.classList.toggle("on", view.id === page));
  document.querySelectorAll("nav a").forEach((link) => {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  $("#fb").hidden = page === "dashboard"; // แถบค้นหา/กรอง และปุ่ม Import/Export CSV ไม่ใช้ในหน้า Dashboard
  $("#fs").hidden = page !== "attendance"; // กรองสถานะใช้เฉพาะหน้าเช็คชื่อ
  renderAll();
}

["fq", "fc", "fs"].forEach((id) =>
  $("#" + id).addEventListener("input", renderAll),
);
$("#fc").addEventListener("change", renderPeriodOptions);
addEventListener("hashchange", route);

loadPrefs();
loadData();
fillRoomFilter();
showDate();
$("#dsel").value = currentDate;
route();
