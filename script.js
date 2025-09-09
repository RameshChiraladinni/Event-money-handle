let items = [];
let history = [];

const itemNameInput = document.getElementById("itemName");
const itemAmountInput = document.getElementById("itemAmount");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("searchInput");
const totalAmountElem = document.querySelector("#totalAmount span:last-child");
const tableBody = document.getElementById("itemsTableBody");

const showHistoryBtn = document.getElementById("showHistoryBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const saveDataBtn = document.getElementById("saveDataBtn");
const restoreDataBtn = document.getElementById("restoreDataBtn");
const exportExcelBtn = document.getElementById("exportExcelBtn");
const noteBtn = document.getElementById("noteBtn");

// Render table
function renderTable(filteredItems = null) {
  const data = filteredItems || items;
  tableBody.innerHTML = "";
  data.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${item.name}</td>
      <td>₹${item.amount.toFixed(2)}</td>
      <td>
        <button class="delete-btn" data-index="${index}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
  updateTotal(data);
}

function updateTotal(data) {
  const total = data.reduce((acc, item) => acc + item.amount, 0);
  totalAmountElem.textContent = `₹${total.toFixed(2)}`;
}

// Add item
function addItem() {
  const name = itemNameInput.value.trim();
  const amount = parseFloat(itemAmountInput.value);
  if (!name) {
    alert("Please enter an item name.");
    return;
  }
  if (isNaN(amount) || amount < 0) {
    alert("Please enter a valid amount.");
    return;
  }
  items.push({ name, amount });
  history.push({ action: "add", item: { name, amount } });
  itemNameInput.value = "";
  itemAmountInput.value = "";
  renderTable();
}

// Delete item
function deleteItem(index) {
  if (index >= 0 && index < items.length) {
    const removed = items.splice(index, 1)[0];
    history.push({ action: "delete", item: removed });
    renderTable();
  }
}

// Event listeners
addBtn.addEventListener("click", addItem);
itemAmountInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addItem();
});

tableBody.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const idx = parseInt(e.target.getAttribute("data-index"), 10);
    deleteItem(idx);
  }
});

searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase();
  if (!searchTerm) {
    renderTable();
    return;
  }
  const filtered = items.filter(item => item.name.toLowerCase().includes(searchTerm));
  renderTable(filtered);
});

showHistoryBtn.addEventListener("click", () => {
  if (history.length === 0) {
    alert("No history available.");
    return;
  }
  let histStr = history.map((h, i) => `${i+1}. ${h.action.toUpperCase()} - ${h.item.name} (₹${h.item.amount.toFixed(2)})`).join("\n");
  alert(histStr);
});

clearHistoryBtn.addEventListener("click", () => {
  if(confirm("Are you sure you want to clear history?")) {
    history = [];
    alert("History cleared.");
  }
});

clearAllBtn.addEventListener("click", () => {
  if(confirm("Are you sure you want to clear all items?")) {
    items = [];
    renderTable();
  }
});

saveDataBtn.addEventListener("click", () => {
  localStorage.setItem("moneyEventItems", JSON.stringify(items));
  localStorage.setItem("moneyEventHistory", JSON.stringify(history));
  alert("Data saved to local storage.");
});

restoreDataBtn.addEventListener("click", () => {
  const savedItems = JSON.parse(localStorage.getItem("moneyEventItems") || "[]");
  const savedHistory = JSON.parse(localStorage.getItem("moneyEventHistory") || "[]");
  items = savedItems;
  history = savedHistory;
  renderTable();
  alert("Data restored from local storage.");
});

exportExcelBtn.addEventListener("click", () => {
  if(items.length === 0) {
    alert("No data to export.");
    return;
  }
  const csvRows = [
    ["S.No", "Item Name", "Amount (₹)"],
    ...items.map((item, idx) => [idx + 1, item.name, item.amount.toFixed(2)])
  ];
  const csvContent = csvRows.map(e => e.join(",")).join("\n");
  const blob = new Blob([csvContent], {type: "text/csv"});
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "money_event_data.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

noteBtn.addEventListener("click", () => {
  alert("Note feature not implemented yet.");
});

// Initial render
renderTable();
