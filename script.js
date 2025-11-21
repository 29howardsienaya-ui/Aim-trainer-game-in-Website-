// --- JavaScript: Logika Game Aim Trainer ---
const container = document.querySelector('.container');
const initialSetup = document.getElementById('initialSetup');
const activeGameDisplay = document.getElementById('activeGameDisplay'); // Ini elemen yang akan dianimasikan

const gameArea = document.getElementById('gameArea');
const scoreValueDisplay = document.getElementById('scoreValue');
const timerValueDisplay = document.getElementById('timerValue');
const finalResultDisplay = document.getElementById('finalResult');
const resetButton = document.getElementById('resetButton');
const startButton = document.getElementById('startButton');
const highScoreValueDisplay = document.getElementById('highScoreValue');
const currentTimeDisplay = document.getElementById('currentTimeDisplay');
const countdownOverlay = document.getElementById('countdownOverlay');
const countdownText = document.getElementById('countdownText');

let score = 0;
let selectedTime = 10;
let gameActive = false;
let timerInterval = null;
let targetGenerationInterval = null;
let startTime = 0; 

// Muat High Scores dari Local Storage
let highScores = localStorage.getItem('aimTrainerHighScores') 
    ? JSON.parse(localStorage.getItem('aimTrainerHighScores')) 
    : { "10": 0, "30": 0, "60": 0, "120": 0 };


// --- Fungsi Tampilan & Utility ---

// Fungsi untuk mengganti tampilan dengan animasi
function toggleDisplay(isGameActive) {
    if (isGameActive) {
        // Sembunyikan initialSetup dengan animasi
        initialSetup.classList.add('setup-hidden');
        initialSetup.style.pointerEvents = 'none'; // Nonaktifkan interaksi saat menghilang
        
        // Setelah setup tersembunyi, tampilkan game display dengan animasi
        setTimeout(() => {
            initialSetup.style.display = 'none'; // Sembunyikan sepenuhnya setelah animasi
            activeGameDisplay.style.display = 'flex'; // Tampilkan flexbox untuk layout
            activeGameDisplay.classList.remove('game-display-hidden');
            activeGameDisplay.classList.add('game-display-visible');
            container.style.minHeight = '95vh'; 
        }, 500); // Waktu ini harus sesuai dengan durasi transisi CSS (0.5s)
        
    } else {
        // Sembunyikan activeGameDisplay dengan animasi
        activeGameDisplay.classList.remove('game-display-visible');
        activeGameDisplay.classList.add('game-display-hidden');
        
        // Setelah game display tersembunyi, tampilkan initialSetup dengan animasi
        setTimeout(() => {
            activeGameDisplay.style.display = 'none'; // Sembunyikan sepenuhnya
            initialSetup.style.display = 'block'; // Tampilkan block untuk layout
            initialSetup.classList.remove('setup-hidden');
            initialSetup.style.pointerEvents = 'all'; // Aktifkan interaksi
            container.style.minHeight = 'auto'; 
        }, 500); // Waktu ini harus sesuai dengan durasi transisi CSS (0.5s)
    }
}

function updateHighScoreDisplay() {
    highScoreValueDisplay.textContent = highScores[selectedTime] || 0;
    currentTimeDisplay.textContent = `${selectedTime}s`;
}

// --- Event Listeners ---

document.querySelectorAll('.time-options button').forEach(button => {
    button.addEventListener('click', (e) => {
        if (!gameActive) {
            document.querySelectorAll('.time-options button').forEach(btn => {
                btn.classList.remove('selected');
            });
            selectedTime = parseInt(e.target.dataset.time);
            e.target.classList.add('selected');
            
            resetGame(false); 
        }
    });
});

startButton.addEventListener('click', () => {
    if (!gameActive) {
        toggleDisplay(true); // Pindah ke tampilan game dan mulai hitung mundur
        startCountdown(3);
    }
});

resetButton.addEventListener('click', () => resetGame(true));

// --- Logika Game ---

// Hitung Mundur Sebelum Start (3 Detik)
function startCountdown(duration) {
    startGameSetup(); 

    countdownOverlay.style.display = 'flex';
    
    let time = duration;
    countdownText.textContent = time;

    const countdownTimer = setInterval(() => {
        time--;
        if (time <= 0) {
            clearInterval(countdownTimer);
            countdownOverlay.style.display = 'none';
            startTimerAndTargets(); 
        } else {
            countdownText.textContent = time;
        }
    }, 1000);
}

// Persiapan Awal Game (Hanya setup variabel)
function startGameSetup() {
    gameActive = true;
    score = 0;
    scoreValueDisplay.textContent = score;
    finalResultDisplay.textContent = '';
    resetButton.style.display = 'none';
}

// MULAI TIMER DAN TARGET (Dipanggil setelah hitung mundur selesai)
function startTimerAndTargets() {
    startTime = Date.now(); // SET WAKTU MULAI DI SINI
    
    // Mulai Timer Utama (Update setiap 100ms)
    timerInterval = setInterval(() => {
        const elapsedTime = (Date.now() - startTime) / 1000;
        let timeLeft = selectedTime - elapsedTime;
        
        if (timeLeft <= 0) {
            endGame();
        } else {
            timerValueDisplay.textContent = timeLeft.toFixed(1);
        }
    }, 100); 

    // Mulai Generasi Target
    targetGenerationInterval = setInterval(generateTarget, 800);
}


// Generate Target Acak
function generateTarget() {
    if (!gameActive) return;

    const areaWidth = gameArea.clientWidth;
    const areaHeight = gameArea.clientHeight;
    const targetSize = 40; 
    const padding = 5;

    const x = Math.floor(Math.random() * (areaWidth - targetSize - 2 * padding)) + padding;
    const y = Math.floor(Math.random() * (areaHeight - targetSize - 2 * padding)) + padding;

    const target = document.createElement('div');
    target.classList.add('target');
    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
    
    target.addEventListener('click', handleTargetHit);

    gameArea.appendChild(target);
    
    // Hapus target yang tidak diklik setelah 1.5 detik
    setTimeout(() => {
        if (gameArea.contains(target)) {
            target.remove();
        }
    }, 1500); 
}

// Tangani Klik Target
function handleTargetHit(e) {
    if (!gameActive) return;

    const target = e.target;
    
    score++;
    scoreValueDisplay.textContent = score;
    
    target.classList.add('hit');
    
    target.addEventListener('animationend', () => {
        target.remove();
    });
    
    e.stopPropagation(); 
}

// Akhiri Game
function endGame() {
    clearInterval(timerInterval);
    clearInterval(targetGenerationInterval);
    gameActive = false;

    document.querySelectorAll('.target').forEach(target => target.remove());
    
    timerValueDisplay.textContent = '0.0';

    finalResultDisplay.textContent = `WAKTU HABIS! POIN AKHIR: ${score}`;
    resetButton.style.display = 'block';

    // Periksa dan Simpan High Score
    if (score > highScores[selectedTime]) {
        highScores[selectedTime] = score;
        localStorage.setItem('aimTrainerHighScores', JSON.stringify(highScores));
        finalResultDisplay.textContent += ' - REKOR BARU! 🏆';
    }
    updateHighScoreDisplay();
}

// Reset Game (Main Lagi / Kembali ke Pengaturan)
function resetGame(fullReset = true) {
    clearInterval(timerInterval);
    clearInterval(targetGenerationInterval);
    gameActive = false;
    
    document.querySelectorAll('.target').forEach(target => target.remove());

    score = 0;
    scoreValueDisplay.textContent = '0';
    timerValueDisplay.textContent = selectedTime.toFixed(1); 
    finalResultDisplay.textContent = '';
    
    updateHighScoreDisplay();
    
    if(fullReset) {
        toggleDisplay(false); 
        resetButton.style.display = 'none';
        
        const initialGameMessage = document.getElementById('gameMessage');
        if (initialGameMessage) {
             initialGameMessage.textContent = 'Pilih waktu dan tekan **START GAME**.';
        }
    }
}

// Inisialisasi tampilan awal saat DOM dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Pastikan #activeGameDisplay memiliki class game-display-hidden di awal
    activeGameDisplay.classList.add('game-display-hidden');
    initialSetup.style.display = 'block'; // Pastikan setup terlihat di awal

    toggleDisplay(false); 
    resetGame(false); 
});