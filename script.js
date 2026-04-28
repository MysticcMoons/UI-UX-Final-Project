/* --- 1. Navigation Highlighting --- */
document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.split("/").pop();
  const currentPage = path === "" ? "index.html" : path;
  const navLinks = document.querySelectorAll(".tab-item");

  navLinks.forEach(link => {
      if (link.getAttribute("href") === currentPage) {
          link.classList.add("active");
      }
  });
});

/* --- 2. To-Do List Logic --- */
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-todo-btn');
const todoList = document.getElementById('todo-list');

if (addBtn) {
  addBtn.addEventListener('click', () => {
      const text = todoInput.value.trim();
      if (text !== "") {
          const li = document.createElement('li');
          li.className = 'todo-item';
          li.innerHTML = `
              <label class="todo-label">
                  <input type="checkbox" class="todo-checkbox">
                  <span class="todo-text">${text}</span>
              </label>
              <button class="delete-btn">×</button>
          `;
          li.querySelector('.delete-btn').addEventListener('click', () => li.remove());
          todoList.appendChild(li);
          todoInput.value = "";
      }
  });
}

/* --- 3. Timer Logic --- */
let timeLeft = 1500;   // Default 25m
let totalTime = 1500;  // Max for circle calculation
let timerId = null;
const totalCircumference = 880;

const display = document.querySelector('.time-display');
const progressCircle = document.querySelector('.progress-ring-bar');

function updateDisplay() {
  if (!display) return;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  
  if (progressCircle) {
      const offset = totalCircumference - (timeLeft / totalTime) * totalCircumference;
      progressCircle.style.strokeDashoffset = offset;
  }
}

function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
      if (timeLeft > 0) {
          timeLeft--;
          updateDisplay();
      } else {
          stopTimer();
          alert("Session complete!");
      }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  stopTimer();
  timeLeft = 1500; 
  totalTime = 1500;
  updateDisplay();
}

function adjustTime(amount) {
  timeLeft += amount;
  if (timeLeft < 0) timeLeft = 0;
  if (timeLeft > totalTime) totalTime = timeLeft;
  updateDisplay();
}

function setPreset(seconds) {
  stopTimer();
  timeLeft = seconds;
  totalTime = seconds;
  updateDisplay();
}

// Attach event listener to Start button
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.querySelector('.time-start-btn');
  if (startBtn) startBtn.addEventListener('click', startTimer);
  updateDisplay();
});

/* Modal Logic */
function openModal() {
  document.getElementById('session-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('session-modal').classList.add('hidden');
}

/* --- Calendar Logic --- */
let displayedDate = new Date(); // Tracks the month being viewed
let selectedDateKey = null;     // Tracks the specific day clicked (YYYY-MM-DD)
let events = JSON.parse(localStorage.getItem('studyEvents')) || {};

function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const monthLabel = document.getElementById('month-year');
    
    // Clear grid but keep headers (the first 7 children)
    while (grid.children.length > 7) {
        grid.removeChild(grid.lastChild);
    }

    const year = displayedDate.getFullYear();
    const month = displayedDate.getMonth();
    
    // Update header label
    const monthName = displayedDate.toLocaleString('default', { month: 'long' });
    monthLabel.textContent = `${monthName} ${year}`;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    // Fill empty slots
    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement('div'));
    }

    // Fill days
    for (let i = 1; i <= daysInMonth; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.textContent = i;
        dayDiv.className = 'day';
        
        // Generate a unique ID like "2026-04-28"
        const dateKey = `${year}-${month + 1}-${i}`;
        dayDiv.onclick = () => selectDate(dateKey, dayDiv);
        
        grid.appendChild(dayDiv);
    }
}

function changeMonth(delta) {
    displayedDate.setMonth(displayedDate.getMonth() + delta);
    renderCalendar();
}

function selectDate(dateKey, element) {
    document.querySelectorAll('.day').forEach(d => d.classList.remove('selected'));
    element.classList.add('selected');
    selectedDateKey = dateKey;
    document.getElementById('selected-date-text').textContent = `Events for ${dateKey}`;
    updateEventList();
}

function saveEvent() {
    const input = document.getElementById('event-input');
    if (!selectedDateKey || !input.value) return;
    
    if (!events[selectedDateKey]) events[selectedDateKey] = [];
    events[selectedDateKey].push(input.value);
    
    localStorage.setItem('studyEvents', JSON.stringify(events));
    input.value = '';
    closeModal();
    updateEventList();
}

function updateEventList() {
    const eventList = document.getElementById('event-list');
    eventList.innerHTML = '';
    if (events[selectedDateKey]) {
        events[selectedDateKey].forEach(evt => {
            const p = document.createElement('p');
            p.textContent = `• ${evt}`;
            eventList.appendChild(p);
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById('calendar-grid')) renderCalendar();
});

/* --- study group logic --- */
let groups = JSON.parse(localStorage.getItem('studyGroups')) || [
  { class: "Intro to Physics", loc: "Sci Bldg 104", date: "2026-05-01", time: "14:00" }
];

function renderGroups() {
  const container = document.getElementById('groups-list');
  if (!container) return;
  
  // Get rdata
  const groups = JSON.parse(localStorage.getItem('studyGroups')) || [];
  const joined = JSON.parse(localStorage.getItem('myJoinedGroups')) || [];
  
  container.innerHTML = '';
  
  // Render groups from LocalStorage
  groups.forEach((group) => {
      const div = document.createElement('div');
      div.className = 'group-card';
      const groupKey = `${group.class}-${group.date}`;
      const isJoined = joined.includes(groupKey);
      
      div.innerHTML = `
          <h3>${group.class}</h3>
          <p>📍 ${group.loc}</p>
          <p>🗓️ ${group.date} at ${group.time}</p>
          <button class="join-btn ${isJoined ? 'joined' : ''}" onclick="toggleJoin(this, '${group.class}', '${group.date}')">
              ${isJoined ? 'Joined' : 'Join Group'}
          </button>
      `;
      container.appendChild(div);
  });

  // Add the static "Example" placeholder card at the end
  const placeholder = document.createElement('div');
  placeholder.className = 'group-card';
  placeholder.style.borderStyle = "dashed"; // This makes it look like a template/example
  placeholder.style.borderColor = "#ccc";
  placeholder.innerHTML = `
      <h3 style="color: #8e8e93;">Example Group</h3>
      <p>📍 Science Hall, Room 202</p>
      <p>🗓️ 2026-05-01 at 2:00 PM</p>
      <button class="join-btn" disabled style="background: #e5e5ea; color: #8e8e93;">Example Only</button>
  `;
  container.appendChild(placeholder);
}

function addGroup() {
  const newGroup = {
      class: document.getElementById('group-class').value,
      loc: document.getElementById('group-location').value,
      date: document.getElementById('group-date').value,
      time: document.getElementById('group-time').value
  };
  
  if(newGroup.class && newGroup.loc) {
      groups.push(newGroup);
      localStorage.setItem('studyGroups', JSON.stringify(groups));
      renderGroups();
  }
}

function toggleJoin(btn, groupClass, groupDate) {
  let joined = JSON.parse(localStorage.getItem('myJoinedGroups')) || [];
  const groupKey = `${groupClass}-${groupDate}`;
  
  if (btn.classList.contains('joined')) {
      // Unjoin
      joined = joined.filter(item => item !== groupKey);
      btn.textContent = "Join Group";
      btn.classList.remove('joined');
  } else {
      // Join
      joined.push(groupKey);
      btn.textContent = "Joined";
      btn.classList.add('joined');
  }
  localStorage.setItem('myJoinedGroups', JSON.stringify(joined));
}

function updateEventList() {
  const eventList = document.getElementById('event-list');
  if (!eventList) return;
  
  const joinedGroups = JSON.parse(localStorage.getItem('myJoinedGroups')) || [];
  const allGroups = JSON.parse(localStorage.getItem('studyGroups')) || [];
  
  eventList.innerHTML = '';
  
  //  Show existing events
  if (events[selectedDateKey]) {
      events[selectedDateKey].forEach(evt => {
          eventList.innerHTML += `<p>• ${evt}</p>`;
      });
  }
  
  //  Show groups that match the date
  allGroups.forEach(group => {
      if (group.date === selectedDateKey) {
          const isJoined = joinedGroups.includes(`${group.class}-${group.date}`);
          eventList.innerHTML += `
              <p style="font-weight:bold; color:${isJoined ? '#007aff' : '#555'}">
                  👥 ${group.class} at ${group.time}
              </p>`;
      }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderGroups();
});