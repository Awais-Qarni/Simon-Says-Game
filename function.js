let userSeq = [];
let gameSeq = [];
let allBtn = ['block-1', 'block-2', 'block-3', 'block-4'];
let start = false;
let level = 0;
let score = 0;
let lastScore = 0;
let soundOn = true;

const statusEl = document.getElementById("status");
const levelEl = document.getElementById("level");
const scoreEl = document.getElementById("score");
const highscore = document.getElementById("highscore");
const turnNum = document.getElementById("turn");
const board = document.getElementById("board");
const startBtn = document.getElementById("startBtn");
const soundBtn = document.getElementById("soundBtn");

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
    if (start == false) {
        start = true;
        score = 0;
        scoreEl.innerText = score;
        document.body.classList.remove("game-over");
        board.classList.remove("locked");
        startBtn.disabled = true;
        startBtn.innerText = "Playing...";
        levelUp();
    }
}

document.addEventListener("keypress", startGame);
startBtn.addEventListener("click", startGame);
board.classList.add("locked");

function flash(btn) {
    btn.classList.add("btnFlash");
    beep(TONES[btn.id], 220);
    setTimeout(() => {
        btn.classList.remove("btnFlash");
        if (start == true) {
            turnNum.innerHTML = `${userSeq.length}/${gameSeq.length}`;
        };
    }, 250);
};

function levelUp () {
    userSeq = [];
    level++;
    levelEl.innerText = level;
    let getIdx = Math.floor(Math.random() * 4);
    let getClass = allBtn[getIdx];
    let randBtn = document.querySelector(`.${getClass}`);
    flash(randBtn);
    statusEl.innerText = `Your score is ${score}`;
    gameSeq.push(getClass);
    turnNum.innerHTML = `${userSeq.length}/${gameSeq.length}`;
};

let allButton = document.querySelectorAll(".color-block");
for (const btn of allButton){
    btn.addEventListener('click', function () {
        if (start == false) return;
        flash(this);
        let userColor = this.getAttribute("id");
        userSeq.push(userColor);
        checkAns(userSeq.length-1);
    });
};

function checkAns(idx) {
    if (userSeq[idx] == gameSeq[idx]) {
        if (userSeq.length == gameSeq.length) {
            score = score + 10;
            scoreEl.innerText = score;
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
    }
    score = 0;
};
