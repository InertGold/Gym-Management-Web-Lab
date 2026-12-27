// Reusable storage helpers (no hardcoded starter arrays)
function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// --- LOGIN & REGISTER PAGE ---
const authForm = document.getElementById("authForm");

if (authForm) {
  let isRegister = false;

  const formTitle = document.getElementById("formTitle");
  const submitBtn = document.getElementById("submitBtn");
  const switchText = document.getElementById("switchText");
  const switchBtn = document.getElementById("switchBtn");
  const msg = document.getElementById("msg");

  function setMode() {
    formTitle.textContent = isRegister ? "Register" : "Login";
    submitBtn.textContent = isRegister ? "Register" : "Login";
    switchText.textContent = isRegister ? "Already have an account?" : "No account yet?";
    switchBtn.textContent = isRegister ? "Login" : "Register";
  }

  switchBtn.addEventListener("click", function (e) {
    e.preventDefault();
    isRegister = !isRegister;
    msg.textContent = "";
    setMode();
  });

  authForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const users = getData("users");

    if (isRegister) {
      if (password.length < 4) {
        msg.className = "error";
        msg.textContent = "Password must be at least 4 characters.";
        return;
      }

      const taken = users.some(u => u.username.toLowerCase() === username.toLowerCase());
      if (taken) {
        msg.className = "error";
        msg.textContent = "Username already taken.";
        return;
      }

      users.push({ username, password });
      saveData("users", users);
      authForm.reset();

      isRegister = false;
      setMode();
      msg.className = "success";
      msg.textContent = "Account created. You can log in now.";
    } else {
      const match = users.find(
        u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );

      if (match) {
        sessionStorage.setItem("currentUser", match.username);
        window.location.href = "dashboard.html";
      } else {
        msg.className = "error";
        msg.textContent = "Invalid username or password.";
      }
    }
  });
}

// --- DASHBOARD PAGE ---
const memberForm = document.getElementById("memberForm");

if (memberForm) {
  const currentUser = sessionStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "index.html";
  } else {
    document.getElementById("userLabel").textContent = currentUser;

    document.getElementById("logoutBtn").addEventListener("click", function () {
      sessionStorage.removeItem("currentUser");
      window.location.href = "index.html";
    });

    memberForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const members = getData("members");
      members.push({
        id: Date.now(),
        name: document.getElementById("name").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        plan: document.getElementById("plan").value,
        status: document.getElementById("status").value
      });

      saveData("members", members);
      memberForm.reset();
      render();
    });

    document.getElementById("search").addEventListener("input", render);
    render();
  }
}

function render() {
  const members = getData("members");
  const query = document.getElementById("search").value.toLowerCase();
  const tbody = document.getElementById("tableBody");

  const active = members.filter(m => m.status === "Active").length;
  document.getElementById("total").textContent = members.length;
  document.getElementById("active").textContent = active;
  document.getElementById("expired").textContent = members.length - active;

  const filtered = members.filter(m => m.name.toLowerCase().includes(query));
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No members found.</td></tr>`;
    return;
  }

  filtered.forEach(function (m) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${m.name}</td>
      <td>${m.phone}</td>
      <td>${m.plan}</td>
      <td class="${m.status.toLowerCase()}">${m.status}</td>
      <td>
        <button class="btn-light btn-sm" onclick="toggleStatus(${m.id})">Toggle</button>
        <button class="btn-red btn-sm" onclick="deleteMember(${m.id})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function toggleStatus(id) {
  const members = getData("members");
  const member = members.find(m => m.id === id);
  if (member) {
    member.status = member.status === "Active" ? "Expired" : "Active";
    saveData("members", members);
    render();
  }
}

function deleteMember(id) {
  const updated = getData("members").filter(m => m.id !== id);
  saveData("members", updated);
  render();
}
