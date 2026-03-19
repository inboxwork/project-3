// =============== إعدادات اللعبة ===============
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// موارد اللاعب
let gold = 100;
let score = 0;
let level = 1;

// اللاعب
let player = {
    x: 350,
    y: 200,
    radius: 20,
    speed: 3,
    color: '#4ecdc4'
};

// الكنوز
let treasures = [];
let maxTreasures = 3;

// التحسينات
let upgrades = {
    speed: { level: 0, price: 50, maxLevel: 3, bought: false },
    magnet: { level: 0, price: 80, maxLevel: 2, bought: false },
    value: { level: 0, price: 100, maxLevel: 2, bought: false }
};

// مفاتيح الحركة
let keys = {};

// وقت اللعبة
let gameTime = 0;

// متغيرات المؤقت - 30 ثانية
let timeLeft = 30;
let timerRunning = true;
let gameActive = true;

// أعلى نتيجة
let highScore = 0;

// =============== أحداث الكيبورد ===============
window.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// =============== حركة اللاعب ===============
function movePlayer() {
    if (!gameActive) return;
    
    let speed = player.speed + (upgrades.speed.level * 1.5);
    
    if (keys['ArrowRight'] || keys['d'] || keys['D']) player.x += speed;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) player.x -= speed;
    if (keys['ArrowUp'] || keys['w'] || keys['W']) player.y -= speed;
    if (keys['ArrowDown'] || keys['s'] || keys['S']) player.y += speed;
    
    // حدود الخريطة
    player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));
}

// =============== صنع كنز جديد ===============
function spawnTreasure() {
    if (!gameActive) return;
    if (treasures.length >= maxTreasures) return;
    
    const valueMultiplier = upgrades.value.level > 0 ? 2 : 1;
    
    treasures.push({
        x: Math.random() * (canvas.width - 40) + 20,
        y: Math.random() * (canvas.height - 40) + 20,
        radius: 10,
        value: Math.floor(Math.random() * 20 + 10) * valueMultiplier,
        type: Math.floor(Math.random() * 3),
        angle: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.5
    });
}

// =============== تحريك الكنوز ===============
function moveTreasures() {
    if (!gameActive) return;
    
    for (let t of treasures) {
        t.angle += t.speed * 0.02;
        t.x += Math.cos(t.angle) * 0.3;
        t.y += Math.sin(t.angle) * 0.3;
        
        t.x = Math.max(t.radius, Math.min(canvas.width - t.radius, t.x));
        t.y = Math.max(t.radius, Math.min(canvas.height - t.radius, t.y));
    }
}

// =============== جمع الكنوز ===============
function collectTreasures() {
    if (!gameActive) return;
    
    for (let i = treasures.length - 1; i >= 0; i--) {
        const t = treasures[i];
        
        const dx = player.x - t.x;
        const dy = player.y - t.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        let collectDistance = player.radius + t.radius;
        if (upgrades.magnet.level > 0) {
            collectDistance += 50;
        }
        
        if (distance < collectDistance) {
            gold += t.value;
            score += t.value;
            
            if (t.value > 30) {
                document.getElementById('message').innerHTML = '✨ كنز نادر! +' + t.value;
            } else {
                document.getElementById('message').innerHTML = '💰 جمعت ' + t.value + ' ذهب';
            }
            
            treasures.splice(i, 1);
            
            if (Math.floor(score / 100) + 1 > level) {
                level = Math.floor(score / 100) + 1;
                maxTreasures = 3 + level;
                document.getElementById('message').innerHTML = '🎉 مستوى جديد! ' + level;
            }
        }
    }
}

// =============== شراء تحسين ===============
function buyUpgrade(type) {
    if (!gameActive) return;
    
    const upgrade = upgrades[type];
    
    if (upgrade.level >= upgrade.maxLevel) {
        document.getElementById('message').innerHTML = '❌ وصلتي لأقصى مستوى!';
        return;
    }
    
    let price = upgrade.price * (upgrade.level + 1);
    
    if (gold >= price) {
        gold -= price;
        upgrade.level++;
        
        document.getElementById(type + '-price').innerHTML = '💰 ' + (upgrade.price * (upgrade.level + 1));
        
        if (type === 'speed') document.getElementById('message').innerHTML = '⚡ سرعتك زادت!';
        if (type === 'magnet') document.getElementById('message').innerHTML = '🧲 المغناطيس شغال!';
        if (type === 'value') document.getElementById('message').innerHTML = '💎 الكنوز أغلى الآن!';
        
        if (upgrade.level >= upgrade.maxLevel) {
            document.getElementById(type + '-card').classList.add('disabled');
        }
    } else {
        document.getElementById('message').innerHTML = '❌ محتاجة ذهب أكثر!';
    }
}

// =============== نهاية اللعبة ===============
function gameOver() {
    gameActive = false;
    timerRunning = false;
    
    document.getElementById('finalGold').innerHTML = gold;
    document.getElementById('finalScore').innerHTML = score;
    document.getElementById('finalLevel').innerHTML = level;
    
    const congratsElement = document.getElementById('congratsMessage');
    
    if (gold >= 500) {
        congratsElement.innerHTML = '🏆 مبروك! أنتِ بطلة عالمية! أعلى مكسب تم تجميعه! 🏆';
        congratsElement.style.color = 'gold';
    } else if (gold >= 300) {
        congratsElement.innerHTML = '🌟 ممتاز! أداء رائع! تستحقي التقدير! 🌟';
        congratsElement.style.color = 'silver';
    } else if (gold >= 150) {
        congratsElement.innerHTML = '👏 عمل رائع! استمري في التدريب! 👏';
        congratsElement.style.color = '#4ecdc4';
    } else {
        congratsElement.innerHTML = '💪 لا تستسلمي! حاولي مرة أخرى! 💪';
        congratsElement.style.color = '#ff6b6b';
    }
    
    if (score > highScore) {
        highScore = score;
    }
    
    document.getElementById('gameOverModal').style.display = 'flex';
}

// =============== إخفاء المودال وإعادة التشغيل ===============
function hideModalAndRestart() {
    document.getElementById('gameOverModal').style.display = 'none';
    restartGame();
}

// =============== إعادة تشغيل ===============
function restartGame() {
    gold = 100;
    score = 0;
    level = 1;
    player.x = 350;
    player.y = 200;
    treasures = [];
    maxTreasures = 3;
    timeLeft = 30;
    gameActive = true;
    timerRunning = true;
    
    upgrades = {
        speed: { level: 0, price: 50, maxLevel: 3, bought: false },
        magnet: { level: 0, price: 80, maxLevel: 2, bought: false },
        value: { level: 0, price: 100, maxLevel: 2, bought: false }
    };
    
    document.getElementById('speed-card').classList.remove('disabled');
    document.getElementById('magnet-card').classList.remove('disabled');
    document.getElementById('value-card').classList.remove('disabled');
    
    document.getElementById('speed-price').innerHTML = '💰 50';
    document.getElementById('magnet-price').innerHTML = '💰 80';
    document.getElementById('value-price').innerHTML = '💰 100';
    
    document.getElementById('message').innerHTML = '🎮 لعبة جديدة!';
    document.getElementById('timerDisplay').innerHTML = '⏱️ 30';
    
    for (let i = 0; i < 3; i++) {
        spawnTreasure();
    }
}

// =============== الرسم ===============
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // رسم الخلفية
    ctx.strokeStyle = 'rgba(78, 205, 196, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }
    
    // رسم الكنوز
    for (let t of treasures) {
        if (t.value > 30) {
            ctx.fillStyle = '#ffd700';
            ctx.shadowColor = 'gold';
        } else if (t.value > 20) {
            ctx.fillStyle = '#c0c0c0';
            ctx.shadowColor = 'silver';
        } else {
            ctx.fillStyle = '#cd7f32';
            ctx.shadowColor = 'brown';
        }
        
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        ctx.shadowBlur = 5;
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.value, t.x, t.y);
    }
    
    // رسم اللاعب
    ctx.shadowBlur = 20;
    ctx.shadowColor = player.color;
    
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x - 7, player.y - 5, 5, 0, Math.PI * 2);
    ctx.arc(player.x + 7, player.y - 5, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(player.x - 7, player.y - 5, 3, 0, Math.PI * 2);
    ctx.arc(player.x + 7, player.y - 5, 3, 0, Math.PI * 2);
    ctx.fill();
    
    if (upgrades.magnet.level > 0 && gameActive) {
        ctx.strokeStyle = 'rgba(78, 205, 196, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius + 50, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    ctx.shadowBlur = 0;
    
    // رسم المؤقت
    ctx.fillStyle = timeLeft < 10 ? '#ff6b6b' : 'white';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('⏱️ ' + timeLeft, 550, 50);
    
    // تحديث الإحصائيات
    document.getElementById('gold').innerHTML = gold;
    document.getElementById('score').innerHTML = score;
    document.getElementById('level').innerHTML = level;
}

// =============== حلقة اللعبة ===============
function gameLoop() {
    gameTime++;
    
    if (gameTime % 60 === 0 && timerRunning && gameActive) {
        timeLeft--;
        document.getElementById('timerDisplay').innerHTML = '⏱️ ' + timeLeft;
        
        if (timeLeft <= 0) {
            gameOver();
        }
    }
    
    if (gameActive) {
        movePlayer();
        moveTreasures();
        
        if (gameTime % 60 === 0 && treasures.length < maxTreasures) {
            spawnTreasure();
        }
        
        collectTreasures();
    }
    
    draw();
    
    requestAnimationFrame(gameLoop);
}

// بدء اللعبة
for (let i = 0; i < 3; i++) {
    spawnTreasure();
}
gameLoop();