const currentBox = document.getElementById("current");
const table = document.getElementById("readingsTable");
const fetchBtn = document.getElementById("fetchNow");
const message = document.getElementById("message");

const formatDate = (d) => new Date(d).toLocaleString();

// 1. Mesure actuelle
async function loadCurrent() {
  try {
    const res = await fetch("/api/readings/current");
    if (!res.ok) {
      currentBox.textContent = "No reading yet. Click Fetch Now.";
      return;
    }
    const r = await res.json();
    currentBox.innerHTML = `
      <div><div class="value">${r.temperature} °C</div><div class="label">Temperature</div></div>
      <div><div class="value">${r.humidity} %</div><div class="label">Humidity</div></div>
      <div><div class="label">Last update</div>${formatDate(r.timestamp)}</div>`;
  } catch (err) {
    currentBox.textContent = "Server unreachable.";
  }
}

// 2. Mesures des dernières 24 h
async function loadLast24() {
  try {
    const res = await fetch("/api/readings/last24");
    const readings = await res.json();
    table.innerHTML = "";

    if (readings.length === 0) {
      table.innerHTML = '<tr><td colspan="3">No readings in the last 24 hours.</td></tr>';
      return;
    }

    readings.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${formatDate(r.timestamp)}</td>
        <td>${r.temperature}</td>
        <td>${r.humidity}</td>`;
      table.appendChild(tr);
    });
  } catch (err) {
    table.innerHTML = '<tr><td colspan="3">Could not load readings.</td></tr>';
  }
}

// 3. Bouton Fetch Now
fetchBtn.addEventListener("click", async () => {
  message.textContent = "";
  fetchBtn.disabled = true;
  fetchBtn.textContent = "Fetching...";

  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) {
      const err = await res.json();
      message.textContent = "Error: " + err.error;
    } else {
      await refresh();
    }
  } catch (err) {
    message.textContent = "Error: server unreachable.";
  }

  fetchBtn.disabled = false;
  fetchBtn.textContent = "Fetch Now";
});

async function refresh() {
  await loadCurrent();
  await loadLast24();
}

refresh();