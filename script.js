const moodButtons = document.querySelectorAll('.mood-button');
const generateButton = document.getElementById('generate-button');
const resultCard = document.getElementById('result-card');
const playlistTitle = document.getElementById('playlist-title');
const playlistDescription = document.getElementById('playlist-description');

let selectedMood = null;

const playlists = {
  focused: {
    title: 'Timer',
    description:
      'Insert Timer later'
  },
  calm: {
    title: 'Calender',
    description:
      'Go to calander Tab later'
  },
  energized: {
    title: 'Workout Tab',
    description:
      'Set up workout tab later'
  }
};

function clearSelectedState() {
  moodButtons.forEach((button) => button.classList.remove('selected'));
}

moodButtons.forEach((button) => {
  button.addEventListener('click', () => {
    clearSelectedState();
    button.classList.add('selected');
    selectedMood = button.dataset.mood;
  });
});

generateButton.addEventListener('click', () => {
  if (!selectedMood) {
    playlistTitle.textContent = 'No mood selected';
    playlistDescription.textContent = 'Please choose a mood first, then click "Get Playlist".';
    resultCard.classList.remove('hidden');
    return;
  }

  const playlist = playlists[selectedMood];
  playlistTitle.textContent = playlist.title;
  playlistDescription.textContent = playlist.description;
  resultCard.classList.remove('hidden');
});

function openTab(evt, tabName) {
  // Hide all content
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.style.display = "none";
  });

  // Remove active state from all buttons
  document.querySelectorAll('.tab-item').forEach(btn => {
    btn.classList.remove("active");
  });

  // Show selected tab and highlight button
  document.getElementById(tabName).style.display = "block";
  evt.currentTarget.classList.add("active");
}




/* 1. Tab bar highlighting*/
   document.addEventListener("DOMContentLoaded", () => {
    // Get current filename 
    const path = window.location.pathname.split("/").pop();
    const currentPage = path === "" ? "UX Final.html" : path;

    // Find all links in the tab bar
    const navLinks = document.querySelectorAll(".tab-item");

    navLinks.forEach(link => {
        // If the link's href matches our current file, make it active
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });
});

/* 2. Timer logic */
let timeLeft = 1500; // Default 25 minutes in seconds
let timerId = null;
const totalCircumference = 880; // Matches stroke-dasharray in CSS

const display = document.querySelector('.time-display');
const progressCircle = document.querySelector('.progress-ring-bar');

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    // Formats numbers to always have two digits
    display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update the circle stroke
    if (progressCircle) {
        const offset = totalCircumference - (timeLeft / 1500) * totalCircumference;
        progressCircle.style.strokeDashoffset = offset;
    }
}

function startTimer() {
    if (timerId !== null) return; // Prevent double clicks
    
    timerId = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateDisplay();
        } else {
            clearInterval(timerId);
            timerId = null;
            alert("Time is up! Take a break.");
        }
    }, 1000);
}

function setPreset(seconds) {
    clearInterval(timerId);
    timerId = null;
    timeLeft = seconds;
    updateDisplay();
}

function adjustTime(amount) {
    timeLeft += amount;
    if (timeLeft < 0) timeLeft = 0;
    updateDisplay();
}

// Initial display setup
if (display) updateDisplay();
