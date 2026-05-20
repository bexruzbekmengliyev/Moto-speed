// O'zgaruvchilar
let currentSpeed = 0;
let targetSpeed = 0;
let rpm = 800; // Idle RPM
let distance = 0.0;
let seconds = 0;
let isAutoPilot = false;
let autoInterval;
let timerInterval;

// DOM elementlari
const speedEl = document.getElementById('speedValue');
const rpmEl = document.getElementById('rpmValue');
const distEl = document.getElementById('distance');
const timerEl = document.getElementById('timer');
const progressRing = document.getElementById('progressRing');
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnAuto = document.getElementById('btnAuto');

// Sozlamalar
const MAX_SPEED = 240;
const RADIUS = 160;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ~1005

// SVG Circle sozlamalari
progressRing.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
progressRing.style.strokeDashoffset = CIRCUMFERENCE;

// Funksiya: Progress ringni yangilash
function setProgress(percent) {
    const offset = CIRCUMFERENCE - (percent / 100) * (CIRCUMFERENCE * 0.75); // 75% doira ishlatiladi
    progressRing.style.strokeDashoffset = offset;
}

// Funksiya: Tezlikni yangilash (Animatsiya bilan)
function updatePhysics() {
    // Silliq tezlashish (Lerp)
    if (currentSpeed < targetSpeed) {
        currentSpeed += 0.5;
    } else if (currentSpeed > targetSpeed) {
        currentSpeed -= 0.5;
    }
    
    // Cheklash
    if (Math.abs(currentSpeed - targetSpeed) < 0.5) currentSpeed = targetSpeed;
    if (currentSpeed < 0) currentSpeed = 0;
    if (currentSpeed > MAX_SPEED) currentSpeed = MAX_SPEED;

    // RPM hisoblash (Tezlikka bog'liq)
    // Oddiy formula: Idle 800, Max speed da 8000
    let targetRpm = 800 + (currentSpeed / MAX_SPEED) * 7200;
    // RPM biroz tebranib turishi uchun random qo'shamiz
    if (currentSpeed > 0) {
        rpm = targetRpm + (Math.random() * 100 - 50);
    } else {
        rpm = 800;
    }

    // Ekranga chiqarish
    speedEl.innerText = Math.floor(currentSpeed);
    rpmEl.innerText = Math.floor(rpm);
    
    // Progress ring foizi (0-100)
    const percent = (currentSpeed / MAX_SPEED) * 100;
    setProgress(percent);

    // Masofa hisoblash (har 100ms da chaqiriladi deb faraz qilsak)
    // km/h -> m/s -> * 0.1s
    distance += (currentSpeed / 3.6) * 0.1;
    distEl.innerText = distance.toFixed(1) + " km";

    requestAnimationFrame(updatePhysics);
}

// Vaqt hisoblagich
function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        timerEl.innerText = `${mins}:${secs}`;
    }, 1000);
}

// Tugmalar hodisalari
btnUp.addEventListener('click', () => {
    stopAutoPilot();
    targetSpeed += 10;
});

btnDown.addEventListener('click', () => {
    stopAutoPilot();
    targetSpeed -= 10;
});

btnAuto.addEventListener('click', () => {
    isAutoPilot = !isAutoPilot;
    
    if (isAutoPilot) {
        btnAuto.classList.add('active');
        startAutoPilot();
    } else {
        stopAutoPilot();
    }
});

function startAutoPilot() {
    autoInterval = setInterval(() => {
        // Tasodifiy tezlik o'zgarishi (simulyatsiya)
        const change = Math.floor(Math.random() * 30) - 10; // -10 dan +20 gacha
        targetSpeed += change;
        
        if (targetSpeed > MAX_SPEED) targetSpeed = MAX_SPEED;
        if (targetSpeed < 0) targetSpeed = 0;
        
        // Ba'zan keskin tormozlash
        if (Math.random() > 0.95) targetSpeed = 0;
        
    }, 800);
}

function stopAutoPilot() {
    isAutoPilot = false;
    btnAuto.classList.remove('active');
    clearInterval(autoInterval);
}

// Klaviatura boshqaruvi
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
        stopAutoPilot();
        targetSpeed += 5;
    }
    if (e.key === 'ArrowDown') {
        stopAutoPilot();
        targetSpeed -= 5;
    }
    if (e.key === ' ') {
        // Space bosilganda Avto Pilot on/off
        btnAuto.click();
    }
});

// Dasturni ishga tushirish
startTimer();
updatePhysics();