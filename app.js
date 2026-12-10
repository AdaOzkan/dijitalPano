const state = { entries: [], category: "Tümü", query: "" };
const grid = document.querySelector("#word-grid");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const dialog = document.querySelector("#word-dialog");

async function init() {
  try {
    const response = await fetch("./dictionary.json");
    if (!response.ok) throw new Error("Sözlük dosyası yüklenemedi.");
    const data = await response.json();
    state.entries = data.entries;
    document.querySelector(".hero h1").innerHTML = 'Sosyal medyanın<br><em>dilini ayıkla.</em>';
    document.querySelector(".intro").textContent = data.subtitle;
    document.querySelector("#total-count").textContent = data.entries.length;
    document.querySelector("#category-count").textContent = new Set(data.entries.map(x => x.type)).size;
    renderFilters();
    renderEntries();
    renderQuestions(data.discussionQuestions);
  } catch (error) {
    grid.innerHTML = `<p class="empty-state">Sözlük yüklenemedi. index.html dosyasını bir yerel sunucu üzerinden açıp dictionary.json dosyasının aynı klasörde olduğundan emin olun.</p>`;
    document.querySelector("#result-count").textContent = "Veri yüklenemedi";
  }
}

function renderFilters() {
  const categories = ["Tümü", ...new Set(state.entries.map(entry => entry.type))];
  filters.innerHTML = categories.map(category =>
    `<button class="filter ${category === state.category ? "active" : ""}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`
  ).join("");
  filters.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    state.category = button.dataset.category;
    renderFilters();
    renderEntries();
  }));
}

function renderEntries() {
  const query = state.query.toLocaleLowerCase("tr-TR").trim();
  const visible = state.entries.filter(entry => {
    const matchesCategory = state.category === "Tümü" || entry.type === state.category;
    const searchable = [entry.term, entry.meaning, entry.correct, entry.example, entry.note].join(" ").toLocaleLowerCase("tr-TR");
    return matchesCategory && searchable.includes(query);
  });
  document.querySelector("#result-count").textContent = `${visible.length} kelime gösteriliyor`;
  document.querySelector("#empty-state").hidden = visible.length !== 0;
  grid.innerHTML = visible.map(entry => `
    <button class="word-card" data-term="${escapeHTML(entry.term)}">
      <div class="card-top"><span class="tag">${escapeHTML(entry.type)}</span><span class="card-arrow">↗</span></div>
      <div><h3>${escapeHTML(entry.term)}</h3><p>${escapeHTML(entry.correct)}</p></div>
    </button>`).join("");
  grid.querySelectorAll(".word-card").forEach(card => card.addEventListener("click", () => {
    const entry = visible.find(item => item.term === card.dataset.term);
    showEntry(entry);
  }));
}

function showEntry(entry) {
  document.querySelector("#dialog-type").textContent = entry.type;
  document.querySelector("#dialog-term").textContent = entry.term;
  document.querySelector("#dialog-meaning").textContent = entry.meaning;
  document.querySelector("#dialog-correct").textContent = entry.correct;
  document.querySelector("#dialog-example").textContent = entry.example;
  document.querySelector("#dialog-note").textContent = entry.note;
  dialog.showModal();
}
function renderQuestions(questions) {
  document.querySelector("#questions").innerHTML = questions.map((q, i) =>
    `<div class="question"><span>0${i + 1}</span><div>${escapeHTML(q)}</div></div>`
  ).join("");
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
search.addEventListener("input", event => { state.query = event.target.value; renderEntries(); });
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
init();
