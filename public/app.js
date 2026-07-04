const userList = document.querySelector("#userList");
const availableCount = document.querySelector("#availableCount");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const filterButtons = document.querySelectorAll(".filter-button");

let users = [];
let activeFilter = "all";

async function fetchUsers() {
  const response = await fetch("/api/users");
  if (!response.ok) {
    throw new Error("Unable to load users.");
  }
  users = await response.json();
  renderUsers();
}

function getFilteredUsers() {
  const query = searchInput.value.trim().toLowerCase();

  return users.filter(user => {
    const matchesQuery = [user.name, user.role, user.department]
      .join(" ")
      .toLowerCase()
      .includes(query);

    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "available" && user.available) ||
      (activeFilter === "busy" && !user.available);

    return matchesQuery && matchesFilter;
  });
}

function renderUsers() {
  const filteredUsers = getFilteredUsers();
  const availableTotal = users.filter(user => user.available).length;
  availableCount.textContent = availableTotal;
  emptyState.hidden = filteredUsers.length > 0;

  userList.innerHTML = filteredUsers.map(user => {
    const statusClass = user.available ? "available" : "busy";
    const statusText = user.available ? "AVAILABLE" : "BUSY";
    const toggleLabel = user.available
      ? `Mark ${user.name} as busy`
      : `Mark ${user.name} as available`;

    return `
      <article class="user-row" data-user-id="${user.id}">
        <div>
          <p class="member-name">${escapeHtml(user.name)}</p>
          <span class="member-role">${escapeHtml(user.role)}</span>
        </div>
        <span class="department">${escapeHtml(user.department)}</span>
        <span class="status-badge ${statusClass}">${statusText}</span>
        <button
          class="toggle ${user.available ? "on" : ""}"
          type="button"
          aria-label="${toggleLabel}"
          aria-pressed="${user.available}"
          title="${toggleLabel}"
        ></button>
      </article>
    `;
  }).join("");
}

async function updateAvailability(userId, available, button) {
  button.disabled = true;

  try {
    const response = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available })
    });

    if (!response.ok) {
      throw new Error("Update failed.");
    }

    const updatedUser = await response.json();
    users = users.map(user => user.id === updatedUser.id ? updatedUser : user);
    renderUsers();
  } catch (error) {
    alert("Could not update availability. Please try again.");
    button.disabled = false;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

userList.addEventListener("click", event => {
  const button = event.target.closest(".toggle");
  if (!button) return;

  const row = button.closest(".user-row");
  const userId = Number(row.dataset.userId);
  const user = users.find(item => item.id === userId);

  if (user) {
    updateAvailability(userId, !user.available, button);
  }
});

searchInput.addEventListener("input", renderUsers);

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderUsers();
  });
});

fetchUsers().catch(() => {
  userList.innerHTML = "";
  emptyState.hidden = false;
  emptyState.textContent = "Unable to load team data. Start the Node server and refresh.";
});
