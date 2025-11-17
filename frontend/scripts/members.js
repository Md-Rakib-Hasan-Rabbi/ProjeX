// members.js - Team Members Management

const API_URL = "http://127.0.0.1:8000/api";
let allMembers = [];
let isProjectAdmin = false;

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  const authToken = localStorage.getItem("authToken");
  if (!authToken) {
    window.location.href = "login.html";
    return;
  }

  updateProjectName();
  loadMembers();
  setupEventListeners();
  checkAdmin();
});

// Update project name in header
function updateProjectName() {
  const projectName = localStorage.getItem("selectedProjectName");
  const projectNameElement = document.getElementById("project-name");

  if (projectNameElement && projectName) {
    projectNameElement.textContent = projectName;
  }
}

// Setup event listeners
function setupEventListeners() {
  // Add member button
  document.getElementById("add-member-btn").addEventListener("click", () => {
    const modal = document.getElementById("add-member-modal");
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  });

  // Close modal buttons
  document.querySelectorAll(".close-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("add-member-modal");
      modal.classList.add("hidden");
      modal.style.display = "none";
    });
  });

  // Close modal when clicking outside
  document.getElementById("add-member-modal").addEventListener("click", (e) => {
    if (e.target.id === "add-member-modal") {
      const modal = document.getElementById("add-member-modal");
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  });

  // Add member form
  document
    .getElementById("add-member-form")
    .addEventListener("submit", handleAddMember);

  // Search
  document
    .getElementById("search-members")
    .addEventListener("input", filterMembers);

  // Filters
  document
    .getElementById("role-filter")
    .addEventListener("change", filterMembers);
  document.getElementById("sort-by").addEventListener("change", sortMembers);

  // Rate modal handlers
  document.querySelectorAll(".rate-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("rate-member-modal");
      modal.classList.add("hidden");
      modal.style.display = "none";
    });
  });

  // Close rate modal when clicking outside
  const rateModal = document.getElementById("rate-member-modal");
  if (rateModal) {
    rateModal.addEventListener("click", (e) => {
      if (e.target.id === "rate-member-modal") {
        rateModal.classList.add("hidden");
        rateModal.style.display = "none";
      }
    });
  }

  const rateForm = document.getElementById("rate-member-form");
  if (rateForm) {
    rateForm.addEventListener("submit", submitRating);
  }

  // Member details modal handlers
  document.querySelectorAll(".details-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById("member-details-modal");
      modal.classList.add("hidden");
      modal.style.display = "none";
    });
  });

  // Close details modal when clicking outside
  const detailsModal = document.getElementById("member-details-modal");
  if (detailsModal) {
    detailsModal.addEventListener("click", (e) => {
      if (e.target.id === "member-details-modal") {
        detailsModal.classList.add("hidden");
        detailsModal.style.display = "none";
      }
    });
  }
}

// Load all members
async function loadMembers() {
  const authToken = localStorage.getItem("authToken");
  const projectId = localStorage.getItem("selectedProjectId");

  // Check if project is selected
  if (!projectId) {
    const grid = document.getElementById("members-grid");
    grid.innerHTML = `
            <div class="col-span-2 text-center py-12 text-gray-500">
                <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
                <p class="text-lg font-medium">No Project Selected</p>
                <p class="text-sm mt-2">Please select a project from the dashboard first.</p>
                <a href="index.html" class="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    Go to Dashboard
                </a>
            </div>
        `;
    return;
  }

  try {
    // Fetch project members and tasks in parallel
    const [membersResponse, tasksResponse] = await Promise.all([
      fetch(`${API_URL}/projects/${projectId}/members/`, {
        headers: {
          Authorization: `Token ${authToken}`,
          "Content-Type": "application/json",
        },
      }),
      fetch(`${API_URL}/projects/${projectId}/tasks/`, {
        headers: {
          Authorization: `Token ${authToken}`,
          "Content-Type": "application/json",
        },
      }),
    ]);

    if (!membersResponse.ok) throw new Error("Failed to load project members");
    if (!tasksResponse.ok) throw new Error("Failed to load project tasks");

    const members = await membersResponse.json();
    const tasks = await tasksResponse.json();

    // Calculate real task statistics for each member (now using completed_at for on-time delivery)
    const today = new Date();
    allMembers = members.map((member) => {
      const username = member.user.username;

      // Filter tasks assigned to this member
      const memberTasks = tasks.filter(
        (task) => task.assignees && task.assignees.includes(username)
      );

      // Count completed tasks (status = "Done")
      const completedTasks = memberTasks.filter(
        (task) => task.status === "Done"
      ).length;

      // On-time delivery: tasks with a due_date; on time if:
      // - status Done and completed_at <= due_date (end-of-day)
      // Overdue open tasks count against numerator but stay in denominator.
      const tasksWithDueDate = memberTasks.filter((task) => task.due_date);
      let onTimeCount = 0;
      tasksWithDueDate.forEach((task) => {
        if (task.status === "Done") {
          if (task.completed_at) {
            const due = new Date(task.due_date + "T23:59:59");
            const completed = new Date(task.completed_at);
            if (completed <= due) onTimeCount++; // on time
          } else {
            // If completed_at missing (legacy), assume on time (or decide to skip)
            onTimeCount++;
          }
        }
      });
      const onTimePercentage =
        tasksWithDueDate.length > 0
          ? Math.round((onTimeCount / tasksWithDueDate.length) * 100)
          : 0; // No due-date tasks => 0 or display N/A in UI later

      // Rating: use backend average if available; else compute a neutral placeholder
      let ratingVal;
      if (typeof member.avg_rating === "number" && !isNaN(member.avg_rating)) {
        ratingVal = member.avg_rating;
      } else {
        const completionRate =
          memberTasks.length > 0 ? completedTasks / memberTasks.length : 0;
        ratingVal = 3.5 + completionRate * 1.5 + (onTimePercentage / 100) * 0.5;
      }

      return {
        memberId: member.id,
        ...member.user,
        projectRole: member.role,
        rating: Math.min(
          5.0,
          parseFloat(ratingVal).toFixed
            ? parseFloat(ratingVal).toFixed(1)
            : ratingVal.toFixed(1)
        ), // Cap at 5.0
        onTimePercentage: onTimePercentage,
        completedTasks: completedTasks,
        totalTasks: memberTasks.length,
        role: member.role === "Admin" ? "Admin" : getRandomRole(),
      };
    });

    displayMembers(allMembers);
    updateInsights();
    updatePerformanceLeaders();
  } catch (error) {
    console.error("Error loading members:", error);
    const grid = document.getElementById("members-grid");
    grid.innerHTML = `
            <div class="col-span-2 text-center py-12 text-red-500">
                <svg class="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <p class="text-lg font-medium">Error Loading Members</p>
                <p class="text-sm mt-2 text-gray-600">${error.message}</p>
                <button onclick="loadMembers()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    Retry
                </button>
            </div>
        `;
  }
}

async function checkAdmin() {
  const projectId = localStorage.getItem("selectedProjectId");
  const token = localStorage.getItem("authToken");
  if (!projectId || !token) return;
  try {
    const res = await fetch(`${API_URL}/projects/${projectId}/check-admin/`, {
      headers: { Authorization: `Token ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      isProjectAdmin = !!data.is_admin;
      // If members already loaded, re-render to show/hide Rate buttons
      if (allMembers.length > 0) {
        displayMembers(allMembers);
      }
    }
  } catch (e) {
    console.warn("Admin check failed", e);
  }
}

// Get random role for demo
function getRandomRole() {
  const roles = ["Developer", "Designer", "Member"];
  return roles[Math.floor(Math.random() * roles.length)];
}

// Display members in grid
function displayMembers(members) {
  const grid = document.getElementById("members-grid");
  grid.innerHTML = "";

  if (members.length === 0) {
    grid.innerHTML = `
            <div class="col-span-2 text-center py-12 text-gray-500">
                <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                <p class="text-lg font-medium">No members found</p>
            </div>
        `;
    return;
  }

  members.forEach((member) => {
    const card = createMemberCard(member);
    grid.appendChild(card);
  });
}

// Create member card
function createMemberCard(member) {
  const card = document.createElement("div");
  card.className =
    "bg-white rounded-lg shadow-sm p-5 hover:shadow-md transition-shadow border border-gray-200";

  const roleColor = getRoleColor(member.role);
  const initials = getInitials(member.username);

  card.innerHTML = `
        <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-lg ${roleColor} flex items-center justify-center text-white font-semibold text-sm">
                    ${initials}
                </div>
                <div>
                    <h3 class="font-semibold text-gray-900 text-base">${
                      member.username
                    }</h3>
                    <p class="text-sm text-gray-600 mt-0.5">${member.role}</p>
                </div>
            </div>
            <div class="flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-md border border-gray-200">
                <svg class="w-4 h-4 fill-current text-amber-500" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                </svg>
                <span class="font-semibold text-gray-900 text-sm">${
                  member.rating
                }</span>
                ${
                  isProjectAdmin
                    ? `<button class="text-blue-600 text-xs font-medium underline ml-1 hover:text-blue-700" data-rate="${member.username}">Rate</button>`
                    : ""
                }
            </div>
        </div>

        <div class="grid grid-cols-2 gap-3 mb-4">
            <div class="bg-gray-50 rounded-lg p-3 border border-gray-200 ${
              member.totalTasks === 0 ? "opacity-60" : ""
            }">
                <div class="text-2xl font-bold text-gray-900 mb-1">${
                  member.totalTasks > 0 ? member.onTimePercentage + "%" : "N/A"
                }</div>
                <div class="text-xs font-medium text-gray-600">On-time Delivery</div>
            </div>
            <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div class="text-2xl font-bold text-gray-900 mb-1">${
                  member.completedTasks
                }/${member.totalTasks}</div>
                <div class="text-xs font-medium text-gray-600">Tasks Completed</div>
            </div>
        </div>
        
        ${
          member.totalTasks > 0
            ? `
        <div>
            <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-medium text-gray-600">Progress</span>
                <span class="text-xs font-semibold text-gray-900">${Math.round(
                  (member.completedTasks / member.totalTasks) * 100
                )}%</span>
            </div>
            <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div class="h-full bg-blue-600 rounded-full transition-all duration-500" style="width: ${
                  (member.completedTasks / member.totalTasks) * 100
                }%"></div>
            </div>
        </div>
        <br>
        `
            : ""
        }
        
        ${
          member.totalTasks === 0
            ? `
            <div class="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-xl flex items-center gap-3 shadow-sm">
                <div class="p-2 bg-yellow-200 rounded-lg">
                    <svg class="w-5 h-5 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                </div>
                <span class="text-sm font-semibold text-yellow-800">No tasks assigned yet</span>
            </div>
            `
            : member.completedTasks === member.totalTasks &&
              member.totalTasks > 0
            ? `
            <div class="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl flex items-center gap-3 shadow-sm animate-pulse">
                <div class="p-2 bg-green-200 rounded-lg">
                    <svg class="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                </div>
                <span class="text-sm font-semibold text-green-800">All tasks completed! 🎉</span>
            </div>
            `
            : ""
        }

            <div class="flex items-center gap-3 mb-6 p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors duration-200">
                <div class="p-2 bg-white rounded-lg shadow-sm">
                    <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                </div>
                <p class="text-sm text-gray-700 truncate font-medium">${
                  member.email || "No email provided"
                }</p>
            </div>

            <button onclick="viewMemberDetails('${
              member.username
            }')" class="w-full bg-blue-600 text-white text-sm font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                <span>View Profile</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                </svg>
            </button>
        </div>
    `;

  return card;
}

// Delegate click for Rate buttons
document.addEventListener("click", (e) => {
  const target = e.target;
  if (target && target.matches("button[data-rate]")) {
    const username = target.getAttribute("data-rate");
    const m = allMembers.find((x) => x.username === username);
    if (!m) return;
    openRateModal(m);
  }
});

function openRateModal(member) {
  document.getElementById("rate-member-id").value =
    member.memberId || member.username;
  document.getElementById("rate-member-name").textContent = member.username;
  document.getElementById("rate-score").value = "";
  document.getElementById("rate-comment").value = "";
  const modal = document.getElementById("rate-member-modal");
  modal.classList.remove("hidden");
  modal.style.display = "flex";
}

async function submitRating(e) {
  e.preventDefault();
  const token = localStorage.getItem("authToken");
  const projectId = localStorage.getItem("selectedProjectId");
  const username = document.getElementById("rate-member-name").textContent;
  const score = parseInt(document.getElementById("rate-score").value, 10);
  const comment = document.getElementById("rate-comment").value.trim();

  // Find member object to get member id
  const m = allMembers.find((x) => x.username === username);
  if (!m || !m.memberId) {
    alert("Could not resolve member id.");
    return;
  }
  try {
    const res = await fetch(
      `${API_URL}/projects/${projectId}/members/${m.memberId}/ratings/`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ score, comment }),
      }
    );
    if (!res.ok) {
      if (res.status === 403)
        throw new Error("Only project admins can rate members.");
      const err = await res.json();
      throw new Error(err.detail || "Failed to submit rating");
    }
    const modal = document.getElementById("rate-member-modal");
    modal.classList.add("hidden");
    modal.style.display = "none";
    // Re-fetch members to get fresh server averages so all views are consistent
    await loadMembers();
    alert("Rating submitted");
  } catch (error) {
    alert(error.message);
  }
}

// Get role color gradient
function getRoleColor(role) {
  const colors = {
    Admin: "bg-purple-600",
    Developer: "bg-blue-600",
    Designer: "bg-amber-600",
    Member: "bg-green-600",
  };
  return colors[role] || "bg-gray-600";
}

// Get role gradient for backgrounds
function getRoleGradient(role) {
  const gradients = {
    Admin: "from-purple-500 to-indigo-600",
    Developer: "from-blue-500 to-cyan-600",
    Designer: "from-yellow-500 to-orange-600",
    Member: "from-green-500 to-emerald-600",
  };
  return gradients[role] || "from-gray-500 to-slate-600";
}

// Get initials
function getInitials(name) {
  if (!name) return "??";
  const parts = name.split(" ");
  if (parts.length === 1) return name.substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Update insights
function updateInsights() {
  // Average rating
  const avgRating = (
    allMembers.reduce((sum, m) => sum + parseFloat(m.rating), 0) /
    allMembers.length
  ).toFixed(1);
  document.getElementById("avg-rating").textContent = avgRating;

  // On-time rate
  const avgOnTime = Math.floor(
    allMembers.reduce((sum, m) => sum + m.onTimePercentage, 0) /
      allMembers.length
  );
  document.getElementById("ontime-rate").textContent = avgOnTime + "%";

  // Active members
  document.getElementById("active-members").textContent = allMembers.length;

  // Tasks this month
  const totalTasks = allMembers.reduce((sum, m) => sum + m.completedTasks, 0);
  document.getElementById("tasks-month").textContent = totalTasks;

  // Role distribution
  const roleCount = {
    Developer: 0,
    Designer: 0,
    Admin: 0,
    Member: 0,
  };

  allMembers.forEach((m) => {
    if (roleCount.hasOwnProperty(m.role)) {
      roleCount[m.role]++;
    }
  });

  document.getElementById("dev-count").textContent = roleCount.Developer;
  document.getElementById("designer-count").textContent = roleCount.Designer;
  document.getElementById("admin-count").textContent = roleCount.Admin;
  document.getElementById("member-count").textContent = roleCount.Member;
}

// Update performance leaders
function updatePerformanceLeaders() {
  const leaders = [...allMembers]
    .sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))
    .slice(0, 3);

  const container = document.getElementById("performance-leaders");
  container.innerHTML = "";

  const medals = ["#1", "#2", "#3"];
  const rankColors = ["bg-amber-100", "bg-gray-100", "bg-orange-100"];
  const rankTextColors = ["text-amber-700", "text-gray-700", "text-orange-700"];

  leaders.forEach((leader, index) => {
    const leaderDiv = document.createElement("div");
    leaderDiv.className =
      "flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors";

    const initials = getInitials(leader.username);
    const roleColor = getRoleColor(leader.role);

    leaderDiv.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 ${rankColors[index]} rounded flex items-center justify-center">
                        <span class="text-xs font-bold ${rankTextColors[index]}">${medals[index]}</span>
                    </div>
                    <div class="w-10 h-10 rounded-lg ${roleColor} flex items-center justify-center text-white font-semibold text-xs">
                        ${initials}
                    </div>
                </div>
                <div>
                    <div class="font-semibold text-gray-900 text-sm">${leader.username}</div>
                    <div class="text-xs text-gray-600 mt-0.5">${leader.role}</div>
                </div>
            </div>
            <div class="text-right">
                <div class="flex items-center gap-1 mb-0.5">
                    <svg class="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                    <span class="font-bold text-base text-gray-900">${leader.rating}</span>
                </div>
                <div class="text-xs text-gray-600">${leader.onTimePercentage}% on-time</div>
            </div>
        `;

    container.appendChild(leaderDiv);
  });
}

// Filter members
function filterMembers() {
  const searchTerm = document
    .getElementById("search-members")
    .value.toLowerCase();
  const roleFilter = document.getElementById("role-filter").value;

  let filtered = allMembers.filter((member) => {
    const matchesSearch =
      member.username.toLowerCase().includes(searchTerm) ||
      (member.email && member.email.toLowerCase().includes(searchTerm));
    const matchesRole = roleFilter === "all" || member.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  displayMembers(filtered);
}

// Sort members
function sortMembers() {
  const sortBy = document.getElementById("sort-by").value;

  let sorted = [...allMembers];

  switch (sortBy) {
    case "name":
      sorted.sort((a, b) => a.username.localeCompare(b.username));
      break;
    case "rating":
      sorted.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
      break;
    case "performance":
      sorted.sort((a, b) => b.onTimePercentage - a.onTimePercentage);
      break;
  }

  displayMembers(sorted);
}

// Handle add member
async function handleAddMember(e) {
  e.preventDefault();

  const username = document.getElementById("member-username").value;
  const role = document.getElementById("member-role").value;
  const projectId = localStorage.getItem("selectedProjectId");

  if (!projectId) {
    alert("No project selected. Please select a project first.");
    return;
  }

  try {
    const authToken = localStorage.getItem("authToken");

    // Add existing user to the project with selected role
    const response = await fetch(`${API_URL}/projects/${projectId}/members/`, {
      method: "POST",
      headers: {
        Authorization: `Token ${authToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: username,
        role: role,
      }),
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error(
          "You don't have permission to add members. Only project admins can add members."
        );
      }
      const error = await response.json();
      throw new Error(
        error.non_field_errors?.[0] ||
          error.username?.[0] ||
          "Failed to add member"
      );
    }

    alert(`${username} has been added to the project successfully!`);
    const modal = document.getElementById("add-member-modal");
    modal.classList.add("hidden");
    modal.style.display = "none";
    document.getElementById("add-member-form").reset();
    loadMembers();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// View member details
async function viewMemberDetails(username) {
  const member = allMembers.find((m) => m.username === username);
  if (!member) {
    alert("Member not found");
    return;
  }

  // Populate member info
  document.getElementById("details-username").textContent = member.username;
  document.getElementById("details-email").textContent =
    member.email || "No email provided";
  document.getElementById("details-role").textContent = member.role;
  document.getElementById("details-rating").textContent = member.rating;

  // Set avatar initials and color
  const initials = getInitials(member.username);
  const roleColor = getRoleColor(member.role).replace("bg-", "");
  const avatarDiv = document.getElementById("details-avatar");
  avatarDiv.textContent = initials;
  avatarDiv.className = `w-16 h-16 rounded-xl ${getRoleColor(
    member.role
  )} flex items-center justify-center text-white font-bold text-xl`;

  // Set stats
  document.getElementById("details-total-tasks").textContent =
    member.totalTasks;
  document.getElementById("details-completed-tasks").textContent =
    member.completedTasks;
  document.getElementById("details-ontime").textContent =
    member.totalTasks > 0 ? member.onTimePercentage + "%" : "N/A";

  // Load and display tasks
  await loadMemberTasks(username);

  // Show modal
  const modal = document.getElementById("member-details-modal");
  modal.classList.remove("hidden");
  modal.style.display = "flex";
}

// Load member tasks for details view
async function loadMemberTasks(username) {
  const authToken = localStorage.getItem("authToken");
  const projectId = localStorage.getItem("selectedProjectId");
  const taskListDiv = document.getElementById("details-task-list");

  try {
    const response = await fetch(`${API_URL}/projects/${projectId}/tasks/`, {
      headers: {
        Authorization: `Token ${authToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) throw new Error("Failed to load tasks");

    const allTasks = await response.json();
    const memberTasks = allTasks.filter(
      (task) => task.assignees && task.assignees.includes(username)
    );

    if (memberTasks.length === 0) {
      taskListDiv.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <svg class="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <p class="font-medium">No tasks assigned yet</p>
        </div>
      `;
      return;
    }

    taskListDiv.innerHTML = "";
    memberTasks.forEach((task) => {
      const taskDiv = document.createElement("div");
      const statusColors = {
        Todo: "bg-gray-100 text-gray-700 border-gray-300",
        "In Progress": "bg-blue-100 text-blue-700 border-blue-300",
        Done: "bg-green-100 text-green-700 border-green-300",
      };
      const statusColor =
        statusColors[task.status] ||
        "bg-gray-100 text-gray-700 border-gray-300";

      const priorityColors = {
        Low: "text-gray-600",
        Medium: "text-amber-600",
        High: "text-red-600",
      };
      const priorityColor = priorityColors[task.priority] || "text-gray-600";

      taskDiv.className =
        "p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all";
      taskDiv.innerHTML = `
        <div class="flex items-start justify-between mb-2">
          <h5 class="font-semibold text-gray-900 text-sm flex-1">${
            task.title
          }</h5>
          <span class="px-2 py-1 ${statusColor} text-xs font-semibold rounded-md border ml-2">${
        task.status
      }</span>
        </div>
        ${
          task.description
            ? `<p class="text-xs text-gray-600 mb-2 line-clamp-2">${task.description}</p>`
            : ""
        }
        <div class="flex items-center justify-between text-xs">
          <div class="flex items-center gap-3">
            ${
              task.priority
                ? `<span class="${priorityColor} font-medium">● ${task.priority}</span>`
                : ""
            }
            ${
              task.due_date
                ? `<span class="text-gray-500">Due: ${new Date(
                    task.due_date
                  ).toLocaleDateString()}</span>`
                : ""
            }
          </div>
        </div>
      `;
      taskListDiv.appendChild(taskDiv);
    });
  } catch (error) {
    console.error("Error loading member tasks:", error);
    taskListDiv.innerHTML = `
      <div class="text-center py-8 text-red-500">
        <p class="font-medium">Error loading tasks</p>
        <p class="text-sm text-gray-600 mt-1">${error.message}</p>
      </div>
    `;
  }
}
