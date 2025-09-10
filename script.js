// script.js (improved)
const textBox = document.getElementById("textBox");
const inputArea = document.getElementById("inputArea");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const results = document.getElementById("results");

let startTime = null;
let timerInterval = null;
let currentText = "";

const sampleTexts = [
  "Typing is fun and improves your speed.",
  "JavaScript makes web apps interactive.",
  "Practice daily to increase typing skills.",
  "Frontend development is creative and exciting.",
  "Push your limits and type fast!"
];

function getRandomText() {
  return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
}
function escapeHTML(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/*
  Render highlight:
  - For display we render every original char.
  - For comparisons we align typed chars with original chars *ignoring whitespace*
*/
function renderHighlighted(typed) {
  const origChars = Array.from(currentText);
  const typedNoSpace = Array.from(typed.replace(/\s/g, ""));
  let tIdx = 0;
  let html = "";

  for (let i = 0; i < origChars.length; i++) {
    const ch = origChars[i];

    if (ch === " ") {
      // show a visible space so words look correct
      html += `<span class="space">&nbsp;</span>`;
      continue;
    }

    const typedChar = typedNoSpace[tIdx] || "";
    const disp = escapeHTML(ch);

    if (!typedChar) {
      html += `<span>${disp}</span>`;
    } else {
      if (typedChar.toLowerCase() === ch.toLowerCase()) {
        html += `<span class="correct">${disp}</span>`;
      } else {
        html += `<span class="incorrect">${disp}</span>`;
      }
    }
    tIdx++;
  }

  textBox.innerHTML = html;
}

function startTimer() {
  startTime = new Date();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const elapsed = Math.floor((new Date() - startTime) / 1000);
    results.innerText = `⏱ Time: ${elapsed}s`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function calculateWPMandAccuracy() {
  const typedNoSpace = Array.from(inputArea.value.replace(/\s/g, ""));
  const origNoSpace = Array.from(currentText.replace(/\s/g, ""));
  let correct = 0;
  for (let i = 0; i < origNoSpace.length; i++) {
    if (typedNoSpace[i] && typedNoSpace[i].toLowerCase() === origNoSpace[i].toLowerCase()) {
      correct++;
    }
  }

  const timeSec = Math.max((new Date() - startTime) / 1000, 1);
  // WPM from correct characters using 1 word = 5 chars
  const wpm = Math.round((correct / 5) / (timeSec / 60));
  const accuracy = Math.round((correct / Math.max(origNoSpace.length, 1)) * 100) || 0;

  results.innerText = `🎉 WPM: ${wpm}, Accuracy: ${accuracy}%`;
}

// events
startBtn.addEventListener("click", () => {
  currentText = getRandomText();
  renderHighlighted("");
  inputArea.value = "";
  inputArea.disabled = false;
  inputArea.focus();
  results.innerText = "⏱ Time: 0s";
  stopTimer();
  startTimer();
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  currentText = "";
  textBox.textContent = 'Click "Start" to generate text';
  inputArea.value = "";
  inputArea.disabled = true;
  results.innerText = "";
});

inputArea.addEventListener("input", () => {
  const typed = inputArea.value;
  renderHighlighted(typed);

  // finish when user has typed at least as many non-space chars as original has
  const origNoSpaceLen = Array.from(currentText.replace(/\s/g, "")).length;
  const typedNoSpaceLen = Array.from(typed.replace(/\s/g, "")).length;

  if (origNoSpaceLen > 0 && typedNoSpaceLen >= origNoSpaceLen) {
    stopTimer();
    inputArea.disabled = true;
    calculateWPMandAccuracy();
  }
});
