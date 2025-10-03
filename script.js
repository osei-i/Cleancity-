
const facts = [
  "Recycling one aluminum can saves enough energy to power a TV for 3 hours.",
  "Plastic bottles can take up to 450 years to decompose.",
  "Glass can be recycled endlessly without losing quality.",
  "Recycling just one ton of plastic saves 1,000–2,000 gallons of gasoline.",
  "Food waste makes up almost 24% of all landfill waste in the U.S.",
  "Recycling steel saves 60% of the energy needed to make it from raw materials."
];

const factDisplay = document.getElementById("fact-display");
const factButton = document.getElementById("fact-button");

function showFact() {
  const randomIndex = Math.floor(Math.random() * facts.length);
  factDisplay.textContent = facts[randomIndex];
}

if (factButton) {
  factButton.addEventListener("click", showFact);
}




// Recycling Tracker

const form = document.getElementById("recycleForm");
const logsTableBody = document.querySelector("#logsTable tbody");
const categoryInput = document.getElementById("category");
const quantityInput = document.getElementById("quantity");
const emptyMsg = document.getElementById("emptyMsg");
const searchInput = document.getElementById("searchInput");

let logs = JSON.parse(localStorage.getItem("recycleLogs")) || [];

let chart;

function updateChart() {
  const totals = {};
  logs.forEach(log => {
    totals[log.category] = (totals[log.category] || 0) + log.quantity;
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (chart) chart.destroy();

  const ctx = document.getElementById("recycleChart");
  if (ctx) {
    chart = new Chart(ctx, {
      type: "pie",
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: ["#4caf50", "#ff9800", "#2196f3", "#9c27b0", "#ffc107"],
          borderColor: "#fff",
          borderWidth: 2
        }]
      },
      options: {
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: ctx => `${ctx.label}: ${ctx.raw}`
            }
          }
        }
      }
    });
  }

 
  // Achievement badges

  const badgeArea = document.getElementById("badgeArea");
  if (badgeArea) {
    badgeArea.innerHTML = ""; // clear old badges
    for (let category in totals) {
      if (totals[category] > 10) {
        const badge = document.createElement("div");
        badge.className = "alert alert-success fw-bold mt-2";
        badge.innerHTML = `🏅 Recycler Badge: You recycled more than 10 ${category}!`;
        badgeArea.appendChild(badge);
      }
    }
  }
}

function saveLogs() {
  localStorage.setItem("recycleLogs", JSON.stringify(logs));
}

function renderLogs(filter = "") {
  if (!logsTableBody) return;

  logsTableBody.innerHTML = "";
  let filteredLogs = logs.filter(log =>
    log.category.toLowerCase().includes(filter.toLowerCase())
  );

  if (filteredLogs.length === 0) {
    emptyMsg.style.display = "block";
  } else {
    emptyMsg.style.display = "none";
    filteredLogs.forEach((log, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${log.category}</td>
        <td>${log.quantity}</td>
        <td>
          <button class="btn btn-sm btn-warning edit">Edit</button>
          <button class="btn btn-sm btn-danger delete">Delete</button>
        </td>
      `;

      // Edit
      row.querySelector(".edit").addEventListener("click", () => {
        const newQuantity = prompt("Enter new quantity:", log.quantity);
        if (newQuantity !== null && !isNaN(newQuantity) && newQuantity > 0) {
          logs[index].quantity = parseInt(newQuantity);
          saveLogs();
          renderLogs(filter);
          updateChart();
        }
      });

      // Delete
      row.querySelector(".delete").addEventListener("click", () => {
        logs.splice(index, 1);
        saveLogs();
        renderLogs(filter);
        updateChart();
      });

      logsTableBody.appendChild(row);
    });
  }
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = categoryInput.value;
    const quantity = parseInt(quantityInput.value);
    const existingCategory = logs.find(log => log.category === category);
    
    if (existingCategory) {
      existingCategory.quantity += quantity
     } else{
        logs.push ({category, quantity});
     }

    saveLogs();
    renderLogs();
    updateChart();

    form.reset();
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      renderLogs(e.target.value);
    });
  }

  renderLogs();
  updateChart();
}



// =========================
// Pledges
// =========================

const pledgeForm = document.getElementById("pledgeForm");
const pledgeInput = document.getElementById("pledgeInput");
const pledgeList = document.getElementById("pledgeList");
const pledgeCount = document.getElementById("pledgeCount");
const emptyPledgeMsg = document.getElementById("emptyPledgeMsg");

let pledges = JSON.parse(localStorage.getItem("pledges")) || [];

function savePledges() {
  localStorage.setItem("pledges", JSON.stringify(pledges));
}

function renderPledges() {
  if (!pledgeList) return;

  pledgeList.innerHTML = "";
  
  if (pledges.length === 0) {
    emptyPledgeMsg.style.display = "block";
  } else {
    emptyPledgeMsg.style.display = "none";

    pledges.forEach((pledge, index) => {
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center";
      li.textContent = pledge;

      // Create delete button
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "btn btn-sm btn-outline-danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.onclick = () => {
        pledges.splice(index, 1); // Remove pledge
        savePledges();
        renderPledges(); 
      };

      li.appendChild(deleteBtn);
      pledgeList.appendChild(li);
    });
  }

  pledgeCount.textContent = pledges.length;
}

if (pledgeForm) {
  pledgeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pledge = pledgeInput.value.trim();
    if (pledge) {
      pledges.push(pledge);
      savePledges();
      renderPledges();
      pledgeForm.reset();
    }
  });

  renderPledges();
}
