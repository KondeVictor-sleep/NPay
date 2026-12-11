const modal = document.getElementById("cardModal");
const form = document.getElementById("addCardForm");
const toast = document.getElementById("toast");
const cardsGrid = document.getElementById("cardsGrid");
const filter = document.getElementById("transactionFilter");
const transactionsBody = document.getElementById("transactionsBody");
const emptyTransactions = document.getElementById("emptyTransactions");

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(notify.timer);
  notify.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}
function closeModal() { modal.classList.add("hidden"); }
document.getElementById("openAddCard").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });

cardsGrid.addEventListener("click", event => {
  const reveal = event.target.closest("[data-reveal]");
  if (!reveal) return;
  const number = reveal.parentElement.querySelector(".card-number");
  const showing = number.dataset.showing === "true";
  number.textContent = showing ? `•••• •••• •••• ${number.dataset.full.slice(-4)}` : number.dataset.full;
  number.dataset.showing = String(!showing);
  reveal.setAttribute("aria-label", showing ? "Mostrar número do cartão" : "Ocultar número do cartão");
});

filter.addEventListener("change", () => {
  let visible = 0;
  transactionsBody.querySelectorAll("tr").forEach(row => {
    const show = filter.value === "all" || row.dataset.cardId === filter.value;
    row.hidden = !show;
    if (show) visible++;
  });
  emptyTransactions.classList.toggle("hidden", visible > 0);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const last4 = String(data.get("last4")).replace(/\D/g, "");
  if (!/^\d{4}$/.test(last4)) return notify("Informe os 4 últimos números do cartão.");
  const cardId = String(Date.now());
  const type = data.get("type");
  const brand = data.get("brand");
  const name = String(data.get("name")).trim();
  const holder = String(data.get("holder")).trim().toUpperCase();
  const limit = Number(data.get("limit")) || 0;
  const article = document.createElement("article");
  article.className = `payment-card ${brand === "VISA" ? "card-blue" : "card-purple"}`;
  article.dataset.card = cardId;
  article.dataset.last4 = last4;
  article.innerHTML = `
    <div class="flex items-start justify-between"><div><span class="text-xs uppercase tracking-widest text-white/70">NethunsPay</span><p class="mt-1 text-sm text-white/80"></p></div><span class="chip-mark">◉</span></div>
    <div class="mt-8"><p class="text-xs text-white/70">Número do cartão</p><div class="flex items-center justify-between gap-2"><p class="card-number">•••• •••• •••• ${last4}</p><button class="reveal-btn" data-reveal aria-label="Mostrar número do cartão">◉</button></div></div>
    <div class="mt-5 flex items-end justify-between"><div><p class="text-[10px] uppercase text-white/65">Titular</p><p class="text-sm font-semibold card-holder"></p></div><div class="text-right"><p class="text-[10px] uppercase text-white/65">Validade</p><p class="text-sm font-semibold">--/--</p></div><b class="text-xl italic card-brand"></b></div>
    <span class="card-tag"></span>`;
  article.querySelector(".mt-1").textContent = name;
  article.querySelector(".card-number").dataset.full = `**** **** **** ${last4}`;
  article.querySelector(".card-holder").textContent = holder;
  article.querySelector(".card-brand").textContent = brand;
  article.querySelector(".card-tag").textContent = type;
  cardsGrid.appendChild(article);

  if (type === "CRÉDITO") {
    const current = Number(document.getElementById("totalLimit").dataset.value || 8000);
    const next = current + limit;
    document.getElementById("totalLimit").dataset.value = next;
    document.getElementById("totalLimit").textContent = next.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
    const available = Number(document.getElementById("availableLimit").dataset.value || 5154.30) + limit;
    document.getElementById("availableLimit").dataset.value = available;
    document.getElementById("availableLimit").textContent = available.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
  }
  form.reset();
  closeModal();
  notify("Cartão adicionado à demonstração.");
});

document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
