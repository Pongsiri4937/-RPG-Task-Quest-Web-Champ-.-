const STORAGE_KEY = "rpg_quests";
let quests = [];

try {
  quests = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
} catch (error) {
  quests = [];
}

const questForm = document.querySelector("#questForm");
const questInput = document.querySelector("#questInput");
const difficulty = document.querySelector("#difficulty");
const minutesInput = document.querySelector("#minutes");
const formMsg = document.querySelector("#formMsg");
const questList = document.querySelector("#questList");
const searchInput = document.querySelector("#searchInput");
const filterSelect = document.querySelector("#filterSelect");
const listMsg = document.querySelector("#listMsg");

const questBtn = document.querySelector("#questBtn");
const playerBtn = document.querySelector("#playerBtn");
const questView = document.querySelector("#questView");
const playerView = document.querySelector("#playerView");
const themeBtn = document.querySelector("#themeBtn");

questBtn.addEventListener("click", function () {
  questView.classList.remove("hidden");
  playerView.classList.add("hidden");
  questBtn.classList.add("active");
  playerBtn.classList.remove("active");
});

playerBtn.addEventListener("click", function () {
  playerView.classList.remove("hidden");
  questView.classList.add("hidden");
  playerBtn.classList.add("active");
  questBtn.classList.remove("active");
});

// สลับโหมดสี
if (localStorage.getItem("rpg_theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "โหมดสว่าง";
}
themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    themeBtn.textContent = "โหมดสว่าง";
    localStorage.setItem("rpg_theme", "dark");
  } else {
    themeBtn.textContent = "โหมดมืด";
    localStorage.setItem("rpg_theme", "light");
  }
});

questForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = questInput.value.trim();
  const exp = Number(difficulty.value);
  const minutes = Number(minutesInput.value);

  if (title === "" || minutesInput.value.trim() === "" ||
      minutes <= 0 || !Number.isInteger(minutes)) {
    formMsg.textContent = "กรุณากรอกชื่อภารกิจและเวลาที่เป็นจำนวนเต็มมากกว่า 0";
    formMsg.className = "error";
  } else {
    quests.push({ title: title, exp: exp, minutes: minutes, done: false });
    searchInput.value = "";
    filterSelect.value = "all";
    formMsg.textContent = "เพิ่มภารกิจแล้ว!";
    formMsg.className = "";
    questForm.reset();
    saveAndRender();
  }
});

function toggleQuest(index) {
  quests[index].done = !quests[index].done;
  if (quests[index].done) {
    listMsg.textContent = "สำเร็จ! ได้รับ +" + quests[index].exp + " EXP";
  } else {
    listMsg.textContent = "เปลี่ยนกลับเป็นยังไม่เสร็จแล้ว";
  }
  saveAndRender();
}

function deleteQuest(index) {
  quests.splice(index, 1);
  listMsg.textContent = "ลบภารกิจแล้ว";
  saveAndRender();
}

document.querySelector("#clearBtn").addEventListener("click", function () {
  if (quests.length > 0) {
    quests = [];
    listMsg.textContent = "ล้างภารกิจทั้งหมดแล้ว";
    saveAndRender();
  } else {
    listMsg.textContent = "ยังไม่มีภารกิจให้ล้าง";
  }
});

function renderList() {
  questList.innerHTML = "";
  const keyword = searchInput.value.trim().toLowerCase();
  const status = filterSelect.value;
  let shown = 0;

  quests.forEach(function (quest, index) {
    if (!quest.title.toLowerCase().includes(keyword)) {
      return;
    }
    if (status === "done" && !quest.done) {
      return;
    }
    if (status === "pending" && quest.done) {
      return;
    }

    const li = document.createElement("li");
    li.className = "quest";
    if (quest.done) {
      li.classList.add("completed");
    }

    li.innerHTML = '<div class="quest-info"><strong></strong><small></small></div>' +
                   '<button type="button" class="finish"></button>' +
                   '<button type="button" class="delete">ลบ</button>';
    li.querySelector("strong").textContent = quest.title;
    li.querySelector("small").textContent =
      quest.exp + " EXP | " + quest.minutes + " นาที";
    const finishBtn = li.querySelector(".finish");
    if (quest.done) {
      finishBtn.textContent = "↩ ยกเลิกสำเร็จ";
    } else {
      finishBtn.textContent = "✓ สำเร็จ";
    }
    finishBtn.addEventListener("click", function () {
      toggleQuest(index);
    });
    li.querySelector(".delete").addEventListener("click", function () {
      deleteQuest(index);
    });
    questList.appendChild(li);
    shown = shown + 1;
  });

  if (shown === 0) {
    questList.textContent = "ไม่พบภารกิจ";
  }
}

function renderStats() {
  let exp = 0;
  let done = 0;
  let time = 0;
  quests.forEach(function (quest) {
    if (quest.done) {
      exp = exp + quest.exp;
      done = done + 1;
      time = time + quest.minutes;
    }
  });

  const total = quests.length;
  const level = Math.floor(exp / 100) + 1;
  const expNext = exp % 100;
  let percent = 0;
  if (total > 0) {
    percent = Math.round(done / total * 100);
  }

  document.querySelector("#questSummary").textContent =
    "ทั้งหมด " + total + " ภารกิจ | สำเร็จ " + done;
  document.querySelector("#expText").textContent = exp;
  document.querySelector("#levelText").textContent = "Level " + level;
  document.querySelector("#expBar").style.width = expNext + "%";
  document.querySelector("#nextLevel").textContent = expNext + " / 100 EXP";
  document.querySelector("#totalText").textContent = total;
  document.querySelector("#doneText").textContent = done;
  document.querySelector("#pendingText").textContent = total - done;
  document.querySelector("#timeText").textContent = time;
  document.querySelector("#percentText").textContent = percent + "%";
  document.querySelector("#doneBar").style.width = percent + "%";

  let title = "นักผจญภัยมือใหม่";
  let avatar = "🧑‍🌾";
  if (level >= 5) {
    title = "เจ้าแห่งภารกิจ";
    avatar = "👑";
  } else if (level >= 3) {
    title = "นักรบผู้มุ่งมั่น";
    avatar = "🛡️";
  } else if (level >= 2) {
    title = "นักผจญภัยฝึกหัด";
    avatar = "⚔️";
  }
  document.querySelector("#titleText").textContent = title;
  document.querySelector("#avatar").textContent = avatar;

  showReward("#reward1", level, 2, "ดาบไม้ / นักผจญภัยฝึกหัด");
  showReward("#reward2", level, 3, "โล่เหล็ก / นักรบผู้มุ่งมั่น");
  showReward("#reward3", level, 5, "มงกุฎทอง / เจ้าแห่งภารกิจ");
}

function showReward(id, level, required, reward) {
  const item = document.querySelector(id);
  if (level >= required) {
    item.textContent = "✅ ปลดล็อกแล้ว — " + reward;
    item.classList.add("unlocked");
  } else {
    item.textContent = "🔒 Level " + required + " — " + reward;
    item.classList.remove("unlocked");
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
  renderList();
  renderStats();
}

searchInput.addEventListener("input", renderList);
filterSelect.addEventListener("change", renderList);

renderList();
renderStats();
