// State Tracking Architecture
const missionState = {
    audioInitialized: false,
    game1Complete: false,
    game2Complete: false
};

// DOM References
const audioTrack = document.getElementById('interstellar-theme');
const launchOverlay = document.getElementById('launch-overlay');
const launchBtn = document.getElementById('launch-btn');
const badgeG1 = document.getElementById('status-g1');
const badgeG2 = document.getElementById('status-g2');
const rewardSection = document.getElementById('reward-section');

// 1. Unlocking Background Telemetry and Audio System
launchBtn.addEventListener('click', () => {
    audioTrack.play().catch(err => console.log("Audio activation bypassed context restrictions:", err));
    launchOverlay.style.display = 'none';
    missionState.audioInitialized = true;
});

// Checks system security clearance to open structural message
function verifySystemClearance() {
    if (missionState.game1Complete && missionState.game2Complete) {
        rewardSection.classList.remove('secured');
        rewardSection.style.opacity = "1";
        rewardSection.style.filter = "none";
        rewardSection.scrollIntoView({ behavior: 'smooth' });
    }
}

/* ==========================================
   GAME 1: GARGANTUA ACCRETION ORBIT ESCAPE
   ========================================== */
const canvas = document.getElementById('game1-canvas');
const ctx = canvas.getContext('2d');
const g1Overlay = document.getElementById('game1-ui');
const g1Btn = document.getElementById('start-game1-btn');

let g1AnimationId;
let game1Running = false;
let survivalTime = 0;
let timeRemaining = 15;

// Ship Vector Dynamics
let ship = { x: 50, y: 150, width: 25, height: 15, gravity: 0.22, thrust: -4.5, velocity: 0 };
let asteroids = [];
let spawnRate = 45;
let frames = 0;

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function spawnAsteroid() {
    let size = Math.random() * 20 + 8;
    asteroids.push({
        x: canvas.width + 20,
        y: Math.random() * (canvas.height - size),
        size: size,
        speed: Math.random() * 3 + 3
    });
}

function handleInput() {
    if (game1Running) {
        ship.velocity = ship.thrust;
    }
}
canvas.addEventListener('mousedown', handleInput);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handleInput(); });

function runGame1() {
    if (!game1Running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    frames++;
    if (frames % spawnRate === 0) spawnAsteroid();

    // Physics Update Loop
    ship.velocity += ship.gravity;
    ship.y += ship.velocity;

    // Boundary constraints matching extreme gravitational pull
    if (ship.y > canvas.height - ship.height) ship.y = canvas.height - ship.height;
    if (ship.y < 0) { ship.y = 0; ship.velocity = 0; }

    // Render Endurance Vessel
    ctx.fillStyle = "#00e5ff";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#00e5ff";
    ctx.fillRect(ship.x, ship.y, ship.width, ship.height);
    
    // Draw cross thruster aesthetic lines
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath(); ctx.moveTo(ship.x, ship.y + 7); ctx.lineTo(ship.x - 10, ship.y + 7); ctx.stroke();

    // Loop processing asteroids
    ctx.fillStyle = "#ff5500";
    ctx.shadowColor = "#ff5500";
    for (let i = asteroids.length - 1; i >= 0; i--) {
        let a = asteroids[i];
        a.x -= a.speed;
        
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
        ctx.fill();

        // Hitbox Collision Detection Routine
        if (a.x - a.size < ship.x + ship.width && a.x + a.size > ship.x &&
            a.y - a.size < ship.y + ship.height && a.y + a.size > ship.y) {
            endGame1(false);
            return;
        }

        if (a.x < -20) asteroids.splice(i, 1);
    }
    ctx.shadowBlur = 0; // reset blur

    // Telemetry Clock Progress Metrics
    if (frames % 60 === 0) {
        timeRemaining--;
        if (timeRemaining <= 0) {
            endGame1(true);
            return;
        }
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Share Tech Mono";
    ctx.fillText(`ORBIT STABILIZATION RANGE: ${timeRemaining}s`, 15, 25);

    g1AnimationId = requestAnimationFrame(runGame1);
}

g1Btn.addEventListener('click', () => {
    g1Overlay.style.display = 'none';
    game1Running = true;
    timeRemaining = 15;
    ship.y = 150;
    ship.velocity = 0;
    asteroids = [];
    frames = 0;
    resizeCanvas();
    runGame1();
});

function endGame1(isWin) {
    game1Running = false;
    cancelAnimationFrame(g1AnimationId);
    g1Overlay.style.display = 'flex';
    
    if (isWin) {
        badgeG1.textContent = "MISSION 1: ESCAPED";
        badgeG1.classList.remove('locked');
        badgeG1.classList.add('unlocked');
        g1Overlay.innerHTML = "<p style='color:#00ff66; font-size:1.2rem;'>GRAVITATIONAL ACCRETION ESCAPED SECURELY.</p>";
        missionState.game1Complete = true;
        verifySystemClearance();
    } else {
        g1Btn.textContent = "RE-ATTEMPT ORBIT ESCAPE";
    }
}

/* ==========================================
   GAME 2: ENDURANCE DOCKING ALIGNMENT SYNC
   ========================================== */
const dockInnerRing = document.getElementById('docking-ring-inner');
const dockBtn = document.getElementById('dock-btn');
const startG2Btn = document.getElementById('start-game2-btn');
const scoreDisplay = document.getElementById('dock-score');

let currentAngle = 0;
let rotationSpeed = 3;
let score = 0;
let game2Running = false;
let g2AnimationId;

function runGame2() {
    if (!game2Running) return;
    currentAngle = (currentAngle + rotationSpeed) % 360;
    dockInnerRing.style.transform = `rotate(${currentAngle}deg)`;
    g2AnimationId = requestAnimationFrame(runGame2);
}

startG2Btn.addEventListener('click', () => {
    startG2Btn.style.display = 'none';
    dockBtn.disabled = false;
    game2Running = true;
    score = 0;
    scoreDisplay.textContent = score;
    rotationSpeed = 0.5;
    runGame2();
});

dockBtn.addEventListener('click', () => {
    if (!game2Running) return;

    // Target angle zone configured closely around 0/360deg alignment vectors
    // Inner ring indicator node sits at apex axis position
    let targetZone = (currentAngle >= 342 || currentAngle <= 18);

    if (targetZone) {
        score++;
        scoreDisplay.textContent = score;
        // Increase structural velocity to intensify sequence operations difficulty
        rotationSpeed += 1;
        
        // Brief success feedback layout indicators
        dockInnerRing.style.borderColor = "#00ff66";
        setTimeout(() => { dockInnerRing.style.borderColor = "var(--neon-blue)"; }, 300);

        if (score >= 3) {
            endGame2(true);
        }
    } else {
        // Structural Failure Reaction
        dockInnerRing.style.borderColor = "#ff5500";
        setTimeout(() => { dockInnerRing.style.borderColor = "var(--neon-blue)"; }, 300);
        endGame2(false);
    }
});

function endGame2(isWin) {
    game2Running = false;
    cancelAnimationFrame(g2AnimationId);
    
    if (isWin) {
        dockBtn.disabled = true;
        badgeG2.textContent = "MISSION 2: DOCKED";
        badgeG2.classList.remove('locked');
        badgeG2.classList.add('unlocked');
        scoreDisplay.parentNode.innerHTML = "<span style='color:#00ff66;'>LOCK SYSTEM TERMINATED // PERFECT ALIGNMENT</span>";
        missionState.game2Complete = true;
        verifySystemClearance();
    } else {
        dockBtn.disabled = true;
        startG2Btn.style.display = 'inline-block';
        startG2Btn.textContent = "RE-SYNC LINKAGE REGIME";
        scoreDisplay.textContent = "CRITICAL DE-SYNCHRONIZATION RESEETING...";
        score = 0;
    }
}