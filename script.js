// Game State
let gameState = {
    coins: 0,
    level: 1,
    exp: 0,
    maxExp: 100,
    happy: 100,
    hunger: 100,
    energy: 100,
    isSleeping: false
};

// DOM Elements
const coinDisplay = document.querySelector('#coin-display .value');
const levelDisplay = document.querySelector('#level-display .value');
const expFill = document.getElementById('exp-fill');
const happyBar = document.getElementById('happy-bar');
const hungerBar = document.getElementById('hunger-bar');
const energyBar = document.getElementById('energy-bar');
const pet = document.getElementById('main-pet');
const petTrigger = document.getElementById('pet-trigger');
const heartsContainer = document.getElementById('hearts-container');

// Buttons
const feedBtn = document.getElementById('feed-btn');
const playBtn = document.getElementById('play-btn');
const sleepBtn = document.getElementById('sleep-btn');

// Constants
const FOOD_COST = 10;
const TICK_RATE = 3000; // 3 seconds

// Update UI
function updateUI() {
    coinDisplay.textContent = Math.floor(gameState.coins);
    levelDisplay.textContent = gameState.level;
    expFill.style.width = `${(gameState.exp / gameState.maxExp) * 100}%`;
    
    happyBar.style.width = `${gameState.happy}%`;
    hungerBar.style.width = `${gameState.hunger}%`;
    energyBar.style.width = `${gameState.energy}%`;

    // Visual indicators based on stats
    if (gameState.hunger < 30) hungerBar.style.backgroundColor = '#ef4444';
    else hungerBar.style.backgroundColor = 'var(--hunger-color)';

    if (gameState.isSleeping) {
        pet.style.opacity = '0.6';
        pet.style.filter = 'grayscale(0.5)';
    } else {
        pet.style.opacity = '1';
        pet.style.filter = 'none';
    }
}

// Stats Decay (Idle part)
function statsDecay() {
    if (gameState.isSleeping) {
        gameState.energy = Math.min(100, gameState.energy + 5);
        gameState.hunger = Math.max(0, gameState.hunger - 1);
        if (gameState.energy === 100) wakeUp();
    } else {
        gameState.hunger = Math.max(0, gameState.hunger - 2);
        gameState.happy = Math.max(0, gameState.happy - 1);
        gameState.energy = Math.max(0, gameState.energy - 0.5);
    }
    updateUI();
}

// Experience & Level Up
function gainExp(amount) {
    gameState.exp += amount;
    if (gameState.exp >= gameState.maxExp) {
        gameState.level++;
        gameState.exp = 0;
        gameState.maxExp = Math.floor(gameState.maxExp * 1.5);
        showToast(`Cấp độ mới! LV.${gameState.level} 🎉`);
        
        // Bonus for leveling up
        gameState.coins += gameState.level * 20;
    }
    updateUI();
}

// Actions
function petThyMèo(e) {
    if (gameState.isSleeping) {
        showToast("MeoMeo đang ngủ, đừng làm phiền...");
        return;
    }

    if (gameState.energy <= 0) {
        showToast("MeoMeo quá mệt để chơi...");
        return;
    }

    gameState.coins += 1;
    gameState.happy = Math.min(100, gameState.happy + 2);
    gameState.energy = Math.max(0, gameState.energy - 0.2);
    
    gainExp(2);
    createHeart(e);
    
    // Animation
    pet.classList.remove('idle');
    pet.classList.add('happy-anim');
    setTimeout(() => {
        pet.classList.remove('happy-anim');
        pet.classList.add('idle');
    }, 500);
}

function feed() {
    if (gameState.coins < FOOD_COST) {
        showToast("Không đủ tiền mua cá... 💰");
        return;
    }
    if (gameState.hunger >= 100) {
        showToast("MeoMeo no quá rồi! 🍞");
        return;
    }

    gameState.coins -= FOOD_COST;
    gameState.hunger = Math.min(100, gameState.hunger + 30);
    gainExp(5);
    showToast("Măm măm... Ngon quá! 🐟");
    updateUI();
}

function play() {
    if (gameState.energy < 20) {
        showToast("MeoMeo hết năng lượng rồi... ⚡");
        return;
    }
    
    gameState.happy = Math.min(100, gameState.happy + 40);
    gameState.energy -= 20;
    gainExp(15);
    showToast("Vui quá đi! 🧶");
    updateUI();
}

function toggleSleep() {
    gameState.isSleeping = !gameState.isSleeping;
    if (gameState.isSleeping) {
        showToast("MeoMeo đi ngủ đây... Khò khò...");
        sleepBtn.innerHTML = '<span class="btn-icon">☀️</span><span class="btn-text">Thức dậy</span>';
    } else {
        wakeUp();
    }
    updateUI();
}

function wakeUp() {
    gameState.isSleeping = false;
    showToast("Chào buổi sáng! ☀️");
    sleepBtn.innerHTML = '<span class="btn-icon">💤</span><span class="btn-text">Đi ngủ</span>';
    updateUI();
}

// Visual Effects
function createHeart(e) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.innerHTML = '❤️';
    
    // Position
    const rect = petTrigger.getBoundingClientRect();
    const x = e.clientX || (rect.left + rect.width / 2);
    const y = e.clientY || (rect.top + rect.height / 2);
    
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    
    // Random direction
    const tx = (Math.random() - 0.5) * 200;
    const ty = -100 - Math.random() * 100;
    heart.style.setProperty('--tx', `${tx}px`);
    heart.style.setProperty('--ty', `${ty}px`);
    
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1000);
}

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Event Listeners
petTrigger.addEventListener('click', petThyMèo);
feedBtn.addEventListener('click', feed);
playBtn.addEventListener('click', play);
sleepBtn.addEventListener('click', toggleSleep);

// Init
setInterval(statsDecay, TICK_RATE);
updateUI();
