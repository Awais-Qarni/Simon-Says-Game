let userSeq = [];
let gameSeq = [];
let allBtn = ['block-1', 'block-2', 'block-3', 'block-4'];
let start = false;
let busy = false;       // true while the pattern is being shown
let level = 0;
let score = 0;
let lastScore = 0;
let soundOn = true;
let overAt = 0;

const statusEl = document.getElementById("status");
const levelEl = document.getElementById("level");
const scoreEl = document.getElementById("score");
const highscore = document.getElementById("highscore");
const turnNum = document.getElementById("turn");
const board = document.getElementById("board");
const startBtn = document.getElementById("startBtn");
const soundBtn = document.getElementById("soundBtn");

/* ---- saved highscore ---- */
try {
    lastScore = parseInt(localStorage.getItem("simonHighscore")) || 0;
    highscore.innerText = lastScore;
} catch (e) { /* storage may be blocked */ }

/* ---- sound (small tones made in the browser) ---- */
let audioCtx = null;
const TONES = { 'block-1': 392, 'block-2': 523, 'block-3': 330, 'block-4': 262 };

function beep(freq, ms, type) {
    if (!soundOn) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + ms / 1000);
    } catch (e) { /* sound is optional */ }
}

soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.innerText = soundOn ? "Sound: On" : "Sound: Off";
});

/* ---- start ---- */
function startGame() {
    if (start == false && Date.now() - overAt > 600) {
        start = true;
        score = 0;
        scoreEl.innerText = score;
        document.body.classList.remove("game-over");
        startBtn.disabled = true;
        startBtn.innerText = "Playing...";
        levelUp();
    }
}

startBtn.addEventListener("click", startGame);
board.classList.add("locked");

/* any key starts the game; A B C D play the pads */
document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === "Tab") return;
    if (start == false) {
        if (e.target === startBtn || e.target === soundBtn) return;
        startGame();
        return;
    }
    const i = "abcd".indexOf(e.key.toLowerCase());
    if (e.key.length === 1 && i > -1) pressPad(document.getElementById(allBtn[i]));
});

function flash(btn) {
    btn.classList.add("btnFlash");
    beep(TONES[btn.id], 220);
    setTimeout(() => {
        btn.classList.remove("btnFlash");
    }, 250);
};

function showTurn() {
    turnNum.innerHTML = `${userSeq.length}/${gameSeq.length}`;
}

/* show the whole pattern, then let the player repeat it */
function playSequence() {
    busy = true;
    board.classList.add("locked");
    statusEl.innerText = "Watch the pattern...";
    gameSeq.forEach((id, i) => {
        setTimeout(() => flash(document.getElementById(id)), 700 + i * 700);
    });
    setTimeout(() => {
        busy = false;
        if (start) {
            board.classList.remove("locked");
            statusEl.innerText = "Your turn! Repeat the pattern (A B C D)";
            showTurn();
        }
    }, 700 + gameSeq.length * 700);
}

function levelUp () {
    userSeq = [];
    level++;
    levelEl.innerText = level;
    let getIdx = Math.floor(Math.random() * 4);
    gameSeq.push(allBtn[getIdx]);
    showTurn();
    playSequence();
};

function pressPad(el) {
    if (start == false || busy) return;
    flash(el);
    userSeq.push(el.getAttribute("id"));
    showTurn();
    checkAns(userSeq.length - 1);
}

for (const btn of document.querySelectorAll(".color-block")) {
    btn.addEventListener('click', function () { pressPad(this); });
};

function checkAns(idx) {
    if (userSeq[idx] == gameSeq[idx]) {
        if (userSeq.length == gameSeq.length) {
            score = score + 10;
            scoreEl.innerText = score;
            busy = true;
            board.classList.add("locked");
            statusEl.innerText = `Correct! Score: ${score}`;
            setTimeout(() => {
                levelUp();
            }, 1000);
        }
    }
    else{
        document.body.classList.add("game-over");
        board.classList.add("shake");
        board.classList.add("locked");
        beep(140, 500, "sawtooth");
        setTimeout(() => {
            document.body.classList.remove("game-over");
            board.classList.remove("shake");
        }, 1500);
        start = false;
        busy = false;
        overAt = Date.now();
        gameSeq = [];
        level = 0;
        statusEl.innerText = `Game over! Final score: ${score}. Press any key or tap Restart`;
        startBtn.disabled = false;
        startBtn.innerText = "Restart";
        turnNum.innerText = "-";
        addHiScr();
    }
};

function addHiScr(){
    if (score > lastScore) {
        highscore.innerText = score;
        lastScore = score;
        try { localStorage.setItem("simonHighscore", lastScore); } catch (e) { }
    }
    score = 0;
};
