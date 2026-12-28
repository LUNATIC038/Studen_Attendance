/* ==========================================================================
   ລະບົບຕິດຕາມການເຂົ້າຮ່ວມຮຽນ ແລະ ຄະແນນ (Student Attendance & Score Tracker)
   ========================================================================== */

const ABSENCE_LIMIT = 4;
const ABSENCE_WARNING = 3;
const MAX_SCORES = [10, 30, 40];
const ATTENDANCE_POINTS = 20;
const SUBJECTS = [
  "Web Programming 2 - JavaScript",
  "System Analysis and Design",
  "Micro Robot Development",
  "Software Programming 2 - Python 2",
  "Database Programming 2 - SQL Server",
];
const SHORT_SUBJECTS = ["JavaScript", "SAD", "Robot", "Python", "SQL"];
const TERM_DAYS = 40;
const STORAGE_KEY = "sit-v6";
const PREFS_KEY = "sit-prefs";

const DAY_NAMES = ["ອາທິດ", "ຈັນ", "ອັງຄານ", "ພຸດ", "ພະຫັດ", "ສຸກ", "ເສົາ"];
const SESSIONS = [
  { key: "s1", short: "ຊົ່ວໂມງ 1", label: "08:30–10:00" },
  { key: "s2", short: "ຊົ່ວໂມງ 2", label: "10:15–11:30" },
];

const DEFAULT_SCHEDULE = {
  0: { BCSP5B: null, BCSP5C: null },
  1: { BCSP5B: SUBJECTS[0], BCSP5C: null },
  2: { BCSP5B: SUBJECTS[1], BCSP5C: SUBJECTS[0] },
  3: { BCSP5B: SUBJECTS[3], BCSP5C: SUBJECTS[2] },
  4: { BCSP5B: SUBJECTS[2], BCSP5C: SUBJECTS[1] },
  5: { BCSP5B: SUBJECTS[4], BCSP5C: SUBJECTS[3] },
  6: { BCSP5B: null, BCSP5C: null },
};

const STATUSES = [
  { key: "p", short: "ມາ", label: "ມາຮຽນ", color: "--grn" },
  { key: "l", short: "ຊ້າ", label: "ມາຊ້າ", color: "--gold" },
  { key: "a", short: "ຂາດ", label: "ຂາດຮຽນ", color: "--red" },
  { key: "e", short: "ລາ", label: "ລາ", color: "--teal" },
];

const GRADES = [
  [80, "A"],
  [70, "B"],
  [60, "C"],
  [50, "D"],
  [0, "F"],
];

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

const SEED_STUDENTS = [
  {
    name: "ລິບອຍ ດວງວິໄລ",
    id: "S-2041",
    room: "BCSP5B",
    year: "ປີ 3",
    major: "ວິທະຍາສາດຄອມພິວເຕີ",
    dept: "ພາກວິຊາຄອມພິວເຕີ",
    absentBeforeBySub: [1, 0, 0, 0, 0],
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
    absentBeforeBySub: [4, 2, 0, 0, 0],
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
    absentBeforeBySub: [0, 1, 1, 0, 0],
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
    absentBeforeBySub: [1, 4, 0, 3, 0],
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
    absentBeforeBySub: [0, 0, 0, 0, 0],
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
    absentBeforeBySub: [0, 3, 0, 0, 0],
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
    absentBeforeBySub: [0, 0, 2, 5, 0],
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
    absentBeforeBySub: [0, 0, 0, 1, 0],
    scores: [
      [9, 25, 35],
      [9, 26, 34],
      [9, 25, 33],
      [9, 26, 34],
      [9, 25, 34],
    ],
  },
];

function cloneStudents(list) {
  return list.map((s) => ({
    year: "",
    major: "",
    dept: "",
    ...s,
    absentBeforeBySub: Array.isArray(s.absentBeforeBySub)
      ? SUBJECTS.map((_, k) => Math.max(0, Number(s.absentBeforeBySub[k]) || 0))
      : SUBJECTS.map(() => 0),
    scores: Array.isArray(s.scores)
      ? SUBJECTS.map((_, k) =>
          Array.isArray(s.scores[k])
            ? [0, 1, 2].map((i) => Number(s.scores[k][i]) || 0)
            : [0, 0, 0],
        )
      : SUBJECTS.map(() => [0, 0, 0]),
    examLock: SUBJECTS.map((_, k) => {
      const raw = Array.isArray(s.examLock) ? s.examLock[k] : null;
      return { mid: Boolean(raw?.mid), final: Boolean(raw?.final) };
    }),
  }));
}

let students = cloneStudents(SEED_STUDENTS);
let attendanceHistory = {};
let SCHEDULE = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
let goal = 85;

let currentDate = todayString();
let currentSession = "s1";
let subjectIndex = 0;
let invalidInputs = 0;
let hasUnsaved = false;
let editingGoal = false;
let schedExpanded = false;
let scheduleDraft = null;
let editingStudentId = null;
let prefs = { theme: "dark", hide: false };

const $ = (selector) => document.querySelector(selector);
const mask = (value) => (prefs.hide ? "######" : value);
const sum = (numbers) =>
  numbers.reduce((total, n) => total + (Number(n) || 0), 0);
const clampPct = (n) => Math.max(0, Math.min(100, Number(n) || 0));
const esc = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("on");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("on"), 2200);
}

function normalizeHistoryMap(rawHistory) {
  const out = {};
  if (!rawHistory || typeof rawHistory !== "object") return out;
  for (const date of Object.keys(rawHistory)) {
    const day = rawHistory[date] || {};
    out[date] = {};
    for (const id of Object.keys(day)) {
      const entry = day[id];
      out[date][id] =
        typeof entry === "string"
          ? { s1: entry, s2: entry }
          : { ...(entry || {}) };
    }
  }
  return out;
}

function loadData() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (raw && Array.isArray(raw.students)) {
      students = cloneStudents(raw.students);
      attendanceHistory = normalizeHistoryMap(raw.history);
      goal = clampPct(raw.goal) || 85;
      if (raw.schedule && typeof raw.schedule === "object")
        SCHEDULE = raw.schedule;
    }
  } catch (error) {
    showToast("ໂຫຼດຂໍ້ມູນເກົ່າບໍ່ສຳເລັດ");
  }
}

function buildSnapshot() {
  const cleanHistory = {};
  for (const date of Object.keys(attendanceHistory)) {
    const day = attendanceHistory[date];
    const cleanDay = {};
    for (const id of Object.keys(day)) {
      const entry = day[id];
      if (entry && typeof entry === "object" && Object.keys(entry).length > 0)
        cleanDay[id] = entry;
    }
    if (Object.keys(cleanDay).length > 0) cleanHistory[date] = cleanDay;
  }
  attendanceHistory = cleanHistory;
  return { students, history: cleanHistory, goal, schedule: SCHEDULE };
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildSnapshot()));
    return true;
  } catch (error) {
    showToast("ບັນທຶກບໍ່ສຳເລັດ (ພື້ນທີ່ເກັບຂໍ້ມູນອາດເຕັມ)");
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
  autoSaveTimer = setTimeout(() => {
    const ok = saveData();
    hasUnsaved = !ok;
    $("#save").disabled = ok;
    $("#fmsg").textContent = ok
      ? `ບັນທຶກອັດຕະໂນມັດແລ້ວ ✓ (${formatTimeNow()})`
      : "ບັນທຶກອັດຕະໂນມັດບໍ່ສຳເລັດ";
  }, 350);
}

const gradeOf = (total) => GRADES.find(([min]) => total >= min)[1];
const absentBeforeSubOf = (student, k) =>
  Array.isArray(student.absentBeforeBySub)
    ? Math.max(0, Number(student.absentBeforeBySub[k]) || 0)
    : 0;
const scheduledSubjectIndex = (room, date = currentDate) =>
  SUBJECTS.indexOf(
    (SCHEDULE[new Date(`${date}T00:00:00`).getDay()] || {})[room],
  );

function examLockOf(student, k) {
  student.examLock ||= SUBJECTS.map(() => ({ mid: false, final: false }));
  student.examLock[k] ||= { mid: false, final: false };
  return student.examLock[k];
}

function subjectAbsent(student, k) {
  let missed = 0;
  for (const [date, day] of Object.entries(attendanceHistory)) {
    const entry = day[student.id];
    if (!entry || scheduledSubjectIndex(student.room, date) !== k) continue;
    for (const s of SESSIONS) if (entry[s.key] === "a") missed += 0.5;
  }
  return absentBeforeSubOf(student, k) + missed;
}

const isSubjectNoExam = (student, k) =>
  subjectAbsent(student, k) >= ABSENCE_LIMIT;
const noExamSubjects = (student) =>
  SUBJECTS.map((_, k) => k).filter((k) => isSubjectNoExam(student, k));
const isNoExam = (student) => noExamSubjects(student).length > 0;
const worstSubjectAbsent = (student) =>
  Math.max(...SUBJECTS.map((_, k) => subjectAbsent(student, k)));
const noExamLabel = (student) => {
  const list = noExamSubjects(student);
  return list.length
    ? `ໝົດສິດ: ${list.map((k) => SHORT_SUBJECTS[k]).join(", ")}`
    : "";
};

function totalAbsent(student) {
  let missed = 0;
  for (const day of Object.values(attendanceHistory)) {
    const entry = day[student.id];
    if (!entry) continue;
    for (const s of SESSIONS) if (entry[s.key] === "a") missed += 0.5;
  }
  return (
    (Array.isArray(student.absentBeforeBySub)
      ? sum(student.absentBeforeBySub)
      : 0) +
    (Number(student.absentBefore) || 0) +
    missed
  );
}

const attendanceRate = (student) =>
  Math.max(0, ((TERM_DAYS - totalAbsent(student)) / TERM_DAYS) * 100);
const subjectAttendanceRate = (student, k) =>
  Math.max(
    0,
    ((ABSENCE_LIMIT - subjectAbsent(student, k)) / ABSENCE_LIMIT) * 100,
  );
const attendancePoints = (student, k = subjectIndex) =>
  Math.round((subjectAttendanceRate(student, k) / 100) * ATTENDANCE_POINTS);

function subjectTotal(student, k) {
  const lock = examLockOf(student, k);
  const sc = student.scores[k] || [0, 0, 0];
  const act = Number(sc[0]) || 0;
  const mid = lock.mid ? 0 : Number(sc[1]) || 0;
  const fin = lock.final ? 0 : Number(sc[2]) || 0;
  return act + mid + fin + attendancePoints(student, k);
}

function subjectGrade(student, k) {
  const lock = examLockOf(student, k);
  if (lock.mid || lock.final) return "F";
  return gradeOf(subjectTotal(student, k));
}

const totalScore = (student) => subjectTotal(student, subjectIndex);
const studentAverage = (student) =>
  sum(SUBJECTS.map((_, k) => subjectTotal(student, k))) / SUBJECTS.length;
const overallGrade = (student) => gradeOf(studentAverage(student));
const fmtDays = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

const statusBySession = (student, sess = currentSession, date = currentDate) =>
  (attendanceHistory[date] || {})[student.id]?.[sess];
const statusOf = (student) =>
  statusBySession(student, currentSession, currentDate);

function setSessionStatus(
  studentId,
  status,
  sess = currentSession,
  date = currentDate,
) {
  const day = (attendanceHistory[date] ||= {});
  const entry = { ...(day[studentId] || {}) };
  if (!status) delete entry[sess];
  else entry[sess] = status;
  if (Object.keys(entry).length === 0) delete day[studentId];
  else day[studentId] = entry;
}

function statsOf(student) {
  const count = { p: 0, l: 0, a: 0, e: 0 };
  const bySubject = SUBJECTS.map((_, k) => subjectAbsent(student, k));
  for (const [date, day] of Object.entries(attendanceHistory)) {
    const entry = day[student.id];
    if (!entry) continue;
    for (const { key } of SESSIONS) {
      const status = entry[key];
      if (status && count[status] !== undefined) count[status]++;
    }
  }
  const totalAbs = totalAbsent(student);
  return {
    count,
    bySubject,
    totalAbs,
    worst: Math.max(...bySubject),
    rate: attendanceRate(student),
  };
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
  return [
    ...new Set([
      ...students.map((s) => s.room).filter(Boolean),
      ...Object.values(SCHEDULE).flatMap((slot) => Object.keys(slot || {})),
    ]),
  ];
}

function fillRoomFilter() {
  const select = $("#fc"),
    previous = select.value,
    rooms = getAllRooms();
  select.innerHTML =
    '<option value="">ທຸກຫ້ອງ</option>' +
    rooms.map((r) => `<option>${esc(r)}</option>`).join("");
  select.value = rooms.includes(previous) ? previous : "";
  const list = $("#roomList");
  if (list)
    list.innerHTML = rooms.map((r) => `<option value="${esc(r)}">`).join("");
}

const studentMeta = (student) =>
  [student.id, student.room, student.year, student.major, student.dept]
    .filter(Boolean)
    .map(esc)
    .join(" · ");

function renderPeriodOptions() {
  const bar = $("#schedBar");
  if (!bar) return;
  const slot = SCHEDULE[new Date(`${currentDate}T00:00:00`).getDay()] || {};
  const selectedRoom = $("#fc").value;
  const rooms = selectedRoom ? [selectedRoom] : getAllRooms();
  if (!rooms.length) {
    bar.innerHTML =
      '<div class="schedbar-row"><span class="snone">ບໍ່ມີຮຽນ</span></div>';
    return;
  }
  const itemHtml = (room, isChip = false) => {
    const body = `<b>${esc(room)}:</b> <span>${slot[room] ? esc(slot[room]) : '<span class="snone">ບໍ່ມີຮຽນ</span>'}</span>`;
    return selectedRoom
      ? `<span class="sitem static">${body}</span>`
      : `<button type="button" class="sitem${isChip ? " chip" : ""}" data-room="${esc(room)}">${body}</button>`;
  };
  if (selectedRoom || rooms.length <= 2) {
    bar.innerHTML = `<div class="schedbar-row">${rooms.map((r) => itemHtml(r)).join("")}</div>`;
    return;
  }
  const activeCount = rooms.filter((r) => Boolean(slot[r])).length;
  bar.innerHTML =
    `<div class="schedbar-head"><span>📅 ມື້ນີ້ມີຮຽນ <b>${activeCount} / ${rooms.length}</b> ຫ້ອງ</span><button type="button" class="stoggle" id="stoggle" aria-expanded="${schedExpanded}">${schedExpanded ? "ເຊື່ອງ ▴" : "ເບິ່ງທັງໝົດ ▾"}</button></div>` +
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
  return [
    ...new Set([
      ...students.map((s) => s.room).filter(Boolean),
      ...Object.values(scheduleDraft || {}).flatMap((slot) =>
        Object.keys(slot || {}),
      ),
    ]),
  ];
}

function renderRoomSelect(activeRoom) {
  const rooms = getDraftRooms(),
    sel = $("#troom");
  sel.innerHTML = rooms
    .map((r) => `<option value="${esc(r)}">${esc(r)}</option>`)
    .join("");
  if (rooms.length) {
    sel.value = rooms.includes(activeRoom) ? activeRoom : rooms[0];
    renderScheduleRows(sel.value);
  } else
    $("#tbody").innerHTML =
      '<tr><td colspan="2" class="hint">ຍັງບໍ່ມີຫ້ອງຮຽນ ກົດ ➕ ເພີ່ມຫ້ອງ</td></tr>';
  $("#tdelRoom").disabled = rooms.length === 0;
}

function renderScheduleRows(room) {
  const activeDay = new Date(`${currentDate}T00:00:00`).getDay();
  $("#tbody").innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map((day) => {
      const current = (scheduleDraft[day] || {})[room] || "";
      const opts =
        '<option value="">ບໍ່ມີຮຽນ</option>' +
        SUBJECTS.map(
          (sub) =>
            `<option value="${esc(sub)}"${sub === current ? " selected" : ""}>${esc(sub)}</option>`,
        ).join("");
      return `<tr class="${day === activeDay ? "today" : ""}"><td><b>${DAY_NAMES[day]}</b></td><td><select data-day="${day}">${opts}</select></td></tr>`;
    })
    .join("");
}

function openScheduleDialog() {
  scheduleDraft = JSON.parse(JSON.stringify(SCHEDULE));
  renderRoomSelect($("#fc").value);
  $("#tdlg").showModal();
}
$("#troom").onchange = (e) => renderScheduleRows(e.target.value);
$("#taddRoom").onclick = () => {
  if (!scheduleDraft) return;
  const raw = prompt("ໃສ່ຊື່ຫ້ອງຮຽນໃໝ່ (ເຊັ່ນ: BCSP5D)");
  if (raw === null) return;
  const name = raw.trim();
  if (!name) return showToast("ກະລຸນາໃສ່ຊື່ຫ້ອງ");
  if (getDraftRooms().some((r) => r.toLowerCase() === name.toLowerCase()))
    return showToast(`ມີຫ້ອງ "${name}" ຢູ່ແລ້ວ`);
  for (let day = 0; day <= 6; day++) {
    scheduleDraft[day] ||= {};
    scheduleDraft[day][name] = null;
  }
  renderRoomSelect(name);
  showToast(`ເພີ່ມຫ້ອງ ${name} ແລ້ວ`);
};
$("#tdelRoom").onclick = () => {
  if (!scheduleDraft) return;
  const room = $("#troom").value;
  if (!room) return;
  const count = students.filter((s) => s.room === room).length;
  if (count > 0)
    return alert(
      `ບໍ່ສາມາດລຶບຫ້ອງ "${room}" ໄດ້ ເພາະຍັງມີນັກສຶກສາ ${count} ຄົນ`,
    );
  if (!confirm(`ຕ້ອງການລຶບຫ້ອງ "${room}" ບໍ່?`)) return;
  for (const day of Object.keys(scheduleDraft)) delete scheduleDraft[day][room];
  renderRoomSelect("");
  showToast(`ລຶບຫ້ອງ ${room} ແລ້ວ`);
};
$("#tbody").addEventListener("change", (e) => {
  const sel = e.target.closest("select");
  if (!sel || !scheduleDraft) return;
  scheduleDraft[Number(sel.dataset.day)] ||= {};
  scheduleDraft[Number(sel.dataset.day)][$("#troom").value] = sel.value || null;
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
  const todayK = scheduledSubjectIndex(student.room, currentDate);
  const checkAbs =
    todayK >= 0 ? subjectAbsent(student, todayK) : worstSubjectAbsent(student);
  const totalAbs = totalAbsent(student);
  const level =
    checkAbs >= ABSENCE_LIMIT
      ? "out"
      : checkAbs >= ABSENCE_WARNING
        ? "warn"
        : "";
  const tag =
    level === "out"
      ? `<span class="tg">${todayK >= 0 ? `ໝົດສິດ: ${SHORT_SUBJECTS[todayK]}` : noExamLabel(student)}</span>`
      : level === "warn"
        ? `<span class="tg warn">${todayK >= 0 ? `ໃກ້ໝົດສິດ: ${SHORT_SUBJECTS[todayK]}` : "ໃກ້ໝົດສິດສອບ"}</span>`
        : "";
  const buttons = STATUSES.map(
    (s) =>
      `<button type="button" class="${s.key}" data-id="${esc(student.id)}" data-status="${s.key}" aria-pressed="${statusOf(student) === s.key}" title="${s.label}">${s.short}</button>`,
  ).join("");
  const sessSummary = SESSIONS.map((s) => {
    const st = statusBySession(student, s.key);
    const meta = STATUSES.find((item) => item.key === st);
    return `<span class="sbadge ${meta ? meta.key : ""}">${s.label}: ${meta ? meta.short : "—"}</span>`;
  }).join("");
  return `<div class="row ${level}"><div class="nm"><b>${esc(student.name)}${tag}</b><small>${studentMeta(student)}</small><div class="pg ${level}"><i style="width:${clampPct((checkAbs / ABSENCE_LIMIT) * 100)}%"></i></div><small>ຂາດ ${mask(fmtDays(checkAbs))}/${ABSENCE_LIMIT} ວັນ · ລວມ ${mask(fmtDays(totalAbs))} ວັນ</small><div class="sessmeta">${sessSummary}</div></div><div class="rowact"><div class="seg">${buttons}</div><div class="iconbtns"><button type="button" class="iconbtn" data-act="edit" data-id="${esc(student.id)}">✏️</button><button type="button" class="iconbtn del" data-act="del" data-id="${esc(student.id)}">🗑</button></div></div></div>`;
}

function renderSessionBar(visible) {
  const bar = $("#sessBar");
  if (!bar) return;
  bar.innerHTML = SESSIONS.map((s) => {
    const done = visible.filter((st) =>
      Boolean(statusBySession(st, s.key)),
    ).length;
    return `<button type="button" class="sessbtn" data-sess="${s.key}" aria-pressed="${currentSession === s.key}"><span><small>${s.short}</small><b>${s.label}</b></span><span class="sesscnt">${mask(done)}/${mask(visible.length)}</span></button>`;
  }).join("");
}

function renderAttendance() {
  const visible = getVisibleStudents();
  renderSessionBar(visible);
  $("#alist").innerHTML = visible.length
    ? visible.map(attendanceRow).join("")
    : '<div class="hint">ບໍ່ພົບນັກສຶກສາ</div>';
  const countOf = (key) => visible.filter((s) => statusOf(s) === key).length;
  const atRisk = visible.filter(
    (s) => worstSubjectAbsent(s) >= ABSENCE_WARNING,
  ).length;
  $("#asum").innerHTML =
    STATUSES.map(
      (s) =>
        `<div style="--c:var(${s.color})"><b>${mask(countOf(s.key))}</b><span>${s.label}</span></div>`,
    ).join("") +
    `<div style="--c:var(--red)"><b>${mask(atRisk)}</b><span>ໃກ້ໝົດສິດສອບ</span></div>`;
  const active = SESSIONS.find((s) => s.key === currentSession);
  $("#aprog").textContent =
    `${active.label} · ເຊັກແລ້ວ ${visible.filter((s) => statusOf(s)).length} / ${visible.length} ຄົນ`;
}

$("#sessBar").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-sess]");
  if (btn && btn.dataset.sess !== currentSession) {
    currentSession = btn.dataset.sess;
    renderAttendance();
  }
});
$("#alist").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const student = students.find((s) => s.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.act === "edit") return openStudentDialog(student);
  if (button.dataset.act === "del") return deleteStudent(student);
  setSessionStatus(
    student.id,
    statusOf(student) === button.dataset.status ? null : button.dataset.status,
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
$("#dsel").onchange = (e) => {
  if (!e.target.value) {
    e.target.value = currentDate;
    return;
  }
  currentDate = e.target.value;
  showDate();
  renderAll();
};

function statusBadge(student) {
  if (isNoExam(student)) return [noExamLabel(student), "bad"];
  const rate = attendanceRate(student),
    average = studentAverage(student);
  if (worstSubjectAbsent(student) >= ABSENCE_WARNING)
    return ["ໃກ້ໝົດສິດ", "mid"];
  if (average >= 85 && rate >= 90) return ["ດີເລີດ", "ok"];
  if (rate < 85 || average < 60) return ["ສ່ຽງຕົກ", "bad"];
  return ["ປົກກະຕິ", "mid"];
}

function renderDashboard() {
  const list = students,
    count = list.length || 1;
  const rate = sum(list.map(attendanceRate)) / count;
  const atRisk = list.filter(
    (s) => worstSubjectAbsent(s) >= ABSENCE_WARNING,
  ).length;
  const average = sum(list.map(studentAverage)) / count;
  const pass = rate >= goal;
  const safeRate = clampPct(rate);
  const safeGoal = clampPct(goal);
  $("#kpis").innerHTML = [
    ["--grn", "ອັດຕາເຂົ້າຮຽນລວມ", mask(rate.toFixed(1) + "%")],
    ["--red", "ນັກສຶກສາສ່ຽງຂາດເກີນ", mask(atRisk + " ຄົນ")],
    ["--blu", "ຄະແນນສະເລ່ຍຫ້ອງ", mask(average.toFixed(1) + " / 100")],
  ]
    .map(
      ([c, l, v]) =>
        `<div class="kpi" style="--c:var(${c})"><span>${l}</span><b>${v}</b></div>`,
    )
    .join("");
  $("#goalCard").innerHTML =
    `<div class="gh"><h2>🎯 ເກນການເຂົ້າຮຽນຂັ້ນຕ່ຳ (${goal}%)</h2><button class="pill goalbtn" type="button">⚙️ ຕັ້ງຄ່າເປົ້າໝາຍ</button></div>${editingGoal ? `<div class="ge"><input id="goalIn" type="number" min="1" max="100" value="${goal}"><button class="pri" id="goalOk" type="button">ຕົກລົງ</button></div>` : ""}<div class="gl"><span>ຄ່າສະເລ່ຍຫ້ອງ: <b>${mask(rate.toFixed(1) + "%")}</b></span><span>ເກນ: ${goal.toFixed(1)}%</span></div><div class="gbar"><i style="width:${safeRate}%;background:var(${pass ? "--grn" : "--red"})"></i><u style="left:${safeGoal}%"></u></div><p class="${pass ? "okt" : "badt"}">${pass ? "🟢 ຜ່ານເກນ" : "🔴 ຕ່ຳກວ່າເກນ"} (${mask(rate.toFixed(1) + "%")})</p>`;
  const subjectAvg = SUBJECTS.map(
    (_, k) => sum(list.map((s) => subjectTotal(s, k))) / count,
  );
  const best = subjectAvg.indexOf(Math.max(...subjectAvg)),
    weakest = subjectAvg.indexOf(Math.min(...subjectAvg));
  $("#insights").innerHTML =
    `<h2>🤖 Smart Insights</h2><div class="ins"><small>🏆 ສູງສຸດ:</small><b>${SUBJECTS[best]} (${mask(subjectAvg[best].toFixed(1))})</b></div><div class="ins"><small>📉 ຄວນເສີມ:</small><b>${SUBJECTS[weakest]} (${mask(subjectAvg[weakest].toFixed(1))})</b></div><div class="ins"><small>⚠️ ແຈ້ງເຕືອນ:</small><b>${atRisk ? `ມີ ${mask(atRisk)} ຄົນໃກ້ໝົດສິດ` : "ປົກກະຕິ"}</b></div>`;
  const barColors = ["--blu", "--pur", "--org", "--grn", "--cyn"];
  const bars = subjectAvg
    .map(
      (v, k) =>
        `<div class="bc"><i style="height:${clampPct(v) * 1.2}px;background:var(${barColors[k]})"></i>${SHORT_SUBJECTS[k]}</div>`,
    )
    .join("");
  $("#viz").innerHTML =
    `<div class="vbox"><h3>ຄະແນນສະເລ່ຍແຕ່ລະວິຊາ</h3><div class="bars">${bars}</div></div><div class="vbox"><h3>ສັດສ່ວນການເຂົ້າຮຽນ</h3><div class="donut" style="--p:${safeRate.toFixed(1)}"><b>${mask(Math.round(safeRate) + "%")}</b></div><div class="leg"><span><i style="background:var(--grn)"></i>ມາຮຽນ</span><span><i style="background:var(--red)"></i>ຂາດ/ລາ</span></div></div>`;
  $("#recent").innerHTML = [...list]
    .sort((a, b) => attendanceRate(a) - attendanceRate(b))
    .slice(0, 6)
    .map((s) => {
      const [text, kind] = statusBadge(s);
      return `<tr><td>${esc(s.name)}</td><td>${mask(attendanceRate(s).toFixed(0) + "%")}</td><td>${mask(studentAverage(s).toFixed(0))}</td><td><span class="bd ${kind}">${text}</span></td></tr>`;
    })
    .join("");
}

$("#goalCard").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.classList.contains("goalbtn")) {
    editingGoal = !editingGoal;
    renderDashboard();
  } else if (b.id === "goalOk") {
    const v = Number($("#goalIn").value);
    if (v >= 1 && v <= 100) {
      goal = v;
      editingGoal = false;
      renderDashboard();
      markChanged();
    } else showToast("ໃສ່ 1-100");
  }
});

function applyPrefs() {
  document.documentElement.dataset.theme = prefs.theme;
  $("#theme").textContent =
    prefs.theme === "dark" ? "☀️ ໂໝດກາງເວັນ" : "🌙 ໂໝດກາງຄືນ";
  $("#hide").textContent = prefs.hide ? "👁 ສະແດງຕົວເລກ" : "👁 ເຊື່ອງຕົວເລກ";
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (e) {}
}
function loadPrefs() {
  try {
    Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
  } catch (e) {}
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

function scoreRow(student) {
  const subAbs = subjectAbsent(student, subjectIndex);
  const absFlag = isSubjectNoExam(student, subjectIndex);
  const warnExam = !absFlag && subAbs >= ABSENCE_WARNING;
  const lock = examLockOf(student, subjectIndex);
  const attRate = attendanceRate(student);
  const attPts = attendancePoints(student, subjectIndex);
  const total = totalScore(student);
  const grade = subjectGrade(student, subjectIndex);

  const scoreFields = [
    { k: 0, value: student.scores[subjectIndex][0], locked: false },
    { k: 1, value: student.scores[subjectIndex][1], locked: lock.mid },
    { k: 2, value: student.scores[subjectIndex][2], locked: lock.final },
  ];
  const renderField = ({ k, value, locked }) =>
    `<td><input type="${locked || prefs.hide ? "text" : "number"}" inputmode="decimal" min="0" max="${MAX_SCORES[k]}" value="${esc(locked ? "-" : prefs.hide ? "######" : value)}" data-id="${esc(student.id)}" data-k="${k}" ${locked ? "disabled" : ""} /></td>`;

  const badgeHtml = absFlag
    ? `<span class="tg">ໝົດສິດ (${fmtDays(subAbs)}/${ABSENCE_LIMIT})</span>`
    : warnExam
      ? `<span class="tg warn">ໃກ້ໝົດສິດ (${fmtDays(subAbs)}/${ABSENCE_LIMIT})</span>`
      : "";

  const lockHtml = `<td><div class="lockbtns">
    <button type="button" class="lockbtn${lock.mid ? " on" : ""}" data-lock="mid" data-id="${esc(student.id)}" title="ສະຫຼັບສິດສອບກາງພາກ">${lock.mid ? "🔒 ກາງ" : "ກາງ"}</button>
    <button type="button" class="lockbtn${lock.final ? " on" : ""}" data-lock="final" data-id="${esc(student.id)}" title="ສະຫຼັບສິດສອບທ້າຍພາກ">${lock.final ? "🔒 ທ້າຍ" : "ທ້າຍ"}</button>
  </div></td>`;

  return `<tr class="${lock.mid || lock.final ? "no-exam" : ""}">
    <td><b>${esc(student.name)}</b>${badgeHtml}<br><small style="color:var(--mute)">${studentMeta(student)}</small></td>
    ${renderField(scoreFields[0])}
    <td><b>${mask(attPts)}</b> / ${ATTENDANCE_POINTS}<br><small style="color:var(--mute)">ເຂົ້າຮຽນ ${mask(Math.round(attRate) + "%")}</small></td>
    ${renderField(scoreFields[1])}
    ${renderField(scoreFields[2])}
    ${lockHtml}
    <td class="tot">${mask(total)}</td>
    <td><span class="g g${grade}">${grade}</span></td>
  </tr>`;
}

function renderGrades() {
  const visible = getVisibleStudents();
  $("#gbody").innerHTML = visible.length
    ? visible.map(scoreRow).join("")
    : '<tr><td colspan="8" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>';
  invalidInputs = 0;

  const count = visible.length || 1;
  const totals = visible.map(totalScore);
  const avg = sum(totals) / count;
  const max = visible.length ? Math.max(...totals) : 0;
  const min = visible.length ? Math.min(...totals) : 0;
  const failCount = visible.filter(
    (s) => subjectGrade(s, subjectIndex) === "F",
  ).length;

  $("#gsum").innerHTML = [
    ["--blu", "ຄະແນນສະເລ່ຍ", mask(avg.toFixed(1))],
    ["--grn", "ສູງສຸດ", mask(max)],
    ["--gold", "ຕ່ຳສຸດ", mask(min)],
    ["--red", "ນັກສຶກສາທີ່ຕົກ (F)", mask(failCount)],
  ]
    .map(
      ([c, l, v]) =>
        `<div style="--c:var(${c})"><b>${v}</b><span>${l}</span></div>`,
    )
    .join("");

  const subjectAvgs = SUBJECTS.map((_, k) => ({
    label: SHORT_SUBJECTS[k],
    avg: visible.length
      ? sum(visible.map((s) => subjectTotal(s, k))) / visible.length
      : 0,
  }));

  const gradeOrder = ["F", "D", "C", "B", "A"];
  const dist = gradeOrder.map((g) => ({
    g,
    n: visible.filter((s) => subjectGrade(s, subjectIndex) === g).length,
  }));
  const maxGradeCount = Math.max(1, ...dist.map((d) => d.n));
  const colors = {
    A: "var(--grn)",
    B: "var(--teal)",
    C: "var(--gold)",
    D: "var(--red)",
    F: "var(--red)",
  };

  $("#gchart").innerHTML = `
    <div class="card">
      <h2>ຄະແນນສະເລ່ຍແຕ່ລະວິຊາ</h2>
      ${subjectAvgs
        .map(
          ({ label, avg: subAvg }) =>
            `<div class="hb"><span>${esc(label)}</span><span><i style="width:${clampPct(subAvg)}%"></i></span><b>${mask(subAvg.toFixed(1))}</b></div>`,
        )
        .join("")}
    </div>
    <div class="card">
      <h2>ການກະຈາຍເກຣດ · ${esc(SUBJECTS[subjectIndex])}</h2>
      <div class="vb">
        ${dist
          .map(({ g, n }) => {
            const pct = Math.round((n / maxGradeCount) * 100);
            const h = n === 0 ? 4 : Math.max(18, Math.round(pct * 1.15));
            return `<div><span>${mask(n)}</span><i style="height:${h}px;background:${colors[g]}"></i><b>${g}</b></div>`;
          })
          .join("")}
      </div>
    </div>`;
}

$("#gbody").addEventListener("input", (e) => {
  const input = e.target.closest("input[data-id]");
  if (!input || input.disabled || prefs.hide) return;
  const student = students.find((s) => s.id === input.dataset.id),
    k = Number(input.dataset.k);
  if (!student || Number.isNaN(k)) return;
  const val = Number(input.value);
  const bad =
    input.value.trim() === "" ||
    Number.isNaN(val) ||
    val < 0 ||
    val > MAX_SCORES[k];
  input.classList.toggle("bad", bad);
  invalidInputs = [...$("#gbody").querySelectorAll("input.bad")].length;
  if (!bad) student.scores[subjectIndex][k] = val;
  markChanged();
});
$("#gbody").addEventListener("change", () => {
  if (invalidInputs === 0) renderGrades();
});
$("#gbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-lock]");
  if (!btn) return;
  const student = students.find((s) => s.id === btn.dataset.id);
  if (!student) return;
  const lock = examLockOf(student, subjectIndex);
  const field = btn.dataset.lock;
  lock[field] = !lock[field];
  renderGrades();
  markChanged();
});
$("#gsub").onchange = (e) => {
  subjectIndex = Number(e.target.value) || 0;
  renderGrades();
};
$("#unlockSub")?.addEventListener("click", () => {
  const visible = getVisibleStudents();
  visible.forEach((s) => {
    s.examLock[subjectIndex] = { mid: false, final: false };
  });
  renderGrades();
  markChanged();
  showToast(`ປົດລັອກ ${SHORT_SUBJECTS[subjectIndex]} ແລ້ວ`);
});

function renderSummary() {
  const visible = getVisibleStudents();
  $("#shead").innerHTML =
    `<tr><th>ອັນດັບ</th><th>ນັກສຶກສາ</th>${SHORT_SUBJECTS.map((s) => `<th>${esc(s)}</th>`).join("")}<th>ສະເລ່ຍ</th><th>ເກຣດ</th><th>ມາຮຽນ</th></tr>`;
  const ranked = [...visible].sort(
    (a, b) => studentAverage(b) - studentAverage(a),
  );
  $("#sbody").innerHTML = ranked.length
    ? ranked
        .map(
          (s, idx) =>
            `<tr class="${isNoExam(s) ? "no-exam" : ""}"><td><b>#${idx + 1}</b></td><td><b>${esc(s.name)}</b>${isNoExam(s) ? ` <span class="tg">${esc(noExamLabel(s))}</span>` : ""}<br><small style="color:var(--mute)">${studentMeta(s)}</small></td>${SUBJECTS.map((_, k) => `<td>${mask(subjectTotal(s, k))}<span class="g g${subjectGrade(s, k)}">${subjectGrade(s, k)}</span></td>`).join("")}<td><b>${mask(studentAverage(s).toFixed(1))}</b></td><td><span class="g g${overallGrade(s)}">${overallGrade(s)}</span></td><td>${mask(attendanceRate(s).toFixed(0) + "%")}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="9" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>';
  const count = visible.length || 1;
  $("#ssum").innerHTML = [
    [
      "--blu",
      "ສະເລ່ຍລວມ",
      mask((sum(visible.map(studentAverage)) / count).toFixed(1)),
    ],
    [
      "--grn",
      "ສູງສຸດ",
      mask(
        (visible.length ? Math.max(...visible.map(studentAverage)) : 0).toFixed(
          1,
        ),
      ),
    ],
    ["--red", "ໝົດສິດ", mask(visible.filter(isNoExam).length)],
  ]
    .map(
      ([c, l, v]) =>
        `<div style="--c:var(${c})"><b>${v}</b><span>${l}</span></div>`,
    )
    .join("");
}

function renderAbsence() {
  const visible = getVisibleStudents();
  $("#absenceHead").innerHTML = `<tr>
    <th>ນັກສຶກສາ</th>
    <th>ຂາດລວມ</th>
    <th>% ມາຮຽນ</th>
    ${SHORT_SUBJECTS.map((s) => `<th>${esc(s)}</th>`).join("")}
  </tr>`;
  $("#absenceBody").innerHTML = visible.length
    ? visible
        .map((s) => {
          const st = statsOf(s);
          const rowClass = isNoExam(s)
            ? "no-exam"
            : st.worst >= ABSENCE_WARNING
              ? "warn"
              : "";
          const shortMeta = [s.id, s.room].filter(Boolean).map(esc).join(" · ");
          return `<tr class="${rowClass}">
            <td><b>${esc(s.name)}</b>${isNoExam(s) ? ` <span class="tg">${esc(noExamLabel(s))}</span>` : ""}<br><small>${shortMeta}</small></td>
            <td><b>${mask(fmtDays(st.totalAbs))} ວັນ</b></td>
            <td>${mask(st.rate.toFixed(0) + "%")}</td>
            ${st.bySubject
              .map((days) => {
                const cls =
                  days >= ABSENCE_LIMIT
                    ? "sub-out"
                    : days >= ABSENCE_WARNING
                      ? "sub-warn"
                      : "";
                return `<td class="${cls}">${mask(fmtDays(days))}/${ABSENCE_LIMIT}</td>`;
              })
              .join("")}
          </tr>`;
        })
        .join("")
    : '<tr><td colspan="8" class="hint">ບໍ່ພົບນັກສຶກສາ</td></tr>';
  $("#absenceKpis").innerHTML = [
    ["--blu", "ທັງໝົດ", mask(visible.length)],
    [
      "--gold",
      "ໃກ້ໝົດສິດ (≥3)",
      mask(
        visible.filter(
          (s) => !isNoExam(s) && worstSubjectAbsent(s) >= ABSENCE_WARNING,
        ).length,
      ),
    ],
    ["--red", "ໝົດສິດ (≥4)", mask(visible.filter(isNoExam).length)],
  ]
    .map(
      ([c, l, v]) =>
        `<div style="--c:var(${c})"><b>${v}</b><span>${l}</span></div>`,
    )
    .join("");
}

function openStudentDialog(student = null) {
  editingStudentId = student ? student.id : null;
  $("#stitle").textContent = student
    ? `✏️ ແກ້ໄຂ: ${student.name}`
    : "➕ ເພີ່ມນັກສຶກສາໃໝ່";
  $("#sName").value = student ? student.name : "";
  $("#sId").value = student ? student.id : "";
  $("#sRoom").value = student ? student.room : $("#fc").value || "BCSP5B";
  $("#sYear").value = student ? student.year || "" : "ປີ 3";
  $("#sMajor").value = student ? student.major || "" : "ວິທະຍາສາດຄອມພິວເຕີ";
  $("#sDept").value = student ? student.dept || "" : "ພາກວິຊາຄອມພິວເຕີ";
  for (let k = 0; k < SUBJECTS.length; k++)
    $(`#sAbs${k}`).value = student ? absentBeforeSubOf(student, k) : 0;
  $("#serr").textContent = "";
  $("#sdel").hidden = !student;
  $("#sdlg").showModal();
}

function deleteStudent(student) {
  if (!confirm(`ລຶບ "${student.name}" (${student.id})?`)) return;
  const idx = students.findIndex((s) => s.id === student.id);
  if (idx >= 0) students.splice(idx, 1);
  renderAll();
  markChanged();
  showToast("ລຶບແລ້ວ");
}

$("#addStu").onclick = () => openStudentDialog(null);
$("#scl").onclick = () => $("#sdlg").close();
$("#sdel").onclick = () => {
  const s = students.find((i) => i.id === editingStudentId);
  if (s) {
    $("#sdlg").close();
    deleteStudent(s);
  }
};
$("#sform").onsubmit = (e) => {
  e.preventDefault();
  const name = $("#sName").value.trim(),
    id = $("#sId").value.trim(),
    room = $("#sRoom").value.trim();
  if (!name || !id || !room) {
    $("#serr").textContent = "ກະລຸນາປ້ອນ ຊື່, ລະຫັດ ແລະ ຫ້ອງ";
    return;
  }
  if (students.some((s) => s.id === id && s.id !== editingStudentId)) {
    $("#serr").textContent = "ລະຫັດຊ້ຳ";
    return;
  }
  const payload = {
    name,
    id,
    room,
    year: $("#sYear").value,
    major: $("#sMajor").value.trim(),
    dept: $("#sDept").value.trim(),
    absentBeforeBySub: SUBJECTS.map((_, k) =>
      Math.max(0, Number($(`#sAbs${k}`).value) || 0),
    ),
  };
  if (editingStudentId)
    Object.assign(
      students.find((s) => s.id === editingStudentId) || {},
      payload,
    );
  else
    students.push({
      ...payload,
      scores: SUBJECTS.map(() => [0, 0, 0]),
      examLock: SUBJECTS.map(() => ({ mid: false, final: false })),
    });
  $("#sdlg").close();
  fillRoomFilter();
  renderAll();
  markChanged();
  showToast("ບັນທຶກແລ້ວ");
};

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

$("#csvExport").onclick = () => {
  const viewId = activeViewId();
  if (viewId === "summary") {
    const rows = [
      [
        "rank",
        "name",
        "id",
        "room",
        ...SHORT_SUBJECTS,
        "average",
        "grade",
        "attendance_pct",
      ],
      ...[...getVisibleStudents()]
        .sort((a, b) => studentAverage(b) - studentAverage(a))
        .map((s, i) => [
          i + 1,
          s.name,
          s.id,
          s.room,
          ...SUBJECTS.map((_, k) => subjectTotal(s, k)),
          studentAverage(s).toFixed(1),
          overallGrade(s),
          attendanceRate(s).toFixed(0),
        ]),
    ];
    downloadFile(
      `summary-${currentDate}.csv`,
      "\uFEFF" +
        rows
          .map((r) =>
            r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
          )
          .join("\n"),
      "text/csv;charset=utf-8;",
    );
    return showToast("ສົ່ງອອກສະຫຼຸບ CSV ແລ້ວ");
  }
  if (viewId === "absence") {
    const rows = [
      [
        "name",
        "id",
        "room",
        "total_absent",
        "attendance_pct",
        ...SHORT_SUBJECTS,
      ],
      ...getVisibleStudents().map((s) => {
        const st = statsOf(s);
        return [
          s.name,
          s.id,
          s.room,
          st.totalAbs,
          st.rate.toFixed(0),
          ...st.bySubject,
        ];
      }),
    ];
    downloadFile(
      `absence-${currentDate}.csv`,
      "\uFEFF" +
        rows
          .map((r) =>
            r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
          )
          .join("\n"),
      "text/csv;charset=utf-8;",
    );
    return showToast("ສົ່ງອອກວັນຂາດ CSV ແລ້ວ");
  }
  const rows = [
    ["name", "id", "room", "absent_before_total", "year", "major", "dept"],
    ...students.map((s) => [
      s.name,
      s.id,
      s.room,
      sum(s.absentBeforeBySub || []),
      s.year || "",
      s.major || "",
      s.dept || "",
    ]),
  ];
  downloadFile(
    `students-${currentDate}.csv`,
    "\uFEFF" +
      rows
        .map((r) =>
          r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n"),
    "text/csv;charset=utf-8;",
  );
  showToast("ສົ່ງອອກ CSV ແລ້ວ");
};

$("#csvImport").onclick = () => {
  $("#ta").value = "";
  $("#dlg").showModal();
};
$("#cl").onclick = () => $("#dlg").close();
$("#fl").onchange = async (e) => {
  const f = e.target.files?.[0];
  if (f) $("#ta").value = await f.text();
};
$("#imp").onclick = () => {
  const lines = $("#ta")
    .value.split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return showToast("ບໍ່ມີ CSV");
  let added = 0;
  for (const line of lines) {
    const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
    if (!cols[0] || !cols[1] || cols[0].toLowerCase() === "name") continue;
    const [
      name,
      id,
      room = "BCSP5B",
      abs = "0",
      year = "",
      major = "",
      dept = "",
    ] = cols;
    const absentBeforeBySub = [Number(abs) || 0, 0, 0, 0, 0];
    const existing = students.find((s) => s.id === id);
    if (existing)
      Object.assign(existing, {
        name,
        room,
        year,
        major,
        dept,
        absentBeforeBySub,
      });
    else {
      students.push({
        name,
        id,
        room,
        year,
        major,
        dept,
        absentBeforeBySub,
        scores: SUBJECTS.map(() => [0, 0, 0]),
        examLock: SUBJECTS.map(() => ({ mid: false, final: false })),
      });
      added++;
    }
  }
  $("#dlg").close();
  fillRoomFilter();
  renderAll();
  markChanged();
  showToast(`ນຳເຂົ້າແລ້ວ (+${added})`);
};

function activeViewId() {
  const hash = location.hash.replace(/^#/, "");
  return ["dashboard", "attendance", "absence", "grades", "summary"].includes(
    hash,
  )
    ? hash
    : "dashboard";
}
function renderSubtabs(viewId) {
  const bar = $("#subtabs"),
    group = SUBTAB_GROUPS.find((g) => g.some(([id]) => id === viewId));
  if (!group) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  bar.innerHTML = group
    .map(
      ([id, label]) =>
        `<a href="#${id}" ${id === viewId ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
}

function renderAll() {
  const viewId = activeViewId();
  document
    .querySelectorAll(".view")
    .forEach((v) => v.classList.toggle("on", v.id === viewId));
  const mainNav =
    viewId === "attendance" || viewId === "absence"
      ? "#attendance"
      : viewId === "grades" || viewId === "summary"
        ? "#grades"
        : "#dashboard";
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.getAttribute("href") === mainNav
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  renderSubtabs(viewId);
  $("#fb").hidden = viewId === "dashboard";
  $("#fs").hidden = viewId !== "attendance";
  renderDashboard();
  if (viewId === "attendance") renderAttendance();
  if (viewId === "grades") renderGrades();
  if (viewId === "summary") renderSummary();
  if (viewId === "absence") renderAbsence();
}

$("#fq").oninput = renderAll;
$("#fc").onchange = () => {
  renderPeriodOptions();
  renderAll();
};
$("#fs").onchange = renderAll;
$("#save").onclick = () => {
  const ok = saveData();
  hasUnsaved = !ok;
  $("#save").disabled = ok;
  $("#fmsg").textContent = ok
    ? `ບັນທຶກແລ້ວ ✓ (${formatTimeNow()})`
    : "ບໍ່ສຳເລັດ";
  showToast(ok ? "ບັນທຶກແລ້ວ" : "ບໍ່ສຳເລັດ");
};
window.addEventListener("hashchange", renderAll);
window.addEventListener("beforeunload", (e) => {
  if (hasUnsaved) {
    e.preventDefault();
    e.returnValue = "";
  }
});

loadPrefs();
loadData();
fillRoomFilter();
$("#dsel").value = currentDate;
showDate();
if (!location.hash) location.hash = "#dashboard";
renderAll();
