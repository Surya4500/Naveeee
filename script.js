const reasons = [
  "Your happiness is my wish",
  "Be happy forever, you deserve the happiest life 🫶",
  "I am lucky to have you as my best friend 💎🫂",
  "Your laugh is my favorite sound 😂",
  "Seeing you happy is our biggest joy—never stop smiling!! 🫠❤️",
];
const colors = ["#ff7caa", "#ffbd51", "#b58af4", "#55d7c5", "#ff795f"];
const popped = new Set();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const chocolateRain = document.createElement("div");
chocolateRain.className = "chocolate-rain";
chocolateRain.setAttribute("aria-hidden", "true");

for (let index = 0; index < (prefersReducedMotion ? 10 : 18); index += 1) {
  const chocolate = document.createElement("span");
  chocolate.className = "falling-chocolate";
  chocolate.textContent = "🍫";
  chocolate.style.setProperty("--fall-left", `${(index * 47 + 9) % 100}%`);
  chocolate.style.setProperty("--fall-duration", `${10 + (index % 6) * 1.7}s`);
  chocolate.style.setProperty("--fall-delay", `${-((index * 3) % 16)}s`);
  chocolate.style.setProperty("--fall-size", `${1 + (index % 3) * 0.25}rem`);
  chocolateRain.append(chocolate);
}

document.body.prepend(chocolateRain);

const wishes = document.querySelector("#wishes");
const progress = document.querySelector("#progress");
const photoNext = document.querySelector("#photo-next");
const music = document.querySelector("#birthday-music");
const musicToggle = document.querySelector("#music-toggle");
const musicIcon = document.querySelector("#music-icon");
const musicLabel = document.querySelector("#music-label");
const letterCopy = document.querySelector(".letter-copy");
const letterMessage = letterCopy.textContent.trim().replace(/\s+/g, " ");
const letterParts = letterMessage.split(/(\s+)/);
let wordIndex = 0;

letterCopy.setAttribute("aria-label", letterMessage);
letterCopy.replaceChildren(...letterParts.map((part) => {
  if (/^\s+$/.test(part)) return document.createTextNode(" ");
  const word = document.createElement("span");
  word.className = "letter-word";
  word.setAttribute("aria-hidden", "true");
  word.style.setProperty("--word-delay", `${wordIndex * 68}ms`);
  word.textContent = part;
  wordIndex += 1;
  return word;
}));

function updateMusicToggle() {
  const isPlaying = !music.paused;
  musicIcon.textContent = isPlaying ? "♫" : "♪";
  musicLabel.textContent = isPlaying ? "Pause music" : "Play music";
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause birthday music" : "Play birthday music");
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.title = isPlaying ? "Pause birthday music" : "Play birthday music";
}

music.addEventListener("play", updateMusicToggle);
music.addEventListener("pause", updateMusicToggle);

if (musicToggle) musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
    } catch (error) {
      console.error("Could not play the birthday music.", error);
      updateMusicToggle();
    }
  } else {
    music.pause();
  }
});

function showScene(name) {
  document.querySelectorAll(".scene").forEach((scene) => {
    scene.classList.toggle("active", scene.id === `scene-${name}`);
  });
  document.body.classList.toggle("final-active", name === "final");
  if (name === "letter") {
    letterCopy.classList.remove("animate-words");
    void letterCopy.offsetWidth;
    letterCopy.classList.add("animate-words");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.next === "balloons") {
      music.play().catch(() => {});
    }
    showScene(button.dataset.next);
  });
});

document.querySelectorAll("[data-balloon]").forEach((balloon) => {
  balloon.addEventListener("click", () => {
    const index = Number(balloon.dataset.balloon);
    if (popped.has(index)) return;
    popped.add(index);
    balloon.classList.add("popped");
    balloon.setAttribute("aria-pressed", "true");

    const wish = document.createElement("li");
    wish.className = "wish";
    wish.style.setProperty("--wish-color", colors[index]);
    wish.innerHTML = `<span class="wish-label">Reason no. ${index + 1} 💝</span><p class="wish-copy"></p>`;
    wish.querySelector(".wish-copy").textContent = reasons[index];
    wishes.append(wish);
    progress.textContent = `${popped.size} of 5 balloons popped`;

    if (popped.size === reasons.length && photoNext) {
      photoNext.hidden = false;
      photoNext.addEventListener("click", () => showScene("photo"), { once: true });
    }
  });
});

const openEnvelope = document.querySelector("#open-envelope");
if (openEnvelope) {
  openEnvelope.addEventListener("click", (event) => {
    event.currentTarget.classList.add("open");
    window.setTimeout(() => showScene("letter"), 480);
  });
}

const replayButton = document.querySelector("#replay");
if (replayButton) replayButton.addEventListener("click", () => {
  popped.clear();
  wishes.replaceChildren();
  progress.textContent = "0 of 5 balloons popped";
  if (photoNext) photoNext.hidden = true;
  document.querySelectorAll(".balloon").forEach((balloon) => {
    balloon.classList.remove("popped");
    balloon.removeAttribute("aria-pressed");
  });
  if (openEnvelope) openEnvelope.classList.remove("open");
  showScene("cake");
});
