let allContests = [];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function categoryColor(category) {
  let hash = 0;
  for (const ch of category) {
    hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  }
  return `hsl(${hash}, 55%, 40%)`;
}

function shortCategory(category) {
  return category.includes(" - ")
    ? category.split(" - ").slice(1).join(" - ")
    : category;
}

function timeLeft(startTime) {
  const diff = startTime - Date.now();
  if (diff <= 0) return "Started";

  const minutes = Math.floor(diff / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function renderContests() {
  const list = document.getElementById("contest-list");
  list.innerHTML = "";
    if (allContests.length === 0) {
    list.innerHTML = "<p>No upcoming contests match your preferences.</p>";
    return;
  }

  for (const c of allContests) {
    const date = new Date(c.startTime).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    });

    const card = document.createElement("div");
    card.className = "card";
           card.innerHTML = `
      <div class="card-top">
        <div class="badges">
          <span class="badge ${c.platform.toLowerCase()}">${escapeHtml(c.platform)}</span>
          <span class="badge" style="background:${categoryColor(c.category)}">${escapeHtml(shortCategory(c.category))}</span>
        </div>
        <span class="countdown">${timeLeft(c.startTime)}</span>
      </div>
      <h3>${escapeHtml(c.name)}</h3>
      <p class="meta">${date} &middot; ${c.durationMinutes} min</p>
      <a href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer">Open contest</a>
    `;
    list.appendChild(card);
  }
}

function renderCategories(categories, selected) {
  const box = document.getElementById("category-list");
  box.innerHTML = "";

  const groups = {};
  for (const cat of categories) {
    const platform = cat.split(" - ")[0];
    if (!groups[platform]) groups[platform] = [];
    groups[platform].push(cat);
  }

  for (const platform in groups) {
    const group = document.createElement("div");
    group.className = "group";
        group.innerHTML = `<h4>${escapeHtml(platform)}</h4>`;

    for (const cat of groups[platform]) {
      const checked = selected === null || selected.includes(cat);
      const label = document.createElement("label");
            label.innerHTML = `<input type="checkbox" value="${escapeHtml(cat)}" ${checked ? "checked" : ""}> ${escapeHtml(shortCategory(cat))}`;
      group.appendChild(label);
    }
    box.appendChild(group);
  }
}

async function loadPreferences() {
  const catResponse = await fetch("/api/categories");
  const prefResponse = await fetch("/api/preferences");
  const categories = await catResponse.json();
  const prefs = await prefResponse.json();
  renderCategories(categories, prefs.selectedCategories);
}

async function savePreferences() {
  const boxes = document.querySelectorAll("#category-list input:checked");
  const selectedCategories = Array.from(boxes).map(box => box.value);

  await fetch("/api/preferences", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selectedCategories })
  });

  document.getElementById("save-status").textContent = "Saved!";
  setTimeout(() => {
    document.getElementById("save-status").textContent = "";
  }, 2000);

  await loadContests();
}

document.getElementById("save-btn").addEventListener("click", savePreferences);
async function loadContests() {
  const response = await fetch("/api/contests");
  allContests = await response.json();
  renderContests();
}
loadPreferences();
loadContests();
setInterval(renderContests, 60000);