const WORK_TIME = 25 * 60;
const SHORT_BREAK = 5 * 60;
const LONG_BREAK = 15 * 60;
const POMODOROS_FOR_LONG_BREAK = 4;

const modes = {
  work: { time: WORK_TIME, label: '工作', isBreak: false },
  shortBreak: { time: SHORT_BREAK, label: '短休息', isBreak: true },
  longBreak: { time: LONG_BREAK, label: '长休息', isBreak: true }
};

let currentMode = 'work';
let timeLeft = modes.work.time;
let timerId = null;
let isRunning = false;
let pomodoroCount = 0;
let completedPomodoros = 0;

const timeLeftEl = document.getElementById('timeLeft');
const modeLabelEl = document.getElementById('modeLabel');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const skipBtn = document.getElementById('skipBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const progressRing = document.getElementById('progressRing');
const timerContainer = document.querySelector('.timer-container');
const pomodoroCountEl = document.getElementById('pomodoroCount');
const modeTabs = document.querySelectorAll('.mode-tab');

const circumference = 2 * Math.PI * 90;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
  timeLeftEl.textContent = formatTime(timeLeft);
  modeLabelEl.textContent = modes[currentMode].label;

  const progress = 1 - (timeLeft / modes[currentMode].time);
  const offset = circumference * (1 - progress);
  progressRing.style.strokeDashoffset = offset;

  if (modes[currentMode].isBreak) {
    timerContainer.classList.add('break');
  } else {
    timerContainer.classList.remove('break');
  }
}

function updateIcons() {
  if (isRunning) {
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
  } else {
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
  }
}

function updateModeTabs() {
  modeTabs.forEach(tab => {
    if (tab.dataset.mode === currentMode) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });
}

function startTimer() {
  if (isRunning) return;

  isRunning = true;
  updateIcons();

  timerId = setInterval(() => {
    timeLeft--;
    updateDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerId);
      timerId = null;
      isRunning = false;
      updateIcons();

      if (!modes[currentMode].isBreak) {
        completedPomodoros++;
        pomodoroCount++;
        pomodoroCountEl.textContent = pomodoroCount;
        window.electronAPI.incrementPomodoros();
        window.electronAPI.showNotification('番茄钟', '该休息了！');

        if (completedPomodoros % POMODOROS_FOR_LONG_BREAK === 0) {
          switchMode('longBreak');
        } else {
          switchMode('shortBreak');
        }
      } else {
        window.electronAPI.showNotification('番茄钟', '开始工作！');
        switchMode('work');
      }
    }
  }, 1000);
}

function pauseTimer() {
  if (!isRunning) return;

  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  updateIcons();
}

function resetTimer() {
  pauseTimer();
  timeLeft = modes[currentMode].time;
  updateDisplay();
}

function skipTimer() {
  pauseTimer();

  if (!modes[currentMode].isBreak) {
    completedPomodoros++;
    pomodoroCount++;
    pomodoroCountEl.textContent = pomodoroCount;
    window.electronAPI.incrementPomodoros();

    if (completedPomodoros % POMODOROS_FOR_LONG_BREAK === 0) {
      switchMode('longBreak');
    } else {
      switchMode('shortBreak');
    }
  } else {
    switchMode('work');
  }
}

function switchMode(mode) {
  currentMode = mode;
  timeLeft = modes[mode].time;
  updateDisplay();
  updateModeTabs();
}

startBtn.addEventListener('click', () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetBtn.addEventListener('click', resetTimer);
skipBtn.addEventListener('click', skipTimer);

modeTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const mode = tab.dataset.mode;
    if (mode !== currentMode) {
      pauseTimer();
      switchMode(mode);
    }
  });
});

window.electronAPI.getPomodoros().then(count => {
  pomodoroCount = count;
  pomodoroCountEl.textContent = count;
});

updateDisplay();
updateModeTabs();
