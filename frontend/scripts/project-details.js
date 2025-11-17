// Project Details Page Functionality
// Handles displaying project information, members, and tasks with modern UI

const API_URL = "http://127.0.0.1:8000/api";

document.addEventListener("DOMContentLoaded", () => {
  // Check if we are on the project detail page
  if (document.getElementById("project-name-header")) {
    initializeProjectPage();
  }
});

function initializeProjectPage() {
  fetchProjectDetails();
  setupFilterButtons();
  setupProjectModals(); // ensure modals work here
}

// Fetch project details (members + tasks) and render
async function fetchProjectDetails() {
  try {
    const params = new URLSearchParams(window.location.search);
    let projectId = params.get("id");
    // Fallback: use the last selected project from localStorage if URL is missing id
    if (!projectId) {
      const storedId = localStorage.getItem("selectedProjectId");
      if (storedId) {
        projectId = storedId;
        // Keep the URL in sync without reloading
        const url = new URL(window.location.href);
        url.searchParams.set("id", storedId);
        window.history.replaceState({}, "", url.toString());
      } else {
        showProjectError("Missing project id in URL.");
        return;
      }
    }

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      window.location.href = "login.html";
      return;
    }

    const res = await fetch(
      `http://127.0.0.1:8000/api/projects/${projectId}/`,
      {
        headers: { Authorization: `Token ${authToken}` },
      }
    );

    if (!res.ok) {
      if (res.status === 403) {
        showProjectError(
          "You don't have access to this project. Make sure you're a member."
        );
        return;
      }
      if (res.status === 404) {
        showProjectError("Project not found.");
        return;
      }
      const errText = await res.text();
      showProjectError(`Failed to load project. ${errText}`);
      return;
    }

    const project = await res.json();
    // Ensure shapes are present
    project.members = project.members || [];
    project.tasks = project.tasks || [];

    displayProjectDetails(project);
  } catch (e) {
    console.error("fetchProjectDetails failed", e);
    showProjectError(e.message || "Unexpected error while loading project.");
  }
}

// Expose to other scripts (app.js uses this after creating tasks/members)
window.fetchProjectDetails = fetchProjectDetails;

function showProjectError(message) {
  const memberList = document.getElementById("member-list");
  const taskList = document.getElementById("task-list");
  if (memberList) {
    memberList.innerHTML = `
      <div class="col-span-2 text-center py-10 text-red-500">
        <svg class="w-14 h-14 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="font-semibold">Failed to load project</p>
        <p class="text-sm text-gray-600 mt-1">${message}</p>
      </div>`;
  }
  if (taskList) {
    taskList.innerHTML = "";
  }
}

// Add this helper to wire the two modals on the project page
function setupProjectModals() {
  const newTaskBtn = document.getElementById("new-task-btn");
  const taskModal = document.getElementById("new-task-modal");
  const taskCloseBtn = document.querySelector(".task-close");

  const addMemberBtn = document.getElementById("add-member-btn");
  const memberModal = document.getElementById("add-member-modal");
  const memberCloseBtn = document.querySelector(".member-close");

  // Open New Task
  if (newTaskBtn && taskModal) {
    newTaskBtn.addEventListener("click", () => {
      // Populate assignees safely (supports both ids)
      const assigneesSelect =
        document.getElementById("task-assignees") ||
        document.getElementById("task-assignee");
      if (assigneesSelect) {
        assigneesSelect.innerHTML = "";
        (window.currentProjectMembers || []).forEach((m) => {
          const opt = document.createElement("option");
          const username = m.user?.username || m.username || "Unknown";
          opt.value = username;
          opt.textContent = username;
          assigneesSelect.appendChild(opt);
        });
      }
      taskModal.classList.remove("hidden");
      taskModal.style.display = "flex";
    });
  }
  if (taskCloseBtn && taskModal) {
    taskCloseBtn.addEventListener("click", () => {
      taskModal.classList.add("hidden");
      taskModal.style.display = "none";
    });
  }

  // Open Add Member
  if (addMemberBtn && memberModal) {
    addMemberBtn.addEventListener("click", () => {
      memberModal.classList.remove("hidden");
      memberModal.style.display = "flex";
    });
  }
  if (memberCloseBtn && memberModal) {
    memberCloseBtn.addEventListener("click", () => {
      memberModal.classList.add("hidden");
      memberModal.style.display = "none";
    });
  }
}

// Guard missing header element to avoid runtime error
function displayProjectDetails(project) {
  const headerEl = document.getElementById("project-name-header");
  if (headerEl) headerEl.textContent = project.name;

  const sidebarName = document.getElementById("selected-project-name");
  if (sidebarName) sidebarName.textContent = project.name;

  // Store members for New Task modal population
  window.currentProjectMembers = project.members;
  // Store entire project for filters and refreshes
  window.currentProject = project;

  // Update Project Overview Stats
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(
    (task) => task.status === "Done" // Fixed: Database uses "Done" not "Completed"
  ).length;
  const totalMembers = project.members.length;

  // Animate numbers
  animateNumber("total-tasks", 0, totalTasks);
  animateNumber("completed-tasks", 0, completedTasks);
  animateNumber("total-members", 0, totalMembers);

  // Display members and tasks with modern UI
  displayTeamMembers(project.members);
  displayTasks(project.tasks);

  // Initialize chat once per project load if chat container exists and not already initialized
  if (
    document.getElementById("chat-form") &&
    typeof window.initializeChatForProject === "function"
  ) {
    if (
      !window._chatInitializedFor ||
      window._chatInitializedFor !== project.id
    ) {
      window.initializeChatForProject(project.id);
      window._chatInitializedFor = project.id;
    }
  }
}

function displayTeamMembers(members) {
  const memberList = document.getElementById("member-list");
  memberList.innerHTML = ""; // Clear list

  if (members.length === 0) {
    memberList.innerHTML = `
      <div class="col-span-2 text-center py-12 text-gray-500">
        <svg class="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
        </svg>
        <p class="font-medium">No team members yet</p>
        <p class="text-sm mt-1">Add members to start collaborating</p>
      </div>
    `;
    return;
  }

  members.forEach((member, index) => {
    const memberCard = document.createElement("div");
    memberCard.className =
      "member-card group relative bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-400 transition-all duration-200 cursor-pointer";

    const roleColors = {
      Admin: {
        bg: "bg-purple-100",
        text: "text-purple-800",
        border: "border-purple-300",
      },
      Developer: {
        bg: "bg-green-100",
        text: "text-green-800",
        border: "border-green-300",
      },
      Designer: {
        bg: "bg-pink-100",
        text: "text-pink-800",
        border: "border-pink-300",
      },
      Member: {
        bg: "bg-blue-100",
        text: "text-blue-800",
        border: "border-blue-300",
      },
    };

    const roleConfig = roleColors[member.role] || roleColors["Member"];

    // Generate avatar with first letter of username
    // Handle both old format (member.username) and new format (member.user.username)
    const username = member.user?.username || member.username || "Unknown";
    const firstLetter = username.charAt(0).toUpperCase();
    const avatarColors = [
      "from-blue-500 to-blue-600",
      "from-green-500 to-green-600",
      "from-purple-500 to-purple-600",
      "from-pink-500 to-pink-600",
      "from-indigo-500 to-indigo-600",
      "from-red-500 to-red-600",
      "from-yellow-500 to-yellow-600",
      "from-teal-500 to-teal-600",
    ];
    const avatarGradient = avatarColors[index % avatarColors.length];

    memberCard.innerHTML = `
      <div class="flex items-center gap-4">
        <div class="relative">
          <div class="bg-gradient-to-br ${avatarGradient} w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md transition-transform duration-200 group-hover:scale-105">
            ${firstLetter}
          </div>
          <!-- Online status indicator -->
          <div class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
        </div>
        
        <div class="flex-1 min-w-0">
          <h3 class="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-200">
            ${username}
          </h3>
          <div class="flex items-center gap-2 mt-1">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
              roleConfig.bg
            } ${roleConfig.text} ${roleConfig.border}">
              ${getRoleIcon(member.role)} ${member.role}
            </span>
          </div>
        </div>
        
        <!-- Hover arrow -->
        <svg class="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 group-hover:text-blue-600 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </div>
    `;

    // Add click handler to open member details
    memberCard.addEventListener("click", () => {
      viewMemberDetails(username);
    });

    memberList.appendChild(memberCard);
  });
}

function displayTasks(tasks, filter = "all") {
  const taskList = document.getElementById("task-list");
  taskList.innerHTML = ""; // Clear list

  // Filter tasks based on selected filter
  let filteredTasks = tasks;
  if (filter !== "all") {
    const filterMap = {
      pending: "To Do", // Fixed: Database uses "To Do"
      "in-progress": "In Progress",
      completed: "Done", // Fixed: Database uses "Done"
    };
    filteredTasks = tasks.filter((task) => task.status === filterMap[filter]);
  }

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `
      <li class="text-center py-12 text-gray-500">
        <svg class="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
        </svg>
        <p class="font-medium">${
          filter === "all"
            ? "No tasks in this project yet"
            : "No " + filter + " tasks"
        }</p>
        <p class="text-sm mt-1">Create a new task to get started</p>
      </li>
    `;
    return;
  }

  filteredTasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className =
      "task-card relative bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-400 transition-all duration-200 cursor-pointer";

    const statusConfig = {
      "To Do": {
        // Fixed: Match database status
        bg: "bg-yellow-50",
        text: "text-yellow-800",
        border: "border-yellow-300",
        icon: "⏳",
      },
      "In Progress": {
        bg: "bg-blue-50",
        text: "text-blue-800",
        border: "border-blue-300",
        icon: "🔄",
      },
      Done: {
        // Fixed: Match database status
        bg: "bg-green-50",
        text: "text-green-800",
        border: "border-green-300",
        icon: "✓",
      },
      Blocked: {
        bg: "bg-red-50",
        text: "text-red-800",
        border: "border-red-300",
        icon: "🚫",
      },
    };

    const status = statusConfig[task.status] || statusConfig["To Do"]; // Fixed: Default to "To Do"

    // Format due date
    const dueDate = task.due_date
      ? new Date(task.due_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "No due date";

    const isOverdue =
      task.due_date &&
      new Date(task.due_date) < new Date() &&
      task.status !== "Done"; // Fixed: Database uses "Done"

    // Get priority badge if exists
    const priorityConfig = {
      high: {
        bg: "bg-red-100",
        text: "text-red-700",
        icon: "🔴",
        label: "High",
      }, // Fixed: Database uses lowercase
      medium: {
        bg: "bg-orange-100",
        text: "text-orange-700",
        icon: "🟡",
        label: "Medium",
      },
      low: {
        bg: "bg-green-100",
        text: "text-green-700",
        icon: "🟢",
        label: "Low",
      },
    };
    const priority = task.priority ? priorityConfig[task.priority] : null;

    li.innerHTML = `
      <div class="flex items-start justify-between gap-3 mb-3">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-2">
            <h3 class="font-semibold text-gray-900 text-base">
              ${task.title}
            </h3>
            ${
              priority
                ? `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${priority.bg} ${priority.text}">
                ${priority.icon} ${priority.label}
              </span>
            `
                : ""
            }
          </div>
          ${
            task.description
              ? `
            <p class="text-sm text-gray-600 mb-3 line-clamp-2">
              ${task.description}
            </p>
          `
              : ""
          }
        </div>
        
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
          status.bg
        } ${status.text} ${status.border}">
          <span>${status.icon}</span>
          ${task.status}
        </span>
      </div>
      
      <div class="flex items-center gap-6 text-sm text-gray-600">
        <div class="flex items-center gap-2 ${
          isOverdue ? "text-red-600 font-medium" : ""
        }">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <span class="text-xs">${dueDate}${
      isOverdue ? " (Overdue!)" : ""
    }</span>
        </div>
        
        ${
          task.assignees && task.assignees.length > 0
            ? `
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
            <span class="text-xs font-medium">${task.assignees.length} assigned</span>
          </div>
        `
            : ""
        }
      </div>
    `;

    taskList.appendChild(li);
  });
}

function setupFilterButtons() {
  const filterButtons = document.querySelectorAll(".filter-btn");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Remove active class from all buttons
      filterButtons.forEach((btn) => {
        btn.classList.remove("active", "bg-blue-600", "text-white");
        btn.classList.add("bg-gray-100", "text-gray-600");
      });

      // Add active class to clicked button
      button.classList.remove("bg-gray-100", "text-gray-600");
      button.classList.add("active", "bg-blue-600", "text-white");

      // Filter tasks
      const filter = button.getAttribute("data-filter");
      if (window.currentProject) {
        displayTasks(window.currentProject.tasks, filter);
      }
    });
  });
}

function getRoleIcon(role) {
  const icons = {
    Admin: "👑",
    Member: "👤",
    Viewer: "👁️",
  };
  return icons[role] || "👤";
}

// Helper function to animate numbers
function animateNumber(elementId, start, end, duration = 1000) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const range = end - start;
  const increment = range / (duration / 16); // 60fps
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (
      (increment > 0 && current >= end) ||
      (increment < 0 && current <= end)
    ) {
      current = end;
      clearInterval(timer);
    }
    element.textContent = Math.round(current);
  }, 16);
}

// Member details modal functionality
function setupMemberDetailsModal() {
  // Close modal handlers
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

// Helper function to get project ID from URL
function getProjectIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  let projectId = params.get("id");

  // Fallback to localStorage if not in URL
  if (!projectId) {
    projectId = localStorage.getItem("selectedProjectId");
  }

  return projectId;
}

// View member details
async function viewMemberDetails(username) {
  console.log("viewMemberDetails called for:", username);

  const authToken = localStorage.getItem("authToken");
  const projectId = getProjectIdFromURL();

  console.log("Project ID:", projectId);

  try {
    // Fetch project data to get member info
    const response = await fetch(`${API_URL}/projects/${projectId}/`, {
      headers: {
        Authorization: `Token ${authToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) throw new Error("Failed to load member data");

    const project = await response.json();
    console.log("Project data:", project);

    const member = project.members.find(
      (m) => (m.user?.username || m.username) === username
    );

    console.log("Found member:", member);

    if (!member) {
      alert("Member not found");
      return;
    }

    // Get actual username from member object
    const actualUsername = member.user?.username || member.username;

    // Populate member info
    document.getElementById("details-username").textContent = actualUsername;
    document.getElementById("details-email").textContent =
      member.user?.email || member.email || "No email provided";
    document.getElementById("details-role").textContent = member.role;

    // Set avatar initials and color
    const initials = getInitials(actualUsername);
    const roleColor = getRoleColorClass(member.role);
    const avatarDiv = document.getElementById("details-avatar");
    avatarDiv.textContent = initials;
    avatarDiv.className = `w-16 h-16 rounded-xl ${roleColor} flex items-center justify-center text-white font-bold text-xl`;

    // Load and display tasks
    await loadMemberTasksForDetails(actualUsername, project.tasks || []);

    // Show modal
    const modal = document.getElementById("member-details-modal");
    console.log("Modal element:", modal);

    if (!modal) {
      console.error("Modal element not found!");
      alert("Error: Modal element not found in the page");
      return;
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
    console.log("Modal should be visible now");
  } catch (error) {
    console.error("Error loading member details:", error);
    alert("Failed to load member details: " + error.message);
    alert("Failed to load member details");
  }
}

// Load member tasks for details view
async function loadMemberTasksForDetails(username, projectTasks) {
  const taskListDiv = document.getElementById("details-task-list");

  // Filter tasks assigned to this member
  const memberTasks = projectTasks.filter(
    (task) => task.assignees && task.assignees.includes(username)
  );

  // Calculate stats
  const totalTasks = memberTasks.length;
  const completedTasks = memberTasks.filter(
    (task) => task.status === "Done"
  ).length;

  // Calculate on-time percentage
  const tasksWithDueDate = memberTasks.filter((task) => task.due_date);
  let onTimeCount = 0;
  tasksWithDueDate.forEach((task) => {
    if (task.status === "Done") {
      if (task.completed_at) {
        const due = new Date(task.due_date + "T23:59:59");
        const completed = new Date(task.completed_at);
        if (completed <= due) onTimeCount++;
      } else {
        onTimeCount++; // Assume on time if no completed_at
      }
    }
  });
  const onTimePercentage =
    tasksWithDueDate.length > 0
      ? Math.round((onTimeCount / tasksWithDueDate.length) * 100)
      : 0;

  // Set stats
  document.getElementById("details-total-tasks").textContent = totalTasks;
  document.getElementById("details-completed-tasks").textContent =
    completedTasks;
  document.getElementById("details-ontime").textContent =
    totalTasks > 0 ? onTimePercentage + "%" : "N/A";

  // Display tasks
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
      "To Do": "bg-gray-100 text-gray-700 border-gray-300",
      "In Progress": "bg-blue-100 text-blue-700 border-blue-300",
      Done: "bg-green-100 text-green-700 border-green-300",
    };
    const statusColor =
      statusColors[task.status] || "bg-gray-100 text-gray-700 border-gray-300";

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
}

// Helper functions for member details
function getInitials(name) {
  if (!name) return "??";
  const parts = name.split(" ");
  if (parts.length === 1) return name.substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getRoleColorClass(role) {
  const colors = {
    Admin: "bg-purple-600",
    Developer: "bg-green-600",
    Designer: "bg-pink-600",
    Member: "bg-blue-600",
  };
  return colors[role] || "bg-gray-600";
}

// Initialize member details modal on page load
document.addEventListener("DOMContentLoaded", () => {
  setupMemberDetailsModal();
});
