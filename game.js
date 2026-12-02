// Çağlar Boyu Savaş — Oyun Motoru & WebRTC Senkronizasyonu

const ERAS = [
  {
    name: 'Taş Devri',
    evolveCost: 400,
    castleColor: '#78716c',
    turretCost: 100,
    turretDmg: 12,
    units: [
      { id: 'club', name: 'Sopalı', icon: '🦴', cost: 25, hp: 60, dmg: 8, speed: 1.4, range: 28, cooldown: 40, color: '#d97706' },
      { id: 'slinger', name: 'Sapanlı', icon: '🪨', cost: 45, hp: 40, dmg: 10, speed: 1.2, range: 130, cooldown: 55, color: '#b45309' },
      { id: 'dino', name: 'Dino Binici', icon: '🦖', cost: 110, hp: 160, dmg: 22, speed: 1.6, range: 36, cooldown: 50, color: '#15803d' }
    ]
  },
  {
    name: 'Orta Çağ',
    evolveCost: 900,
    castleColor: '#64748b',
    turretCost: 200,
    turretDmg: 22,
    units: [
      { id: 'knight', name: 'Şövalye', icon: '⚔️', cost: 60, hp: 130, dmg: 18, speed: 1.5, range: 32, cooldown: 38, color: '#475569' },
      { id: 'archer', name: 'Okçu', icon: '🏹', cost: 90, hp: 80, dmg: 20, speed: 1.3, range: 160, cooldown: 45, color: '#0369a1' },
      { id: 'catapult', name: 'Mancınık', icon: '🪵', cost: 200, hp: 260, dmg: 45, speed: 0.9, range: 190, cooldown: 85, color: '#92400e' }
    ]
  },
  {
    name: 'Rönesans',
    evolveCost: 1800,
    castleColor: '#a16207',
    turretCost: 350,
    turretDmg: 35,
    units: [
      { id: 'musketeer', name: 'Tüfekçi', icon: '🔫', cost: 110, hp: 170, dmg: 30, speed: 1.5, range: 150, cooldown: 42, color: '#1d4ed8' },
      { id: 'cavalry', name: 'Süvari', icon: '🐎', cost: 180, hp: 280, dmg: 40, speed: 2.1, range: 36, cooldown: 35, color: '#b91c1c' },
      { id: 'cannon', name: 'Topçu', icon: '💣', cost: 340, hp: 380, dmg: 75, speed: 0.95, range: 220, cooldown: 80, color: '#1e293b' }
    ]
  },
  {
    name: 'Modern Çağ',
    evolveCost: 3200,
    castleColor: '#334155',
    turretCost: 600,
    turretDmg: 55,
    units: [
      { id: 'soldier', name: 'Piyade', icon: '🪖', cost: 180, hp: 260, dmg: 45, speed: 1.7, range: 170, cooldown: 30, color: '#15803d' },
      { id: 'sniper', name: 'Keskin Nişancı', icon: '🎯', cost: 280, hp: 180, dmg: 85, speed: 1.4, range: 270, cooldown: 65, color: '#0f172a' },
      { id: 'tank', name: 'Tank', icon: '🛡️', cost: 550, hp: 750, dmg: 110, speed: 1.1, range: 180, cooldown: 70, color: '#3f6212' }
    ]
  },
  {
    name: 'Gelecek Çağı',
    evolveCost: 999999,
    castleColor: '#0ea5e9',
    turretCost: 1000,
    turretDmg: 90,
    units: [
      { id: 'cyborg', name: 'Siborg', icon: '🤖', cost: 300, hp: 450, dmg: 75, speed: 1.9, range: 180, cooldown: 25, color: '#0284c7' },
      { id: 'laser', name: 'Lazer Birlik', icon: '⚡', cost: 480, hp: 350, dmg: 120, speed: 1.6, range: 260, cooldown: 40, color: '#7c3aed' },
      { id: 'mech', name: 'Titan Mech', icon: '🦾', cost: 950, hp: 1400, dmg: 200, speed: 1.2, range: 200, cooldown: 55, color: '#db2777' }
    ]
  }
];

const CANVAS_W = 1200;
const CANVAS_H = 520;
const GROUND_Y = 340;
const CASTLE_W = 100;
const CASTLE_H = 160;
const P1_CASTLE_X = 30;
const P2_CASTLE_X = CANVAS_W - 30 - CASTLE_W;

const rtc = new WebRTCManager();
let isSingleplayer = false;
let mySide = 1; // 1 = Sol (Host / Bot'a karşı), 2 = Sağ (Guest)
let gameRunning = false;
let animFrameId = null;

// Oyun Durumu
let state = null;

function initGameState(p1Name, p2Name) {
  state = {
    p1: { name: p1Name, hp: 500, maxHp: 500, era: 0, gold: 150, xp: 0, turret: false, turretCd: 0, specialCd: 0 },
    p2: { name: p2Name, hp: 500, maxHp: 500, era: 0, gold: 150, xp: 0, turret: false, turretCd: 0, specialCd: 0 },
    units: [],
    projectiles: [],
    effects: [],
    tick: 0
  };
}

// DOM Elemanları
const lobbyScreen = document.getElementById('lobby-screen');
const gameScreen = document.getElementById('game-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const firebaseWarning = document.getElementById('firebase-warning');
const openRoomsList = document.getElementById('open-rooms-list');
const roomStatus = document.getElementById('room-status');
const statusText = document.getElementById('status-text');
const roomCodeDisplay = document.getElementById('room-code-display');

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Başlangıç
window.addEventListener('DOMContentLoaded', () => {
  if (!isFirebaseConfigured) {
    firebaseWarning.classList.remove('hidden');
    openRoomsList.innerHTML = '<p class="muted">Firebase yapılandırılmadığı için odalar listelenemiyor.</p>';
  } else {
    rtc.listOpenRooms((rooms) => {
      if (rooms.length === 0) {
        openRoomsList.innerHTML = '<p class="muted">Şu anda açık oda yok. İlk odayı sen kur!</p>';
        return;
      }
      openRoomsList.innerHTML = '';
      rooms.forEach((r) => {
        const div = document.createElement('div');
        div.className = 'room-item';
        div.innerHTML = `
          <span>🏰 <b>${r.hostName}</b> (${r.id})</span>
          <button class="btn accent" style="padding:4px 10px;font-size:0.8rem;" onclick="joinRoomById('${r.id}')">Katıl</button>
        `;
        openRoomsList.appendChild(div);
      });
    });
  }
});

// Lobi Butonları
document.getElementById('btn-singleplayer').addEventListener('click', () => {
  const name = document.getElementById('player-name').value.trim() || 'Komutan';
  isSingleplayer = true;
  mySide = 1;
  document.getElementById('conn-badge').textContent = '🤖 Bot Modu';
  startGame(name, 'Yapay Zeka');
});

document.getElementById('btn-create-room').addEventListener('click', async () => {
  if (!isFirebaseConfigured) {
    alert('Online oda kurmak için firebase-config.js dosyasını doldurmalısınız!');
    return;
  }
  const name = document.getElementById('player-name').value.trim() || 'Komutan';
  isSingleplayer = false;
  mySide = 1;
  roomStatus.classList.remove('hidden');
  statusText.textContent = 'Oda oluşturuluyor...';

  try {
    const code = await rtc.createRoom(name);
    statusText.textContent = 'Rakip bekleniyor... Oda kodunu paylaş:';
    roomCodeDisplay.textContent = code;
    roomCodeDisplay.classList.remove('hidden');

    rtc.onConnected = () => {
      document.getElementById('conn-badge').textContent = '🟢 P2P Bağlı';
      rtc.send({ type: 'hello', name });
      startGame(name, 'Rakip');
    };
    setupRtcHandlers();
  } catch (err) {
    statusText.textContent = 'Hata: ' + err.message;
  }
});

document.getElementById('btn-join-room').addEventListener('click', () => {
  const code = document.getElementById('room-code-input').value.trim();
  if (code) joinRoomById(code);
});

window.joinRoomById = async function (code) {
  if (!isFirebaseConfigured) {
    alert('Online odaya katılmak için firebase-config.js dosyasını doldurmalısınız!');
    return;
  }
  const name = document.getElementById('player-name').value.trim() || 'Misafir';
  isSingleplayer = false;
  mySide = 2;
  roomStatus.classList.remove('hidden');
  statusText.textContent = `${code} odasına bağlanılıyor...`;

  try {
    const hostName = await rtc.joinRoom(code, name);
    rtc.onConnected = () => {
      document.getElementById('conn-badge').textContent = '🟢 P2P Bağlı';
      rtc.send({ type: 'hello', name });
      startGame(hostName, name);
    };
    setupRtcHandlers();
  } catch (err) {
    statusText.textContent = 'Hata: ' + err.message;
  }
};

function setupRtcHandlers() {
  rtc.onMessage = (msg) => {
    if (!state) return;
    if (msg.type === 'hello') {
      if (mySide === 1) state.p2.name = msg.name;
      else state.p1.name = msg.name;
      updateHud();
    } else if (msg.type === 'spawn') {
      spawnUnit(msg.side, msg.unitIndex, true);
    } else if (msg.type === 'turret') {
      buyTurret(msg.side, true);
    } else if (msg.type === 'evolve') {
      evolveEra(msg.side, true);
    } else if (msg.type === 'special') {
      triggerSpecial(msg.side, true);
    }
  };

  rtc.onDisconnected = () => {
    if (gameRunning) {
      document.getElementById('conn-badge').textContent = '🔴 Bağlantı Koptu';
    }
  };
}

function startGame(p1Name, p2Name) {
  lobbyScreen.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  initGameState(p1Name, p2Name);
  renderUnitButtons();
  updateHud();
  gameRunning = true;

  if (animFrameId) cancelAnimationFrame(animFrameId);
  gameLoop();
}

document.getElementById('btn-back-lobby').addEventListener('click', () => {
  location.reload();
});

// Kontroller
function renderUnitButtons() {
  const container = document.getElementById('unit-buttons');
  container.innerHTML = '';
  const me = mySide === 1 ? state.p1 : state.p2;
  const eraData = ERAS[me.era];

  eraData.units.forEach((u, idx) => {
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.innerHTML = `${u.icon} ${u.name} (${u.cost}💰)`;
    btn.onclick = () => spawnUnit(mySide, idx, false);
    container.appendChild(btn);
  });

  document.getElementById('turret-cost').textContent = eraData.turretCost;
  document.getElementById('evolve-cost').textContent = me.era < ERAS.length - 1 ? eraData.evolveCost : 'MAX';
}

document.getElementById('btn-buy-turret').onclick = () => buyTurret(mySide, false);
document.getElementById('btn-evolve').onclick = () => evolveEra(mySide, false);
document.getElementById('btn-special').onclick = () => triggerSpecial(mySide, false);

function spawnUnit(side, unitIndex, fromRemote) {
  const player = side === 1 ? state.p1 : state.p2;
  const unitDef = ERAS[player.era].units[unitIndex];
  if (!unitDef) return;

  if (!fromRemote) {
    if (player.gold < unitDef.cost) return;
    player.gold -= unitDef.cost;
    if (!isSingleplayer) rtc.send({ type: 'spawn', side, unitIndex });
  } else {
    player.gold = Math.max(0, player.gold - unitDef.cost);
  }

  state.units.push({
    side,
    x: side === 1 ? P1_CASTLE_X + CASTLE_W : P2_CASTLE_X,
    y: GROUND_Y,
    hp: unitDef.hp,
    maxHp: unitDef.hp,
    dmg: unitDef.dmg,
    speed: unitDef.speed,
    range: unitDef.range,
    cooldown: unitDef.cooldown,
    cdTimer: 0,
    color: unitDef.color,
    icon: unitDef.icon,
    cost: unitDef.cost
  });
}

function buyTurret(side, fromRemote) {
  const player = side === 1 ? state.p1 : state.p2;
  const cost = ERAS[player.era].turretCost;
  if (player.turret) return;

  if (!fromRemote) {
    if (player.gold < cost) return;
    player.gold -= cost;
    if (!isSingleplayer) rtc.send({ type: 'turret', side });
  }
  player.turret = true;
}

function evolveEra(side, fromRemote) {
  const player = side === 1 ? state.p1 : state.p2;
  if (player.era >= ERAS.length - 1) return;
  const cost = ERAS[player.era].evolveCost;

  if (!fromRemote) {
    if (player.xp < cost) return;
    player.xp -= cost;
    if (!isSingleplayer) rtc.send({ type: 'evolve', side });
  }
  player.era++;
  player.maxHp += 250;
  player.hp += 250;
  if (side === mySide) renderUnitButtons();
}

function triggerSpecial(side, fromRemote) {
  const player = side === 1 ? state.p1 : state.p2;
  if (player.specialCd > 0) return;

  if (!fromRemote && !isSingleplayer) {
    rtc.send({ type: 'special', side });
  }
  player.specialCd = 600; // 10 saniye

  // Meteor Yağmuru: Rakip birimlere hasar ver
  for (let i = 0; i < 6; i++) {
    const targetX = 200 + Math.random() * (CANVAS_W - 400);
    state.effects.push({ x: targetX, y: 0, targetY: GROUND_Y, life: 30, type: 'meteor' });
  }
  state.units.forEach((u) => {
    if (u.side !== side) {
      u.hp -= 60 + player.era * 30;
    }
  });
}

// Oyun Döngüsü
function gameLoop() {
  if (!gameRunning) return;
  update();
  draw();
  animFrameId = requestAnimationFrame(gameLoop);
}

function update() {
  state.tick++;

  // Pasif Altın & Cooldown
  if (state.tick % 20 === 0) {
    state.p1.gold += 3 + state.p1.era * 2;
    state.p2.gold += 3 + state.p2.era * 2;
  }
  if (state.p1.specialCd > 0) state.p1.specialCd--;
  if (state.p2.specialCd > 0) state.p2.specialCd--;

  // Bot Yapay Zekası
  if (isSingleplayer && state.tick % 90 === 0) {
    const bot = state.p2;
    if (bot.era < ERAS.length - 1 && bot.xp >= ERAS[bot.era].evolveCost) {
      evolveEra(2, false);
    } else if (!bot.turret && bot.gold >= ERAS[bot.era].turretCost && Math.random() < 0.3) {
      buyTurret(2, false);
    } else {
      const idx = Math.floor(Math.random() * 3);
      if (bot.gold >= ERAS[bot.era].units[idx].cost) {
        spawnUnit(2, idx, false);
      }
    }
  }

  // Kule Ateşi
  [1, 2].forEach((side) => {
    const p = side === 1 ? state.p1 : state.p2;
    if (!p.turret) return;
    if (p.turretCd > 0) {
      p.turretCd--;
      return;
    }
    const castleX = side === 1 ? P1_CASTLE_X + CASTLE_W : P2_CASTLE_X;
    const target = state.units.find((u) => u.side !== side && Math.abs(u.x - castleX) < 320);
    if (target) {
      p.turretCd = 45;
      state.projectiles.push({
        x: castleX,
        y: GROUND_Y - CASTLE_H + 20,
        tx: target.x,
        ty: target.y - 20,
        side,
        dmg: ERAS[p.era].turretDmg,
        speed: 9
      });
    }
  });

  // Birim Hareketi ve Savaş
  state.units.forEach((u) => {
    if (u.cdTimer > 0) u.cdTimer--;
    const dir = u.side === 1 ? 1 : -1;

    // En yakın düşman birimi veya kale
    let targetUnit = null;
    let minDist = Infinity;
    state.units.forEach((other) => {
      if (other.side !== u.side && other.hp > 0) {
        const d = (other.x - u.x) * dir;
        if (d > 0 && d < minDist) {
          minDist = d;
          targetUnit = other;
        }
      }
    });

    const enemyCastleX = u.side === 1 ? P2_CASTLE_X : P1_CASTLE_X + CASTLE_W;
    const castleDist = (enemyCastleX - u.x) * dir;

    if (targetUnit && minDist <= u.range) {
      if (u.cdTimer <= 0) {
        targetUnit.hp -= u.dmg;
        u.cdTimer = u.cooldown;
      }
    } else if (castleDist <= u.range) {
      if (u.cdTimer <= 0) {
        if (u.side === 1) state.p2.hp -= u.dmg;
        else state.p1.hp -= u.dmg;
        u.cdTimer = u.cooldown;
      }
    } else {
      u.x += u.speed * dir;
    }
  });

  // Ölen Birimler -> Altın & XP
  state.units = state.units.filter((u) => {
    if (u.hp <= 0) {
      const killer = u.side === 1 ? state.p2 : state.p1;
      killer.gold += Math.floor(u.cost * 0.6);
      killer.xp += Math.floor(u.cost * 1.2);
      return false;
    }
    return true;
  });

  // Mermiler
  state.projectiles = state.projectiles.filter((proj) => {
    const dx = proj.tx - proj.x;
    const dy = proj.ty - proj.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 12) {
      const hit = state.units.find((u) => u.side !== proj.side && Math.abs(u.x - proj.tx) < 35);
      if (hit) hit.hp -= proj.dmg;
      return false;
    }
    proj.x += (dx / dist) * proj.speed;
    proj.y += (dy / dist) * proj.speed;
    return true;
  });

  // Efektler
  state.effects = state.effects.filter((ef) => {
    ef.life--;
    ef.y += (ef.targetY - ef.y) * 0.2;
    return ef.life > 0;
  });

  // Oyun Bitişi Kontrolü
  if (state.p1.hp <= 0 || state.p2.hp <= 0) {
    gameRunning = false;
    const p1Won = state.p2.hp <= 0;
    const iWon = (mySide === 1 && p1Won) || (mySide === 2 && !p1Won);
    document.getElementById('gameover-title').textContent = iWon ? '🏆 Zafer!' : '💀 Yenilgi!';
    document.getElementById('gameover-desc').textContent = iWon
      ? 'Rakibin kalesini yerle bir ettin!'
      : 'Kalen yıkıldı, bir dahaki sefere!';
    gameoverScreen.classList.remove('hidden');
  }

  if (state.tick % 5 === 0) updateHud();
}

function updateHud() {
  document.getElementById('p1-name-tag').textContent = state.p1.name;
  document.getElementById('p2-name-tag').textContent = state.p2.name;

  const p1Pct = Math.max(0, (state.p1.hp / state.p1.maxHp) * 100);
  const p2Pct = Math.max(0, (state.p2.hp / state.p2.maxHp) * 100);
  document.getElementById('p1-hp-bar').style.width = p1Pct + '%';
  document.getElementById('p2-hp-bar').style.width = p2Pct + '%';
  document.getElementById('p1-hp-text').textContent = `${Math.max(0, Math.floor(state.p1.hp))} / ${state.p1.maxHp}`;
  document.getElementById('p2-hp-text').textContent = `${Math.max(0, Math.floor(state.p2.hp))} / ${state.p2.maxHp}`;

  document.getElementById('p1-era-tag').textContent = ERAS[state.p1.era].name;
  document.getElementById('p2-era-tag').textContent = ERAS[state.p2.era].name;

  const me = mySide === 1 ? state.p1 : state.p2;
  document.getElementById('gold-display').textContent = Math.floor(me.gold);
  document.getElementById('xp-display').textContent = Math.floor(me.xp);

  const specBtn = document.getElementById('btn-special');
  specBtn.disabled = me.specialCd > 0;
  specBtn.textContent = me.specialCd > 0 ? `☄️ Bekle (${Math.ceil(me.specialCd / 60)}s)` : '☄️ Özel Güç';
}

function draw() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Modern Gökyüzü & Paralaks Arka Plan
  const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  skyGrad.addColorStop(0, '#0f172a');
  skyGrad.addColorStop(0.55, '#1e3a8a');
  skyGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

  // Güneş / Ay
  ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, 95, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(253, 224, 71, 0.2)';
  ctx.beginPath();
  ctx.arc(CANVAS_W * 0.5, 95, 54, 0, Math.PI * 2);
  ctx.fill();

  // Uzak Dağlar
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(180, GROUND_Y - 90);
  ctx.lineTo(380, GROUND_Y);
  ctx.lineTo(580, GROUND_Y - 115);
  ctx.lineTo(820, GROUND_Y);
  ctx.lineTo(1020, GROUND_Y - 85);
  ctx.lineTo(CANVAS_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Zemin
  const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  groundGrad.addColorStop(0, '#15803d');
  groundGrad.addColorStop(0.2, '#166534');
  groundGrad.addColorStop(1, '#052e16');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);

  // Kaleler
  drawCastle(P1_CASTLE_X, state.p1, 1);
  drawCastle(P2_CASTLE_X, state.p2, 2);

  // Birimler (Modern Vektör Karakterler)
  state.units.forEach((u) => {
    drawUnit(u);
  });

  // Mermiler
  state.projectiles.forEach((p) => {
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // Efektler
  state.effects.forEach((ef) => {
    if (ef.type === 'meteor') {
      const grad = ctx.createRadialGradient(ef.x, ef.y, 2, ef.x, ef.y, 22);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#ef4444');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawUnit(u) {
  const dir = u.side === 1 ? 1 : -1;
  const walk = Math.sin(state.tick * 0.25 + u.x * 0.05) * 5;
  const x = u.x;
  const y = u.y;

  ctx.save();
  // Gölge
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bacaklar
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 14);
  ctx.lineTo(x - 6 + walk, y - 2);
  ctx.moveTo(x + 4, y - 14);
  ctx.lineTo(x + 6 - walk, y - 2);
  ctx.stroke();

  // Gövde (Zırh / Renk)
  ctx.fillStyle = u.color;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 34, 20, 22, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Kafa
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(x, y - 41, 7, 0, Math.PI * 2);
  ctx.fill();

  // Kask / Şapka
  ctx.fillStyle = u.side === 1 ? '#38bdf8' : '#f87171';
  ctx.beginPath();
  ctx.arc(x, y - 43, 7.5, Math.PI, 0);
  ctx.fill();

  // Silah / Kalkan
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + dir * 8, y - 24);
  ctx.lineTo(x + dir * 20, y - 30 + (u.cdTimer > 0 ? 6 : 0));
  ctx.stroke();

  // Can barı
  const pct = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(x - 16, y - 56, 32, 5);
  ctx.fillStyle = u.side === 1 ? '#22c55e' : '#ef4444';
  ctx.fillRect(x - 16, y - 56, 32 * pct, 5);
  ctx.restore();
}

function drawCastle(x, player, side) {
  const color = ERAS[player.era].castleColor;
  ctx.save();
  // Kale Gövdesi
  const grad = ctx.createLinearGradient(x, GROUND_Y - CASTLE_H, x + CASTLE_W, GROUND_Y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(x, GROUND_Y - CASTLE_H, CASTLE_W, CASTLE_H);

  // Mazgallar
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x + i * 26, GROUND_Y - CASTLE_H - 12, 16, 12);
  }

  // Kapı
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(x + CASTLE_W / 2 - 16, GROUND_Y - 48, 32, 48, [16, 16, 0, 0]);
  ctx.fill();

  // Bayrak
  const flagX = x + CASTLE_W / 2;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(flagX, GROUND_Y - CASTLE_H - 12);
  ctx.lineTo(flagX, GROUND_Y - CASTLE_H - 46);
  ctx.stroke();

  ctx.fillStyle = side === 1 ? '#38bdf8' : '#ef4444';
  ctx.beginPath();
  ctx.moveTo(flagX, GROUND_Y - CASTLE_H - 46);
  ctx.lineTo(flagX + (side === 1 ? 24 : -24), GROUND_Y - CASTLE_H - 38);
  ctx.lineTo(flagX, GROUND_Y - CASTLE_H - 30);
  ctx.closePath();
  ctx.fill();

  // Savunma Kulesi
  if (player.turret) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(x + CASTLE_W / 2 - 14, GROUND_Y - CASTLE_H - 32, 28, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + CASTLE_W / 2 + (side === 1 ? 6 : -18), GROUND_Y - CASTLE_H - 25, 14, 6);
  }
  ctx.restore();
}
