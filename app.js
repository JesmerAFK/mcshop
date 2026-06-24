// --- FIREBASE CONFIGURATION ---
// TODO: Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBf-QiLYzQPcFS2XyF9-mu3phetgdT08OA",
  authDomain: "jmafk-hub-6ae02.firebaseapp.com",
  projectId: "jmafk-hub-6ae02",
  storageBucket: "jmafk-hub-6ae02.firebasestorage.app",
  messagingSenderId: "979574122551",
  appId: "1:979574122551:web:b81b056e610fe52769b7b2",
  measurementId: "G-GM1N0NESBM"
};

// Initialize Firebase safely
if (typeof firebase !== 'undefined') {
  try {
    firebase.initializeApp(firebaseConfig);
    try {
      firebase.analytics();
    } catch (ae) {
      console.warn("Firebase Analytics initialization ignored:", ae.message);
    }
    console.log("Firebase initialized");
  } catch (fe) {
    console.error("Firebase Init failed:", fe);
  }
} else {
  console.warn("Firebase SDK not found. Fallback to offline local auth.");
}

// --- RETRO MINECRAFT SOUND SYNTHESIZER ---
const playSound = (type) => {
  if (localStorage.getItem('mcshop_sound_enabled') === 'false') return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.05);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.06);
    } 
    else if (type === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.start(now);
      osc.stop(now + 0.03);
    }
    else if (type === 'chest_open') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.linearRampToValueAtTime(220, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    else if (type === 'chest_close') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    else if (type === 'purchase') {
      // Minecraft experience level-up chime!
      const notes = [261.6, 329.6, 392.0, 523.3, 659.3, 784.0, 1046.5];
      notes.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + idx * 0.08);
        g.gain.setValueAtTime(0.12, now + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.14);
        o.start(now + idx * 0.08);
        o.stop(now + idx * 0.08 + 0.16);
      });
    }
    else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(85, now);
      osc.frequency.linearRampToValueAtTime(55, now + 0.24);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    }
    else if (type === 'heart') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (err) {
    console.error("Audio error:", err);
  }
};

// Global audio event bindings
document.addEventListener('click', (e) => {
  if (e.target.closest('.nav-btn') || e.target.closest('.category-tab') || e.target.closest('.sidebar-icon') || e.target.closest('.scroll-card') || e.target.closest('.small-card') || e.target.closest('.coin-package')) {
    const isCart = e.target.closest('#cartBtn') || e.target.closest('#closeCartBtn');
    if (!isCart) playSound('click');
  }
});

document.addEventListener('mouseover', (e) => {
  const target = e.target.closest('.nav-btn') || e.target.closest('.category-tab') || e.target.closest('.sidebar-icon') || e.target.closest('.scroll-card') || e.target.closest('.small-card');
  if (target) {
    if (window.lastHoveredElement !== target) {
      window.lastHoveredElement = target;
      playSound('hover');
    }
  }
});

document.addEventListener('mouseout', (e) => {
  const target = e.target.closest('.nav-btn') || e.target.closest('.category-tab') || e.target.closest('.sidebar-icon') || e.target.closest('.scroll-card') || e.target.closest('.small-card');
  if (target) {
    window.lastHoveredElement = null;
  }
});

// Helper for local authentication fallback session
function loginLocalSession(localUser) {
  const user = {
    username: localUser.username,
    email: localUser.email,
    uid: localUser.uid,
    verified: true,
    coins: parseInt(localStorage.getItem('mcshop_coins')) || 8400,
    history: JSON.parse(localStorage.getItem('mcshop_history')) || []
  };
  
  CURRENT_USER = user;
  localStorage.setItem('mcshop_current_user', JSON.stringify(user));
  localStorage.setItem('mcshop_username', user.username);
  localStorage.setItem('mcshop_coins', user.coins);
  localStorage.setItem('mcshop_history', JSON.stringify(user.history));
  localStorage.removeItem('mcshop_firebase_active');
  
  USER_COINS = user.coins;
  updateCoinDisplay();
  updateProfileUI();
}

// --------------------------------

// --- BACKEND SYNC INTERCEPTOR ---
const originalSetItem = localStorage.setItem.bind(localStorage);
const originalGetItem = localStorage.getItem.bind(localStorage);
window.pendingSync = window.pendingSync || {};

// Virtualize localStorage.getItem to support in-memory values when quota is exceeded
localStorage.getItem = function(key) {
  if (key === 'mcshop_items' || key === 'mcshop_comments' || key === 'mcshop_pre_orders' || key === 'mcshop_discord') {
    if (window.pendingSync[key] !== undefined) {
      return window.pendingSync[key];
    }
  }
  return originalGetItem(key);
};

localStorage.setItem = function(key, value) {
  if (key === 'mcshop_items' || key === 'mcshop_comments' || key === 'mcshop_pre_orders' || key === 'mcshop_discord') {
    window.pendingSync[key] = value;
  }
  try {
    originalSetItem(key, value);
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22 || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      console.warn("localStorage quota exceeded for key: " + key + ". Using in-memory fallback.");
    } else {
      console.error("localStorage.setItem failed:", e);
    }
  }
  if (key === 'mcshop_items' || key === 'mcshop_comments' || key === 'mcshop_pre_orders' || key === 'mcshop_discord') {
    clearTimeout(window.syncTimeout);
    window.isSyncing = true;
    window.syncTimeout = setTimeout(() => {
      let itemsVal = null;
      let commentsVal = {};
      let preOrdersVal = [];
      let discordVal = {};
      try { itemsVal = window.pendingSync['mcshop_items'] ? JSON.parse(window.pendingSync['mcshop_items']) : JSON.parse(localStorage.getItem('mcshop_items') || 'null'); } catch(err) {}
      try { commentsVal = window.pendingSync['mcshop_comments'] ? JSON.parse(window.pendingSync['mcshop_comments']) : JSON.parse(localStorage.getItem('mcshop_comments') || '{}'); } catch(err) {}
      try { preOrdersVal = window.pendingSync['mcshop_pre_orders'] ? JSON.parse(window.pendingSync['mcshop_pre_orders']) : JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]'); } catch(err) {}
      try { discordVal = window.pendingSync['mcshop_discord'] ? JSON.parse(window.pendingSync['mcshop_discord']) : JSON.parse(localStorage.getItem('mcshop_discord') || '{}'); } catch(err) {}

      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsVal,
          comments: commentsVal,
          pre_orders: preOrdersVal,
          discord: discordVal
        })
      })
      .then(() => {
        window.isSyncing = false;
      })
      .catch(err => {
        console.error("Failed to sync to backend", err);
        window.isSyncing = false;
      });
    }, 500);
  }
};
// --------------------------------

// ============================================
// DATA: Mock marketplace items
// ============================================
const ITEMS = {
  worlds: [
    { id: 'w1', title: 'SkyBlock Paradise', image: 'assets/images/skyblock.png', badge: 'world', price: 830, rating: 5, creator: 'BlockCraft Studios' },
    { id: 'w2', title: 'Medieval Kingdom', image: 'assets/images/medieval.png', badge: 'world', price: 1340, rating: 5, creator: 'Epic Builders' },
    { id: 'w3', title: 'Dragon\'s Lair', image: 'assets/images/dragons.png', badge: 'world', price: 990, rating: 5, creator: 'FireForge' },
    { id: 'w4', title: 'Jungle Temple', image: 'assets/images/adventure.png', badge: 'world', price: 660, rating: 5, creator: 'Wild Games' },
    { id: 'w5', title: 'Ocean Monument', image: 'assets/images/biomes.png', badge: 'world', price: 1490, rating: 5, creator: 'DeepBlue' },
    { id: 'w6', title: 'Pixel City', image: 'assets/images/prizma.png', badge: 'world', price: 830, rating: 5, creator: 'UrbanCraft' },
    { id: 'w7', title: 'Nether Escape', image: 'assets/images/featured.png', badge: 'world', price: 490, rating: 5, creator: 'LavaWorks' },
    { id: 'w8', title: 'Crystal Caves', image: 'assets/images/actions.png', badge: 'world', price: 1690, rating: 5, creator: 'GemCo' },
  ],
  addons: [
    { id: 'a1', title: 'Ultra Shaders', image: 'assets/images/prizma.png', badge: 'addon', price: 490, rating: 5, creator: 'ShaderLab', isNew: true },
    { id: 'a2', title: 'Mob Variants+', image: 'assets/images/actions.png', badge: 'addon', price: 990, rating: 5, creator: 'XP GAMES' },
    { id: 'a3', title: 'Better Tools', image: 'assets/images/medieval.png', badge: 'addon', price: 660, rating: 5, creator: 'CraftPlus' },
    { id: 'a4', title: 'Biome Expander', image: 'assets/images/biomes.png', badge: 'addon', price: 1340, rating: 5, creator: 'NatureCo' },
    { id: 'a5', title: 'Furniture Pack', image: 'assets/images/skyblock.png', badge: 'addon', price: 830, rating: 5, creator: 'HomeCraft' },
    { id: 'a6', title: 'Dragon Riders', image: 'assets/images/dragons.png', badge: 'addon', price: 1690, rating: 5, creator: 'SkyForge', isNew: true },
    { id: 'a7', title: 'Combat Overhaul', image: 'assets/images/featured.png', badge: 'addon', price: 990, rating: 5, creator: 'WarGames' },
    { id: 'a8', title: 'Weather FX', image: 'assets/images/adventure.png', badge: 'addon', price: 490, rating: 5, creator: 'AtmosCraft' },
  ],
  addons_updates: [
    {
      id: 'up_1',
      version: 'v2.4.0',
      title: 'Server Essential MENU - Optimization Update',
      description: 'Optimized core script files resulting in a 40% performance boost for busy servers. Added dynamic database caching and fixed a rare race condition during receipt checks.',
      image: 'assets/images/prizma.png',
      creator: 'JMAFK BEDROCK',
      date: '6/23/2026, 4:20 PM',
      votes: {}
    },
    {
      id: 'up_2',
      version: 'v1.8.5',
      title: 'Clans & Clan War System II - Territories Patch',
      description: 'Added support for custom territory claims and real-time alliance maps. Fixed territory rendering bugs on low-end mobile devices and optimized SQL storage usage.',
      image: 'assets/images/adventure.png',
      creator: 'JMAFK BEDROCK',
      date: '6/22/2026, 11:05 AM',
      votes: {}
    }
  ],
  skins: [
    { id: 's1', title: 'Classic Quest Form', image: 'assets/images/featured.png', badge: 'skin', price: 310, rating: 5, creator: 'UI Masters' },
    { id: 's2', title: 'Daily Rewards Dialog', image: 'assets/images/actions.png', badge: 'skin', price: 420, rating: 5, creator: 'JMAFK' },
    { id: 's3', title: 'Admin Console Panel', image: 'assets/images/biomes.png', badge: 'skin', price: 600, rating: 5, creator: 'DevTeam' },
    { id: 's4', title: 'Custom Coin Shop', image: 'assets/images/skyblock.png', badge: 'skin', price: 490, rating: 5, creator: 'BlockForge' }
  ],
  new: [
    { id: 'sc1', title: 'Daily Reward Script', image: 'assets/images/actions.png', badge: 'new', price: 720, rating: 5, creator: 'JMAFK' },
    { id: 'sc2', title: 'Economy Core API', image: 'assets/images/skyblock.png', badge: 'new', price: 880, rating: 5, creator: 'ScriptLabs' },
    { id: 'sc3', title: 'Auto-Mod Warden', image: 'assets/images/featured.png', badge: 'new', price: 990, rating: 5, creator: 'SentinelSoft' },
    { id: 'sc4', title: '3D Floating Text Manager', image: 'assets/images/biomes.png', badge: 'new', price: 400, rating: 5, creator: 'RenderCraft' }
  ],
  admin_ui: [
    { id: 'u1', title: 'Custom Marketplace UI', image: 'assets/images/admin_marketplace.png', badge: 'addon', price: 9999, rating: 5.0, creator: 'Admin', isNew: true },
    { id: 'u2', title: 'Biomes Promo Dialog', image: 'assets/images/admin_biomes.png', badge: 'addon', price: 9999, rating: 5.0, creator: 'Admin' },
    { id: 'u3', title: 'World Multiplayer Panel', image: 'assets/images/admin_world.png', badge: 'addon', price: 9999, rating: 5.0, creator: 'Admin' },
    { id: 'u4', title: 'Matchmaking Screen', image: 'assets/images/admin_matchmaking.png', badge: 'addon', price: 9999, rating: 5.0, creator: 'Admin' }
  ],
  admin_addons: [
    { id: 'u5', title: 'Backrooms Add-on', image: 'assets/images/admin_backrooms.png', badge: 'addon', price: 1500, rating: 5.0, creator: 'Admin', isNew: true },
    { id: 'u6', title: 'Star Wars Weapons', image: 'assets/images/admin_starwars.png', badge: 'addon', price: 2000, rating: 5.0, creator: 'Admin' }
  ],
  tools: [
    { id: 't1', title: 'World Edit PE', image: 'assets/images/medieval.png', badge: 'tool', price: 850, rating: 5, creator: 'JMAFK' },
    { id: 't2', title: 'Structure Placer', image: 'assets/images/skyblock.png', badge: 'tool', price: 500, rating: 5, creator: 'DevTeam' },
    { id: 't3', title: 'Auto-Bridge Tool', image: 'assets/images/dragons.png', badge: 'tool', price: 660, rating: 5, creator: 'BridgeBuilders', isNew: true },
    { id: 't4', title: 'Entity Inspector', image: 'assets/images/biomes.png', badge: 'tool', price: 400, rating: 5, creator: 'RenderCraft' }
  ]
};

// Load from local storage if available
try {
  let savedItems = localStorage.getItem('mcshop_items');
  
  if (savedItems) {
    let parsed = JSON.parse(savedItems);
    
    // One-time restore of default items without deleting new ones
    if (!localStorage.getItem('restored_defaults_v1')) {
      for (const cat in ITEMS) {
        if (!parsed[cat]) parsed[cat] = [];
        ITEMS[cat].forEach(defItem => {
          if (!parsed[cat].find(p => p.id === defItem.id)) {
            parsed[cat].push(defItem); // Add back the missing default items
          }
        });
      }
      localStorage.setItem('restored_defaults_v1', 'true');
    }
    
    Object.assign(ITEMS, parsed);
    if (!ITEMS.addons_updates || ITEMS.addons_updates.length === 0) {
      ITEMS.addons_updates = [
        {
          id: 'up_1',
          version: 'v2.4.0',
          title: 'Server Essential MENU - Optimization Update',
          description: 'Optimized core script files resulting in a 40% performance boost for busy servers. Added dynamic database caching and fixed a rare race condition during receipt checks.',
          image: 'assets/images/prizma.png',
          creator: 'JMAFK BEDROCK',
          date: '6/23/2026, 4:20 PM',
          votes: {}
        },
        {
          id: 'up_2',
          version: 'v1.8.5',
          title: 'Clans & Clan War System II - Territories Patch',
          description: 'Added support for custom territory claims and real-time alliance maps. Fixed territory rendering bugs on low-end mobile devices and optimized SQL storage usage.',
          image: 'assets/images/adventure.png',
          creator: 'JMAFK BEDROCK',
          date: '6/22/2026, 11:05 AM',
          votes: {}
        }
      ];
    }
  }
  
  // FORCE RESET ALL RATINGS TO 5 FOR THIS SESSION (Overrides old cached random numbers)
  // If the user has already rated it, it will be handled by the math equation on their next click.
  for (const cat in ITEMS) {
    ITEMS[cat].forEach(item => {
      // If we want it to literally start at 5, we can force it here.
      // But actually, we want the global average to start at 5.
      if (!item.rating || item.rating < 5) {
        item.rating = 5;
      }
    });
  }
  saveItems();

} catch(e) {
  console.error('Failed to load items:', e);
}

function compressImage(base64Str, maxWidth = 800, maxHeight = 600, quality = 0.75) {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith('data:image')) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
}

async function uploadImageToServer(base64Str) {
  if (!base64Str || !base64Str.startsWith('data:image')) {
    return base64Str;
  }
  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Str })
    });
    if (res.ok) {
      const data = await res.json();
      return data.url;
    } else {
      console.error("Failed to upload image. Server status:", res.status);
    }
  } catch (e) {
    console.error("Failed to upload image to server:", e);
  }
  return base64Str;
}

function saveItems() {
  try {
    localStorage.setItem('mcshop_items', JSON.stringify(ITEMS));
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22 || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      console.warn("localStorage quota exceeded inside saveItems! In-memory status is updated, backend sync will continue.");
    } else {
      console.error('Failed to save items to localStorage:', e);
    }
  }
}

// Badge label map
const BADGE_MAP = {
  addon: { label: 'Update', class: 'badge-addon' },
  world: { label: 'Home', class: 'badge-world' },
  skin: { label: 'Feed', class: 'badge-skin' },
  new: { label: 'SneakPeak', class: 'badge-new' },
  tool: { label: 'Tool', class: 'badge-tool' },
};

// ============================================
// DOM HELPERS
// ============================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ============================================
// CARD RENDERING
// ============================================
function createScrollCard(item) {
  const badge = BADGE_MAP[item.badge] || BADGE_MAP.addon;
  const card = document.createElement('div');
  card.className = 'scroll-card';
  card.dataset.itemId = item.id;
  card.innerHTML = `
    <div class="card-image-wrap">
      <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy" />
      <div class="card-badge-area">
        <span class="badge ${badge.class}">${badge.label}</span>
        ${item.isNew ? '<span class="badge badge-new">New</span>' : ''}
      </div>
    </div>
    <div class="card-content">
      <span class="card-title">${item.title}</span>
      <div class="card-meta">
        <div class="icon-meta">
          <span><img src="assets/images/icon_multiplayer.png" alt="MP" class="meta-icon" /></span>
          <span><img src="assets/images/icon_mashupbrush.png" alt="Creator" class="meta-icon" /></span>
        </div>
        <div class="meta-right" style="display: flex; align-items: center; gap: 12px;">
          <div class="rating">
            <span class="star">★</span>
            <span class="value">${item.rating}</span>
          </div>
          <div class="price" style="color: var(--accent-green);">
            ${item.price > 0 ? `$${(item.price / 100).toFixed(2)}` : 'Free'}
          </div>
        </div>
      </div>
    </div>
  `;
  card.addEventListener('click', () => onCardClick(item));
  return card;
}

function populateScrollRow(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  items.forEach(item => {
    container.appendChild(createScrollCard(item));
  });
}

// ============================================
// EVENT HANDLERS
// ============================================
function onCardClick(item) {
  console.log('Card clicked:', item.title, item);
  // Future: open detail modal
}

// Sidebar tab switching
function initSidebar() {
  const icons = $$('.sidebar-icon');
  icons.forEach(icon => {
    icon.addEventListener('click', () => {
      const tabName = icon.dataset.tab;
      const detailsPageVisible = document.getElementById('detailsPage') && document.getElementById('detailsPage').style.display === 'block';
      const profilePageVisible = document.getElementById('profilePage') && document.getElementById('profilePage').style.display === 'block';
      const categoryGridVisible = document.getElementById('categoryGridPage') && document.getElementById('categoryGridPage').style.display === 'block';
      
      const feedPageVisible = window.location.pathname.endsWith('/feed');
      const updatesPageVisible = window.location.pathname.endsWith('/updates');
      if (tabName !== 'profile' && (detailsPageVisible || profilePageVisible || categoryGridVisible || feedPageVisible || updatesPageVisible)) {
        history.pushState(null, '', '/');
      }

      // Reset category tab to Home if we are on a feed/updates tab and clicking a store sidebar tab
      if (['addons', 'customui', 'scripts', 'tools'].includes(tabName)) {
        const tabWorlds = $('#tabWorlds');
        if (tabWorlds && !tabWorlds.classList.contains('active')) {
          tabWorlds.click();
        }
      }

      // Update active styling
      icons.forEach(i => i.classList.remove('active'));
      icon.classList.add('active');
      
      console.log('Sidebar tab:', tabName);
      
      // Hide any overlay pages (profile, details, admin)
      const detailsPage = $('#detailsPage');
      if (detailsPage) detailsPage.style.display = 'none';
      
      const profilePage = $('#profilePage');
      if (profilePage) profilePage.style.display = 'none';
      
      const adminDashboard = $('#adminDashboard');
      if (adminDashboard) adminDashboard.style.display = 'none';
      
      const categoryGridPage = $('#categoryGridPage');
      if (categoryGridPage) categoryGridPage.style.display = 'none';

      const libraryPage = $('#libraryPage');
      if (libraryPage) libraryPage.style.display = 'none';

      const settingsPage = $('#settingsPage');
      if (settingsPage) settingsPage.style.display = 'none';

      const banner = document.querySelector('.featured-banner-container');

      if (tabName === 'home') {
        const tabWorlds = $('#tabWorlds');
        if (tabWorlds) tabWorlds.click();
        return;
      }




      if (tabName === 'profile') {
        const profileBtn = $('#profileBtn');
        if (profileBtn) profileBtn.click();
        return;
      }

      if (tabName === 'library') {
        const catWrap = $('#categoryWrapper');
        if (catWrap) catWrap.style.display = 'none';
        const browsePopular = $('#browsePopular');
        if (browsePopular) browsePopular.style.display = 'none';
        const browseAddons = $('#browseAddons');
        if (browseAddons) browseAddons.style.display = 'none';
        if (banner) banner.style.display = 'none';
        if (libraryPage) {
          libraryPage.style.display = 'block';
          renderLibrary();
        }
        return;
      }

      if (tabName === 'settings') {
        const catWrap = $('#categoryWrapper');
        if (catWrap) catWrap.style.display = 'none';
        const browsePopular = $('#browsePopular');
        if (browsePopular) browsePopular.style.display = 'none';
        const browseAddons = $('#browseAddons');
        if (browseAddons) browseAddons.style.display = 'none';
        if (banner) banner.style.display = 'none';
        if (settingsPage) settingsPage.style.display = 'block';
        return;
      }

      // Show main browse sections
      const catWrap = $('#categoryWrapper');
      if (catWrap) catWrap.style.display = 'block';
      
      const browsePopular = $('#browsePopular');
      if (browsePopular) browsePopular.style.display = 'flex';
      
      const browseAddons = $('#browseAddons');
      if (browseAddons) browseAddons.style.display = 'flex';
      
      const bnf = $('#browseNewsfeed');
      if (bnf) bnf.style.display = 'none';
      
      const buf = $('#browseUpdatesFeed');
      if (buf) buf.style.display = 'none';
      
      if (banner) banner.style.display = 'block';
      
      // Update content logic
      const sectionTitles = $$('.section-title');
      if (!sectionTitles.length) return;

      if (tabName === 'addons') {
        sectionTitles[0].textContent = 'Popular Addons';
        sectionTitles[1].textContent = 'Top Addons';
        populateScrollRow('scrollPopular', ITEMS.addons);
        populateScrollRow('scrollAddons', [...ITEMS.addons].reverse());
      } else if (tabName === 'customui') {
        sectionTitles[0].textContent = 'Popular Custom UI';
        sectionTitles[1].textContent = 'Top Custom UI';
        populateScrollRow('scrollPopular', ITEMS.worlds);
        populateScrollRow('scrollAddons', [...ITEMS.worlds].reverse());
      } else if (tabName === 'scripts') {
        sectionTitles[0].textContent = 'Popular Scripts';
        sectionTitles[1].textContent = 'Top Scripts';
        populateScrollRow('scrollPopular', ITEMS.new || []);
        populateScrollRow('scrollAddons', [...(ITEMS.new || [])].reverse());
      } else if (tabName === 'tools') {
        sectionTitles[0].textContent = 'Popular Tools';
        sectionTitles[1].textContent = 'Top Tools';
        populateScrollRow('scrollPopular', ITEMS.tools || []);
        populateScrollRow('scrollAddons', [...(ITEMS.tools || [])].reverse());
      } else {
        // generic fallback
        const capitalized = tabName.charAt(0).toUpperCase() + tabName.slice(1);
        sectionTitles[0].textContent = capitalized + ' Content';
        sectionTitles[1].textContent = 'More ' + capitalized;
        populateScrollRow('scrollPopular', [...ITEMS.worlds].sort(() => 0.5 - Math.random()));
        populateScrollRow('scrollAddons', [...ITEMS.addons].sort(() => 0.5 - Math.random()));
      }
    });
  });
}

// Category dropdown for mobile
function initCategoryDropdown() {
  const toggle = $('#categoryDropdownToggle');
  const tabsContainer = $('#categoryTabs');
  const text = $('#categoryToggleText');
  const icon = $('#categoryToggleIcon img');

  if (!toggle || !tabsContainer) return;

  toggle.addEventListener('click', () => {
    tabsContainer.classList.toggle('open');
  });

  const tabs = $$('.category-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update toggle UI
      text.textContent = tab.textContent.trim();
      const tabIconSrc = tab.querySelector('img').src;
      icon.src = tabIconSrc;
      
      tabsContainer.classList.remove('open');
    });
  });
  
  // Close dropdown if clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.category-wrapper')) {
      tabsContainer.classList.remove('open');
    }
  });
}

// Category tab switching
function initCategoryTabs() {
  const tabs = $$('.category-tab');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.category;
      if (category !== 'skins' && category !== 'addons' && window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
        history.pushState(null, '', '/');
      }
      // update active class
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const adminDashboard = $('#adminDashboard');
      const sectionTitles = $$('.section-title');

      if (category === 'admin') {
        $('#browsePopular').style.display = 'none';
        $('#browseAddons').style.display = 'none';
        const bnf = $('#browseNewsfeed');
        if (bnf) bnf.style.display = 'none';
        const buf = $('#browseUpdatesFeed');
        if (buf) buf.style.display = 'none';
        const gridPage = $('#categoryGridPage');
        if (gridPage) gridPage.style.display = 'none';
        adminDashboard.style.display = 'flex';
        renderAdminGrid();
      } else {
        adminDashboard.style.display = 'none';
        const gridPage = $('#categoryGridPage');
        if (gridPage) gridPage.style.display = 'none';

        const bnf = $('#browseNewsfeed');
        const buf = $('#browseUpdatesFeed');
        if (category === 'skins') {
          $('#browsePopular').style.display = 'none';
          $('#browseAddons').style.display = 'none';
          if (buf) buf.style.display = 'none';
          if (bnf) bnf.style.display = 'flex';
          const catWrap = $('#categoryWrapper');
          if (catWrap) catWrap.style.display = 'none';
          history.pushState({ type: 'feed' }, '', '/feed');
          renderNewsfeed();
        } else if (category === 'addons') {
          $('#browsePopular').style.display = 'none';
          $('#browseAddons').style.display = 'none';
          if (bnf) bnf.style.display = 'none';
          if (buf) buf.style.display = 'flex';
          const catWrap = $('#categoryWrapper');
          if (catWrap) catWrap.style.display = 'none';
          history.pushState({ type: 'updates' }, '', '/updates');
          renderUpdatesFeed();
        } else {
          const catWrap = $('#categoryWrapper');
          if (catWrap) catWrap.style.display = 'block';
          $('#browsePopular').style.display = 'flex';
          $('#browseAddons').style.display = 'flex';
          if (bnf) bnf.style.display = 'none';
          if (buf) buf.style.display = 'none';

          if (category === 'worlds') {
            sectionTitles[0].textContent = 'Popular Home';
            sectionTitles[1].textContent = 'Top Updates';
            populateScrollRow('scrollPopular', ITEMS.worlds);
            populateScrollRow('scrollAddons', [...ITEMS.worlds].reverse());
          } else if (category === 'new') {
            sectionTitles[0].textContent = 'Popular SneakPeaks';
            sectionTitles[1].textContent = 'Top SneakPeaks';
            populateScrollRow('scrollPopular', ITEMS.new || []);
            populateScrollRow('scrollAddons', [...(ITEMS.new || [])].reverse());
          } else if (category === 'tools') {
            sectionTitles[0].textContent = 'Popular Tools';
            sectionTitles[1].textContent = 'Top Tools';
            populateScrollRow('scrollPopular', ITEMS.tools || []);
            populateScrollRow('scrollAddons', [...(ITEMS.tools || [])].reverse());
          }
        }
      }
    });
  });
}

// ============================================
// ADMIN DASHBOARD
// ============================================

function renderAdminGrid() {
  const adminGrid = $('#adminGrid');
  if (!adminGrid) return;
  adminGrid.innerHTML = '';
  
  // Combine worlds and addons for the admin view
  const allItems = [...ITEMS.worlds.map(i => ({...i, _type: 'worlds'})), ...ITEMS.addons.map(i => ({...i, _type: 'addons'}))];
  
  allItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'small-card';
    card.dataset.itemId = item.id;
    card.innerHTML = `
      <div class="card-image-wrap">
        <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy" />
      </div>
      <div class="card-content">
        <h3 class="card-title">${item.title}</h3>
        <div style="color: var(--accent-green); font-size: 0.8rem; margin-bottom: 8px;">Price: ${item.price > 0 ? `$${(item.price / 100).toFixed(2)}` : 'Free'}</div>
        <div style="display: flex; gap: 8px;">
          <button class="nav-btn btn-edit" data-id="${item.id}" data-type="${item._type}" style="flex:1; justify-content:center; padding: 4px;">Edit</button>
          <button class="nav-btn btn-delete" data-id="${item.id}" data-type="${item._type}" style="flex:1; justify-content:center; padding: 4px; color: var(--accent-red)">Del</button>
        </div>
      </div>
    `;
    adminGrid.appendChild(card);
  });

  // Attach admin listeners
  $$('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const type = btn.dataset.type;
      const id = btn.dataset.id;
      const item = ITEMS[type].find(i => i.id === id);
      if (item) {
        openDetailsPage(item, true);
      }
    });
  });

  $$('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const deleteModal = $('#deleteConfirmModal');
      const confirmBtn = $('#confirmDeleteBtn');
      const cancelBtn = $('#cancelDeleteBtn');
      
      if (deleteModal && confirmBtn && cancelBtn) {
        deleteModal.style.display = 'flex';
        
        // Clone to remove previous event listeners
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        
        newConfirmBtn.onclick = () => {
          ITEMS[btn.dataset.type] = ITEMS[btn.dataset.type].filter(i => i.id !== btn.dataset.id);
          saveItems();
          renderAdminGrid();
          deleteModal.style.display = 'none';
        };
        
        cancelBtn.onclick = () => {
          deleteModal.style.display = 'none';
        };
      } else {
        // Fallback
        if(confirm('Are you sure you want to delete this item?')) {
          ITEMS[btn.dataset.type] = ITEMS[btn.dataset.type].filter(i => i.id !== btn.dataset.id);
          saveItems();
          renderAdminGrid();
        }
      }
    });
  });
}

function updateCategoryLabel() {
  const checked = [];
  const labelMap = {
    'worlds': 'Home',
    'skins': 'Feeds',
    'addons': 'Updates',
    'new': 'SneakPeak',
    'tools': 'Tools'
  };
  document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
    if (cb.checked) checked.push(labelMap[cb.value] || cb.value);
  });
  const labelSpan = document.getElementById('adminItemCategoryLabel');
  if (labelSpan) {
    labelSpan.textContent = checked.length > 0 ? checked.join(', ') : 'Select Categories...';
  }
}

function openAdminModal(type = null, id = null) {
  const modal = $('#adminModal');
  const title = $('#adminModalTitle');
  
  window.tempGalleryImages = [];
  if (document.getElementById('galleryPreviews')) document.getElementById('galleryPreviews').innerHTML = '';
  if (document.getElementById('subFeaturesContainer')) document.getElementById('subFeaturesContainer').innerHTML = '';

  const inId = $('#adminItemId');
  const inTitle = $('#adminItemTitle');
  const inImage = $('#adminItemImage');
  const inPrice = $('#adminItemPrice');
  const inDesc = $('#adminItemDesc');
  const inSize = $('#adminItemSize');
  const inVersion = $('#adminItemVersion');

  // Hide dropdown
  const catDropdown = document.getElementById('adminItemCategoryDropdown');
  if (catDropdown) catDropdown.style.display = 'none';

  // Clear checkboxes
  document.querySelectorAll('.admin-cat-checkbox').forEach(cb => cb.checked = false);

  if (id && type) {
    title.textContent = 'Edit Item';
    const item = ITEMS[type].find(i => i.id === id);
    if(item) {
      inId.value = id;
      inId.dataset.oldType = type;
      inTitle.value = item.title;
      if (inDesc) inDesc.value = item.description || '';
      updateImagePickerPreview(item.image);
      inPrice.value = (item.price / 100).toFixed(2);
      
      // Select checked checkboxes
      document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
        const cat = cb.value;
        if (ITEMS[cat] && ITEMS[cat].some(i => i.id === id)) {
          cb.checked = true;
        }
      });
      updateCategoryLabel();

      if (inSize) inSize.value = item.size || '15.4 MB';
      if (inVersion) inVersion.value = item.version || '1.0.4';
    }
  } else {
    title.textContent = 'Add New Item';
    inId.value = '';
    inId.dataset.oldType = '';
    inTitle.value = '';
    if (inDesc) inDesc.value = '';
    updateImagePickerPreview('');
    inPrice.value = '';
    
    // Check "addons" by default
    document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
      cb.checked = (cb.value === 'addons');
    });
    updateCategoryLabel();

    if (inSize) inSize.value = '';
    if (inVersion) inVersion.value = '';
  }
  
  modal.style.display = 'flex';
  if (!window.imagePickerInitialized) {
    initImagePicker();
    window.imagePickerInitialized = true;
  }
  modal.classList.add('active');
}

function initAdmin() {
  const btnShow = $('#btnShowAddModal');
  const modal = $('#adminModal');
  const btnCancel = $('#btnCancelAdmin');
  const btnSave = $('#btnSaveAdmin');

  if (btnShow) btnShow.addEventListener('click', () => openAdminModal());
  if (btnCancel) {
    btnCancel.addEventListener('click', () => {
      modal.style.display = 'none';
      modal.classList.remove('active');
    });
  }

  // Custom Category Dropdown Toggle
  const catBtn = document.getElementById('adminItemCategoryButton');
  const catDropdown = document.getElementById('adminItemCategoryDropdown');
  if (catBtn && catDropdown) {
    catBtn.onclick = (e) => {
      e.stopPropagation();
      const isVisible = catDropdown.style.display === 'flex';
      catDropdown.style.display = isVisible ? 'none' : 'flex';
      playSound('click');
    };
    
    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      if (catDropdown.style.display === 'flex' && !catDropdown.contains(e.target) && !catBtn.contains(e.target)) {
        catDropdown.style.display = 'none';
      }
    });
  }

  // Checkbox Selection Changes
  document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
    cb.onchange = () => {
      updateCategoryLabel();
      playSound('click');
    };
  });

  if (btnSave) {
    btnSave.addEventListener('click', () => {
      const id = $('#adminItemId').value || 'item_' + Date.now();
      const oldType = $('#adminItemId').dataset.oldType;
      
      const titleVal = $('#adminItemTitle').value.trim();
      const priceVal = $('#adminItemPrice').value;
      const imageVal = $('#adminItemImage').value;
      const inDesc = $('#adminItemDesc');
      const inSize = $('#adminItemSize');
      const inVersion = $('#adminItemVersion');

      // ERROR POPUP VALIDATION
      if (!titleVal) {
        alert("Wait! You forgot to add an Item Title.");
        return;
      }
      if (priceVal === "") {
        alert("Wait! You must set a Price (type 0 if it's free).");
        return;
      }
      if (!imageVal) {
        alert("Wait! You must upload or pick an image for this item.");
        return;
      }

      // Collect selected categories from checkboxes
      const checkedCategories = [];
      document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
        if (cb.checked) checkedCategories.push(cb.value);
      });

      if (checkedCategories.length === 0) {
        alert("Wait! You must select at least one Category.");
        return;
      }

      // Collect Sub Features from DOM
      const finalSubFeatures = [];
      document.querySelectorAll('.sub-feature-box').forEach(box => {
        const img = box.querySelector('.sub-feat-img-data').value;
        const text = box.querySelector('textarea').value;
        if (img || text) {
          finalSubFeatures.push({ image: img, text: text });
        }
      });

      const primaryCategory = checkedCategories[0];
      const badgeMap = {
        'worlds': 'world',
        'skins': 'skin',
        'addons': 'addon',
        'new': 'new',
        'tools': 'tool'
      };

      const newItem = {
        id: id,
        title: titleVal,
        description: inDesc ? inDesc.value : '',
        image: imageVal,
        badge: badgeMap[primaryCategory] || 'addon',
        price: Math.round(parseFloat(priceVal) * 100) || 0,
        size: inSize && inSize.value.trim() !== '' ? (inSize.value.toLowerCase().includes('mb') ? inSize.value : inSize.value + ' MB') : '15.4 MB',
        version: inVersion && inVersion.value.trim() !== '' ? inVersion.value : '1.0.4',
        rating: 5.0,
        creator: 'Admin',
        isNew: true,
        gallery: window.tempGalleryImages || [],
        subFeatures: finalSubFeatures
      };

      // Remove item from ALL categories it was previously in (to handle edits and category updates cleanly)
      for (const cat in ITEMS) {
        if (ITEMS[cat]) {
          ITEMS[cat] = ITEMS[cat].filter(i => i.id !== id);
        }
      }

      // Add updated item to all checked categories
      checkedCategories.forEach(cat => {
        if (!ITEMS[cat]) ITEMS[cat] = [];
        
        // Clone item and update badge based on the category it is going into
        const itemToSave = {
          ...newItem,
          badge: badgeMap[cat] || 'addon'
        };
        ITEMS[cat].unshift(itemToSave);
      });

      saveItems();
      modal.style.display = 'none';
      modal.classList.remove('active');
      renderAdminGrid();
    });
  }
}

// Search functionality
function initSearch() {
  const input = $('#searchInput');
  const dropdown = $('#searchResultsDropdown');
  if (!input || !dropdown) return;

  input.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      dropdown.style.display = 'none';
      return;
    }

    // Search across ALL categories
    let matches = [];
    Object.values(ITEMS).forEach(categoryItems => {
      categoryItems.forEach(item => {
        if (item.title.toLowerCase().includes(query)) {
          matches.push(item);
        }
      });
    });

    // Limit to 8 results
    matches = matches.slice(0, 8);

    if (matches.length > 0) {
      renderSearchDropdown(matches);
      dropdown.style.display = 'flex';
    } else if (query.length > 0) {
      dropdown.innerHTML = '<div style="padding: 20px; text-align: center; color: #888; font-size: 0.9rem;">No Items were found</div>';
      dropdown.style.display = 'flex';
    } else {
      dropdown.style.display = 'none';
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#searchBox')) {
      dropdown.style.display = 'none';
    }
  });
}

function renderSearchDropdown(items) {
  const dropdown = $('#searchResultsDropdown');
  dropdown.innerHTML = '';

  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'search-result-item';
    el.innerHTML = `
      <img src="${item.image}" class="search-result-img" />
      <div class="search-result-info">
        <div class="search-result-name">${item.title}</div>
        <div class="search-result-price" style="color: var(--accent-green);">
          ${item.price > 0 ? `$${(item.price / 100).toFixed(2)}` : 'Free'}
        </div>
      </div>
    `;
    el.onclick = () => {
      openItemDrawer(item.id);
      dropdown.style.display = 'none';
      $('#searchInput').value = '';
    };
    dropdown.appendChild(el);
  });
}

// Featured card interactions
function initFeaturedCard() {
  const card = $('#featuredCard');
  if (!card) return;
  card.addEventListener('click', () => {
    console.log('Featured card clicked');
  });
}

// ============================================
// DRAWER
// ============================================

// --- WISHLIST SYSTEM ---
function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem('mcshop_wishlist') || '[]');
  } catch (e) {
    return [];
  }
}

function saveWishlist(wishlist) {
  localStorage.setItem('mcshop_wishlist', JSON.stringify(wishlist));
}

function toggleWishlist(itemId) {
  let wishlist = getWishlist();
  const index = wishlist.indexOf(itemId);
  if (index === -1) {
    wishlist.push(itemId);
    playSound('heart');
  } else {
    wishlist.splice(index, 1);
    playSound('click');
  }
  saveWishlist(wishlist);
  updateWishlistButtons(itemId);
}

function updateWishlistButtons(itemId) {
  const wishlist = getWishlist();
  const isHearted = wishlist.includes(itemId);
  
  const detailsBtn = $('#detailsWishlistBtn');
  if (detailsBtn && window.currentLoadedItem && window.currentLoadedItem.id === itemId) {
    detailsBtn.textContent = isHearted ? '♥' : '♡';
    detailsBtn.style.color = isHearted ? 'var(--accent-red)' : 'var(--accent-gold)';
  }
  
  const drawerBtn = $('#drawerWishlistBtn');
  if (drawerBtn && window.currentLoadedItem && window.currentLoadedItem.id === itemId) {
    drawerBtn.textContent = isHearted ? '♥' : '♡';
    drawerBtn.style.color = isHearted ? 'var(--accent-red)' : 'var(--accent-gold)';
  }
}

function openItemDrawer(itemId) {
  let item = null;
  let itemType = null;
  for (const [type, items] of Object.entries(ITEMS)) {
    const found = items.find(i => i.id === itemId);
    if (found) {
      item = found;
      itemType = type;
      break;
    }
  }
  if (!item) return;
  
  window.currentLoadedItem = item;

  const badge = BADGE_MAP[item.badge] || BADGE_MAP.addon;

  $('#drawerImage').src = item.image;
  $('#drawerItemName').textContent = item.title;
  $('#drawerBadge').className = 'badge ' + badge.class;
  $('#drawerBadge').textContent = badge.label;
  $('#drawerPrice').textContent = item.price > 0 ? '$' + (item.price / 100).toFixed(2) : 'Free';
  $('#drawerCreator').textContent = 'By ' + getCreatorDisplay(item.creator);
  if ($('#drawerRatingValue')) $('#drawerRatingValue').textContent = item.rating || 5.0;
  let descText = item.description || 'No description provided for this item.';
  if (descText.includes('<') || descText.length > 250) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = descText;
    let plainText = tempDiv.textContent || tempDiv.innerText || '';
    if (plainText.length > 220) {
      plainText = plainText.substring(0, 217).trim() + '...';
    }
    descText = plainText;
  }
  $('#drawerDesc').textContent = descText;
  
  setupRatingForItem(item);
  updateWishlistButtons(item.id);
  
  $('#drawerOverlay').classList.add('active');
  $('#itemDrawer').classList.add('open');
}

function closeItemDrawer() {
  $('#drawerOverlay').classList.remove('active');
  $('#itemDrawer').classList.remove('open');
}

// ============================================
// INIT
// ============================================
function init() {
  // Populate scroll rows
  populateScrollRow('scrollPopular', ITEMS.worlds);
  populateScrollRow('scrollAddons', ITEMS.addons);

  // Wire up interactions
  initSidebar();
  initCategoryTabs();
  initCategoryDropdown();
  initSearch();
  initFeaturedCard();
  initAdmin();
  initCart();
  initAuth();
  initProfile();
  initCoins();
  initSettingsDashboard();
  initAdminOrders();
  initDetailsScrollButtons();
  initNewsfeed();
  initUpdatesFeed();

  // See All Links
  const seeAllWorlds = $('#seeAllWorlds');
  if (seeAllWorlds) {
    seeAllWorlds.addEventListener('click', (e) => {
      e.preventDefault();
      openCategoryGrid("Popular Home", ITEMS.worlds);
    });
  }

  const seeAllAddons = $('#seeAllAddons');
  if (seeAllAddons) {
    seeAllAddons.addEventListener('click', (e) => {
      e.preventDefault();
      openCategoryGrid("Top Updates", ITEMS.addons);
    });
  }

  // Drawer listeners
  const closeBtn = $('#closeDrawerBtn');
  const overlay = $('#drawerOverlay');
  if (closeBtn) closeBtn.addEventListener('click', closeItemDrawer);
  if (overlay) overlay.addEventListener('click', closeItemDrawer);

  // Wishlist listeners
  const drawerWishlistBtn = $('#drawerWishlistBtn');
  if (drawerWishlistBtn) {
    drawerWishlistBtn.addEventListener('click', () => {
      if (window.currentLoadedItem) {
        toggleWishlist(window.currentLoadedItem.id);
      }
    });
  }

  const detailsWishlistBtn = $('#detailsWishlistBtn');
  if (detailsWishlistBtn) {
    detailsWishlistBtn.addEventListener('click', () => {
      if (window.currentLoadedItem) {
        toggleWishlist(window.currentLoadedItem.id);
      }
    });
  }

  // Global click delegator for cards
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.scroll-card') || e.target.closest('.small-card');
    // Ensure we didn't click an admin action button
    if (card && !e.target.closest('.btn-edit') && !e.target.closest('.btn-delete')) {
      const itemId = card.dataset.itemId;
      if (itemId) {
        openItemDrawer(itemId);
      }
    }
  });

  // View Details Blog Page
  const viewGalleryBtn = $('#viewGalleryBtn');
  const detailsPage = $('#detailsPage');
  const detailsBackBtn = $('#detailsBackBtn');
  
  if (viewGalleryBtn && detailsPage) {
    viewGalleryBtn.addEventListener('click', () => {
      closeItemDrawer();
      openDetailsPage(window.currentLoadedItem, false);
    });
  }
  
  if (detailsBackBtn) {
    detailsBackBtn.addEventListener('click', () => {
      if (window.history.state) {
        history.back();
      } else {
        history.pushState(null, '', '/');
        renderRoute('/');
      }
    });
  }

  const detailsSaveBtn = $('#detailsSaveBtn');
  if (detailsSaveBtn) {
    detailsSaveBtn.addEventListener('click', () => {
      saveItems();
      detailsBackBtn.click();
    });
  }
  
  // Global image uploader handler
  window.currentImageUploadCallback = null;
  const imageUploader = $('#imageUploader');
  if (imageUploader) {
    imageUploader.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file && window.currentImageUploadCallback) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const compressed = await compressImage(event.target.result, 800, 600, 0.75);
          const serverUrl = await uploadImageToServer(compressed);
          window.currentImageUploadCallback(serverUrl);
          window.currentImageUploadCallback = null;
          imageUploader.value = ''; // Reset
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Inline Editing Listeners
  const titleEdit = $('#detailsPageTitle');
  const heroEdit = $('#detailsPageHero');
  const priceEdit = $('#detailsPagePrice');
  const creatorEdit = $('#detailsPageCreator');

  if (titleEdit) titleEdit.addEventListener('blur', (e) => {
    if (window.currentLoadedItem) {
      window.currentLoadedItem.title = e.target.textContent;
      saveItems();
    }
  });

  if (heroEdit) heroEdit.addEventListener('click', (e) => {
    if (window.currentLoadedItem && window.currentIsAdmin) {
      window.currentImageUploadCallback = (dataUrl) => {
        e.target.src = dataUrl;
        window.currentLoadedItem.image = dataUrl;
        saveItems();
        $('#drawerImage').src = dataUrl; // Also update drawer
      };
      if (imageUploader) imageUploader.click();
    }
  });

  if (priceEdit) priceEdit.addEventListener('blur', (e) => {
    if (window.currentLoadedItem) {
      const cleanVal = parseFloat(e.target.textContent.replace('$', '').trim()) || 0;
      window.currentLoadedItem.price = Math.round(cleanVal * 100);
      saveItems();
    }
  });

  if (creatorEdit) creatorEdit.addEventListener('blur', (e) => {
    if (window.currentLoadedItem) {
      window.currentLoadedItem.creator = e.target.textContent.replace('By ', '');
      saveItems();
    }
  });

  const sizeEdit = $('#detailsPageSize');
  const versionEdit = $('#detailsPageVersion');

  if (sizeEdit) sizeEdit.addEventListener('blur', (e) => {
    if (window.currentLoadedItem) {
      window.currentLoadedItem.size = e.target.textContent;
      saveItems();
    }
  });

  if (versionEdit) versionEdit.addEventListener('blur', (e) => {
    if (window.currentLoadedItem) {
      window.currentLoadedItem.version = e.target.textContent;
      saveItems();
    }
  });

  initComments();
  initProfile();

  console.log('MC Shop initialized');
}

// Helper to open details page
function openDetailsPage(item, isAdmin = false, pushState = true) {
  if (!item) return;
  window.currentLoadedItem = item;
  window.currentIsAdmin = isAdmin;
  
  if (pushState) {
    const slug = getSlug(item.title);
    history.pushState({ type: 'item', id: item.id }, '', `/${slug}/view`);
  }
  
  // Hide main store UI
  $('#browsePopular').style.display = 'none';
  $('#browseAddons').style.display = 'none';
  const bnf = $('#browseNewsfeed');
  if (bnf) bnf.style.display = 'none';
  $('#adminDashboard').style.display = 'none';
  const catWrap = $('#categoryWrapper');
  if (catWrap) catWrap.style.display = 'none';
  const banner = document.querySelector('.featured-banner-container');
  if (banner) banner.style.display = 'none';
  
  const titleEl = $('#detailsPageTitle');
  const priceEl = $('#detailsPagePrice');
  const creatorEl = $('#detailsPageCreator');
  const sizeEl = $('#detailsPageSize');
  const versionEl = $('#detailsPageVersion');
  const hintEl = $('#detailsEditHint');
  const saveBtnEl = $('#detailsSaveBtn');
  
  if (isAdmin) {
    titleEl.setAttribute('contenteditable', 'true');
    priceEl.setAttribute('contenteditable', 'true');
    creatorEl.setAttribute('contenteditable', 'true');
    if (sizeEl) sizeEl.setAttribute('contenteditable', 'true');
    if (versionEl) versionEl.setAttribute('contenteditable', 'true');
    if (hintEl) hintEl.style.display = 'inline';
    if (saveBtnEl) saveBtnEl.style.display = 'block';
  } else {
    titleEl.removeAttribute('contenteditable');
    priceEl.removeAttribute('contenteditable');
    creatorEl.removeAttribute('contenteditable');
    if (sizeEl) sizeEl.removeAttribute('contenteditable');
    if (versionEl) versionEl.removeAttribute('contenteditable');
    if (hintEl) hintEl.style.display = 'none';
    if (saveBtnEl) saveBtnEl.style.display = 'none';
  }
  
  titleEl.textContent = item.title;
  priceEl.textContent = item.price > 0 ? '$' + (item.price / 100).toFixed(2) : 'Free';
  creatorEl.textContent = 'By ' + getCreatorDisplay(item.creator);
  if ($('#detailsPageRatingValue')) $('#detailsPageRatingValue').textContent = item.rating || 5.0;
  if (sizeEl) sizeEl.textContent = item.size || '15.4 MB';
  if (versionEl) versionEl.textContent = item.version || '1.0.4';
  
  // Render Hero Banner
  const heroImg = $('#detailsHeroImg');
  const heroBg = $('#detailsHeroBg');
  if (heroImg && heroBg) {
    heroImg.src = item.image;
    heroBg.src = item.image;
    heroImg.style.cursor = 'zoom-in';
    heroImg.onclick = () => openLightbox(item.image);
  }

  // Render Gallery Slider
  const gallerySection = $('#gallerySection');
  if (gallerySection) {
    if (item.gallery && item.gallery.length > 0) {
      gallerySection.style.display = 'block';
      let currentSlide = 0;
      const slides = item.gallery;
      
      const updateSlide = () => {
        const img = $('#galleryCurrentImg');
        const bg = $('#galleryBgBlur');
        const counter = $('#galleryCounter');
        if (img) {
          img.src = slides[currentSlide];
          img.style.cursor = 'zoom-in';
          img.onclick = () => openLightbox(slides[currentSlide]);
        }
        if (bg) bg.src = slides[currentSlide];
        if (counter) counter.textContent = `${currentSlide + 1} / ${slides.length}`;
      };
      updateSlide();
      
      const prevBtn = $('#galleryPrevBtn');
      const nextBtn = $('#galleryNextBtn');
      if (prevBtn) prevBtn.onclick = () => { currentSlide = (currentSlide - 1 + slides.length) % slides.length; updateSlide(); };
      if (nextBtn) nextBtn.onclick = () => { currentSlide = (currentSlide + 1) % slides.length; updateSlide(); };
    } else {
      gallerySection.style.display = 'none';
    }
  }

  renderShowcase();
  renderComments(item.id);
  setupRatingForItem(item);
  updateWishlistButtons(item.id);
  
  $('#detailsPage').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Interative Star Rating Logic
function setupRatingForItem(item) {
  const stars = $$('.rate-star');
  const thanksMsgs = [$('#ratingThanks'), $('.rating-thanks-drawer')];
  
  if (!stars || stars.length === 0) return;
  
  thanksMsgs.forEach(msg => { if (msg) msg.style.display = 'none'; });

  const ratingsStr = localStorage.getItem('mcshop_user_ratings');
  let ratings = {};
  if (ratingsStr) {
    try { ratings = JSON.parse(ratingsStr); } catch (e) {}
  }

  const hasRated = ratings[item.id] !== undefined;
  const currentVal = hasRated ? ratings[item.id] : (item.rating || 5);

  function fillStars(upTo) {
    $$('.rate-star').forEach(s => {
      const v = parseInt(s.dataset.val);
      if (v <= upTo) {
        s.style.color = 'var(--accent-gold)';
        s.textContent = '★';
      } else {
        s.style.color = '#555';
        s.textContent = '☆';
      }
    });
  }

  fillStars(Math.round(currentVal));

  // Clone to strip old event listeners
  stars.forEach(star => {
    const newStar = star.cloneNode(true);
    star.parentNode.replaceChild(newStar, star);
  });

  const newStars = $$('.rate-star');

  if (hasRated) {
    newStars.forEach(s => s.style.cursor = 'default');
    thanksMsgs.forEach(msg => {
      if (msg) {
        msg.innerHTML = `You rated this ${ratings[item.id]} stars. <span class="edit-rating-btn" style="color:var(--accent-blue); cursor:pointer; text-decoration:underline; font-size:0.75rem; margin-left: 8px;">Edit</span>`;
        msg.style.display = 'block';
        msg.style.color = '#888';

        const editBtn = msg.querySelector('.edit-rating-btn');
        if (editBtn) {
          editBtn.addEventListener('click', () => {
            delete ratings[item.id];
            localStorage.setItem('mcshop_user_ratings', JSON.stringify(ratings));
            setupRatingForItem(item);
          });
        }
      }
    });
  } else {
    newStars.forEach(star => {
      star.style.cursor = 'pointer';
      star.addEventListener('mouseover', () => fillStars(parseInt(star.dataset.val)));
      star.addEventListener('mouseout', () => fillStars(Math.round(item.rating || 5)));
      star.addEventListener('click', () => {
        const val = parseInt(star.dataset.val);
        ratings[item.id] = val;
        localStorage.setItem('mcshop_user_ratings', JSON.stringify(ratings));
        
        // Adjust average mathematically
        item.rating = parseFloat((((item.rating || 5) * 5 + val) / 6).toFixed(1));
        saveItems();
        
        // Update any visible cards in the DOM instantly
        $$('.scroll-card').forEach(card => {
          if (card.dataset.itemId === item.id) {
            const valSpan = card.querySelector('.rating .value');
            if (valSpan) valSpan.textContent = item.rating;
          }
        });

        // Update overlays instantly
        if ($('#drawerRatingValue')) $('#drawerRatingValue').textContent = item.rating;
        if ($('#detailsPageRatingValue')) $('#detailsPageRatingValue').textContent = item.rating;
        
        thanksMsgs.forEach(msg => {
          if (msg) {
            msg.textContent = "Thanks for your review!";
            msg.style.color = 'var(--accent-green)';
            msg.style.display = 'block';
          }
        });
        setupRatingForItem(item);
      });
    });
  }
}

// Helper to render dynamic showcase blocks + sub features (merged)
function renderShowcase() {
  const leftCol = $('#detailsLeftCol');
  if (!leftCol || !window.currentLoadedItem) return;
  
  // Safely restore gallerySection to its sibling position so it doesn't get destroyed by leftCol.innerHTML = ''
  const gallerySection = $('#gallerySection');
  const detailsLeft = document.querySelector('.details-left');
  if (gallerySection && detailsLeft && gallerySection.parentNode === leftCol) {
    detailsLeft.insertBefore(gallerySection, leftCol.nextSibling);
  }
  
  let item = window.currentLoadedItem;
  if (!item.showcase) {
    item.showcase = [
      {
        title: 'Features Overview',
        desc: item.description || 'Main description here...',
        image: ''
      }
    ];
  }

  leftCol.innerHTML = '';
  const isAdmin = window.currentIsAdmin;

  item.showcase.forEach((sc, index) => {
    const block = document.createElement('div');
    block.className = 'feature-block';
    block.style.cssText = 'background: #2b2b2b; padding: 24px; border: 3px solid #111; border-top-color: #444; border-left-color: #444; margin-bottom: 16px;';
    
    let imgHTML = '';
    if (sc.image) {
      imgHTML = `<img src="${sc.image}" class="${isAdmin ? 'editable-image' : ''} showcase-img" data-index="${index}" style="max-width: 450px; max-height: 300px; width: 100%; object-fit: contain; display: block; margin: 0 auto 16px auto; border: 3px solid #111; border-top-color: #555; border-left-color: #555;" ${isAdmin ? 'title="Click to change image"' : ''} onerror="this.src='assets/images/featured.png'"/>`;
    } else if (isAdmin) {
      imgHTML = `<div class="editable-image showcase-img" data-index="${index}" style="width: 100%; height: 100px; background: #222; border: 2px dashed #555; display: flex; align-items: center; justify-content: center; color: #888; margin-bottom: 16px;" title="Click to add image">+ Add Image URL</div>`;
    }
    
    const editAttrs = isAdmin ? 'contenteditable="true" spellcheck="false"' : '';
    
    block.innerHTML = `
      <h3 class="showcase-title" data-index="${index}" style="font-size: 1.3rem; margin-bottom: 16px; color: var(--accent-gold); outline: none; border-bottom: 1px dashed transparent;" ${editAttrs}>${sc.title}</h3>
      ${imgHTML}
      <div class="showcase-desc" data-index="${index}" style="font-size: 1.05rem; color: #ddd; line-height: 1.6; outline: none; border-bottom: 1px dashed transparent;" ${editAttrs}>${sc.desc}</div>
    `;
    leftCol.appendChild(block);
  });

  // Move Gallery Section here (after overview)
  if (gallerySection) {
    leftCol.appendChild(gallerySection);
  }

  // Render Sub Features inline (merged with showcase)
  if (item.subFeatures && item.subFeatures.length > 0) {
    const heading = document.createElement('h3');
    heading.style = 'color: var(--accent-gold); font-size: 1.1rem; margin: 16px 0 8px 0;';
    heading.textContent = '🚀 Key Features';
    leftCol.appendChild(heading);

    item.subFeatures.forEach(feat => {
      const featCard = document.createElement('div');
      featCard.className = 'sub-feature-card';
      featCard.innerHTML = `
        ${feat.image ? `
          <div style="position: relative; width: 100%; aspect-ratio: 3/2; overflow: hidden; border-radius: 4px; border: 1px solid #333; max-height: 400px; cursor: zoom-in;" onclick="openLightbox('${feat.image}')">
            <img src="${feat.image}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(18px) brightness(0.3); transform: scale(1.2);" />
            <img src="${feat.image}" style="position: relative; width: 100%; height: 100%; object-fit: contain; z-index: 2;" alt="Feature" />
          </div>
        ` : ''}
        <p style="color: #ccc; font-size: 0.95rem; line-height: 1.6; margin: 0;">${feat.text || ''}</p>
      `;
      leftCol.appendChild(featCard);
    });
  }
  
  if (isAdmin) {
    const addBtn = document.createElement('button');
    addBtn.className = 'nav-btn';
    addBtn.style.cssText = 'width: 100%; justify-content: center; padding: 14px; color: #aaa;';
    addBtn.textContent = '+ Add New Showcase Block';
    addBtn.addEventListener('click', () => {
      item.showcase.push({ title: 'New Section', desc: 'Type description here...', image: '' });
      saveItems();
      renderShowcase();
    });
    leftCol.appendChild(addBtn);

    // Attach listeners for inline editing inside showcase
    $$('.showcase-title').forEach(el => {
      el.addEventListener('blur', (e) => {
        item.showcase[e.target.dataset.index].title = e.target.textContent;
        saveItems();
      });
    });
    $$('.showcase-desc').forEach(el => {
      el.addEventListener('blur', (e) => {
        item.showcase[e.target.dataset.index].desc = e.target.innerHTML;
        saveItems();
      });
    });
    $$('.showcase-img').forEach(el => {
      el.addEventListener('click', (e) => {
        window.currentImageUploadCallback = (dataUrl) => {
          item.showcase[e.target.dataset.index].image = dataUrl;
          saveItems();
          renderShowcase();
        };
        const uploader = $('#imageUploader');
        if (uploader) uploader.click();
      });
    });
  }
}

// ============================================
// UTILS
// ============================================
function formatNumber(num) {
  if (!num) return '0';
  num = parseFloat(num);
  if (isNaN(num)) return '0';
  
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
}

// ============================================
// COMMENTS SYSTEM
// ============================================
function renderComments(itemId) {
  const list = $('#commentsList');
  if (!list) return;
  
  list.innerHTML = '';
  
  let allComments = {};
  try {
    allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
  } catch(e) {}
  
  const comments = allComments[itemId] || [];
  
  if (comments.length === 0) {
    list.innerHTML = '<p style="color: #777; font-style: italic; font-size: 0.95rem;">No comments yet. Be the first to review!</p>';
  } else {
    const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
    const isAdmin = window.currentIsAdmin;

    comments.forEach((c, index) => {
      const div = document.createElement('div');
      div.style.cssText = 'background: #1f1f1f; padding: 16px; border-left: 4px solid var(--accent-blue); display: flex; flex-direction: column; gap: 8px; position: relative;';
      
      let actionsHTML = '';
      if (c.user === currentUser || isAdmin) {
        actionsHTML = `
          <div style="display: flex; gap: 8px; margin-top: 4px;">
            <button class="nav-btn edit-comment-btn" data-index="${index}" style="padding: 4px 8px; font-size: 0.75rem; color: var(--accent-gold); height: auto;">Edit</button>
            <button class="nav-btn delete-comment-btn" data-index="${index}" style="padding: 4px 8px; font-size: 0.75rem; color: var(--accent-red); height: auto;">Del</button>
          </div>
        `;
      }

      let betHTML = '';
      if (c.bet) {
        betHTML = `<p style="color: var(--accent-green); font-size: 0.9rem; margin: 4px 0 0 0;">Bet Price: ${formatNumber(c.bet.amount)}${c.bet.currency}</p>`;
      }

      let upvotes = 0;
      let downvotes = 0;
      let userVote = 0;
      if (c.votes) {
        Object.keys(c.votes).forEach(voter => {
          if (c.votes[voter] === 1) upvotes++;
          if (c.votes[voter] === -1) downvotes++;
          if (voter === currentUser) userVote = c.votes[voter];
        });
      }

      let voteHTML = `
        <div style="display: flex; gap: 4px; align-items: center; position: absolute; right: 16px; bottom: 16px;">
          <button class="nav-btn upvote-btn" data-index="${index}" style="padding: 2px 6px; font-size: 0.8rem; height: auto; ${userVote === 1 ? 'color: var(--accent-green); border-color: var(--accent-green);' : ''}">▲ ${upvotes}</button>
          <button class="nav-btn downvote-btn" data-index="${index}" style="padding: 2px 6px; font-size: 0.8rem; height: auto; ${userVote === -1 ? 'color: var(--accent-red); border-color: var(--accent-red);' : ''}">▼ ${downvotes}</button>
        </div>
      `;

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="color: #ddd; font-size: 1rem;">${c.user}</strong>
          <span style="color: #666; font-size: 0.8rem;">${c.date}</span>
        </div>
        <p style="color: #aaa; font-size: 0.95rem; line-height: 1.5; margin: 0;">${c.text}</p>
        ${betHTML}
        ${actionsHTML}
        ${voteHTML}
      `;
      list.appendChild(div);
    });

    $$('.edit-comment-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.dataset.index;
        const modal = $('#editCommentModal');
        const textEl = $('#editCommentText');
        const idxEl = $('#editCommentIndex');
        const betValEl = $('#editCommentBetVal');
        const betCurEl = $('#editCommentBetCur');
        
        idxEl.value = idx;
        textEl.value = comments[idx].text;
        
        if (comments[idx].bet) {
          betValEl.value = comments[idx].bet.amount;
          betCurEl.value = comments[idx].bet.currency;
        } else {
          betValEl.value = '';
          betCurEl.value = '$';
        }
        
        modal.classList.add('active');
        
        const saveHandler = () => {
          const newText = textEl.value.trim();
          if (newText) {
            comments[idxEl.value].text = newText;
            
            const newBetVal = betValEl.value;
            const newBetCur = betCurEl.value;
            if (newBetVal) {
              comments[idxEl.value].bet = { amount: newBetVal, currency: newBetCur };
            } else {
              delete comments[idxEl.value].bet;
            }
            
            allComments[itemId] = comments;
            localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
            renderComments(itemId);
          }
          modal.classList.remove('active');
          cleanup();
        };
        
        const cancelHandler = () => {
          modal.classList.remove('active');
          cleanup();
        };
        
        const cleanup = () => {
          $('#btnSaveEditComment').removeEventListener('click', saveHandler);
          $('#btnCancelEditComment').removeEventListener('click', cancelHandler);
        };
        
        // Remove existing listeners if any (by cloning is safer, but removeEventListener works if we use named functions)
        // Since we are adding new ones each click, we use named handlers and cleanup.
        $('#btnSaveEditComment').addEventListener('click', saveHandler);
        $('#btnCancelEditComment').addEventListener('click', cancelHandler);
      });
    });

    $$('.delete-comment-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.dataset.index;
        const modal = $('#deleteCommentModal');
        const idxEl = $('#deleteCommentIndex');
        
        idxEl.value = idx;
        modal.classList.add('active');
        
        const deleteHandler = () => {
          comments.splice(idxEl.value, 1);
          allComments[itemId] = comments;
          localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
          renderComments(itemId);
          modal.classList.remove('active');
          cleanup();
        };
        
        const cancelHandler = () => {
          modal.classList.remove('active');
          cleanup();
        };
        
        const cleanup = () => {
          $('#btnConfirmDeleteComment').removeEventListener('click', deleteHandler);
          $('#btnCancelDeleteComment').removeEventListener('click', cancelHandler);
        };
        
        $('#btnConfirmDeleteComment').addEventListener('click', deleteHandler);
        $('#btnCancelDeleteComment').addEventListener('click', cancelHandler);
      });
    });

    $$('.upvote-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.dataset.index;
        if (!comments[idx].votes) comments[idx].votes = {};
        if (comments[idx].votes[currentUser] === 1) {
          delete comments[idx].votes[currentUser];
        } else {
          comments[idx].votes[currentUser] = 1;
        }
        allComments[itemId] = comments;
        localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
        renderComments(itemId);
      });
    });

    $$('.downvote-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.dataset.index;
        if (!comments[idx].votes) comments[idx].votes = {};
        if (comments[idx].votes[currentUser] === -1) {
          delete comments[idx].votes[currentUser];
        } else {
          comments[idx].votes[currentUser] = -1;
        }
        allComments[itemId] = comments;
        localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
        renderComments(itemId);
      });
    });
  }
}

function initComments() {
  const postBtn = $('#postCommentBtn');
  const textArea = $('#newCommentText');
  
  if (!postBtn || !textArea) return;
  
  const toggleBetBtn = $('#toggleBetBtn');
  const betInputs = $('#betInputs');
  
  if (toggleBetBtn && betInputs) {
    const newToggle = toggleBetBtn.cloneNode(true);
    toggleBetBtn.parentNode.replaceChild(newToggle, toggleBetBtn);
    newToggle.addEventListener('click', () => {
      if (betInputs.style.display === 'none') {
        betInputs.style.display = 'flex';
        newToggle.textContent = '- Hide Bet';
      } else {
        betInputs.style.display = 'none';
        newToggle.textContent = '+ Add Bet';
        $('#newCommentBetVal').value = '';
      }
    });
  }

  // Clone to strip old listeners so they don't stack
  const newBtn = postBtn.cloneNode(true);
  postBtn.parentNode.replaceChild(newBtn, postBtn);
  
  newBtn.addEventListener('click', () => {
    const text = textArea.value.trim();
    if (!text) return;
    if (!window.currentLoadedItem) return;
    
    const itemId = window.currentLoadedItem.id;
    
    const betVal = $('#newCommentBetVal') ? $('#newCommentBetVal').value : '';
    const betCur = $('#newCommentBetCur') ? $('#newCommentBetCur').value : '';
    let betInfo = null;
    if (betVal) {
      betInfo = { amount: betVal, currency: betCur };
    }
    
    let allComments = {};
    try {
      allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
    } catch(e) {}
    
    if (!allComments[itemId]) allComments[itemId] = [];
    
    const d = new Date();
    const dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    // Fetch dynamic username
    const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
    allComments[itemId].push({
      user: currentUser,
      text: text,
      date: dateStr,
      bet: betInfo,
      votes: {}
    });
    
    localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
    
    textArea.value = '';
    if ($('#newCommentBetVal')) $('#newCommentBetVal').value = '';
    if (betInputs) betInputs.style.display = 'none';
    if ($('#toggleBetBtn')) $('#toggleBetBtn').textContent = '+ Add Bet';
    
    renderComments(itemId);
  });
}

// ============================================
// PROFILE SYSTEM
// ============================================
const MINECRAFT_NAMES = [
  'Alex', 'Steve', 'Creeper', 'Zombie', 'Skeleton', 'Enderman', 
  'Slime', 'Spider', 'Villager', 'Piglin', 'Ghast', 'Blaze', 
  'Wither', 'Iron Golem', 'Snow Golem', 'Wolf', 'Ocelot', 
  'Axolotl', 'Bee', 'Fox', 'Goat', 'Warden', 'Sheep', 'Cow', 'Pig'
];

function initProfile() {
  // --- Settings Dropdown ---
  const settingsBtn = $('#profileSettingsBtn');
  const settingsMenu = $('#profileSettingsMenu');
  
  // Define globally for the inline onclick
  window.toggleSettingsMenu = (e) => {
    if (e) e.stopPropagation();
    const menu = document.getElementById('profileSettingsMenu');
    if (!menu) return;
    const isShowing = menu.style.display === 'flex';
    menu.style.display = isShowing ? 'none' : 'flex';
    console.log('Global toggle menu:', menu.style.display);
  };

  if (settingsBtn && settingsMenu) {
    settingsBtn.addEventListener('click', (e) => {
      window.toggleSettingsMenu(e);
    });

    // Close on outside click
    document.addEventListener('click', () => {
      const menu = document.getElementById('profileSettingsMenu');
      if (menu) menu.style.display = 'none';
    });

    const menuRename = $('#menuRename');
    const menuLogout = $('#menuLogout');
    const menuAdminPanel = $('#menuAdminPanel');

    if (menuRename) {
      menuRename.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsMenu.classList.remove('active');
        const editBtn = $('#editUsernameBtn');
        if (editBtn) editBtn.click();
      });
    }

    if (menuLogout) {
      menuLogout.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsMenu.classList.remove('active');
        if (confirm("Are you sure you want to log out?")) {
          logout();
        }
      });
    }

    if (menuAdminPanel) {
      menuAdminPanel.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsMenu.classList.remove('active');
        $('#profilePage').style.display = 'none';
        const adminDashboard = $('#adminDashboard');
        if (adminDashboard) {
          adminDashboard.style.display = 'flex';
          renderAdminGrid();
        }
      });
    }
  }

  // --- Navigation logic ---
  const profileBtn = $('#profileBtn');
  const profilePage = $('#profilePage');
  const profileBackBtn = $('#profileBackBtn');

  if (profileBtn && profilePage) {
    profileBtn.addEventListener('click', () => {
      history.pushState({ type: 'profile' }, '', '/profile');
      $('#browsePopular').style.display = 'none';
      $('#browseAddons').style.display = 'none';
      const bnf = $('#browseNewsfeed');
      if (bnf) bnf.style.display = 'none';
      $('#adminDashboard').style.display = 'none';
      const catWrap = $('#categoryWrapper');
      if (catWrap) catWrap.style.display = 'none';
      const detailsPage = $('#detailsPage');
      if (detailsPage) detailsPage.style.display = 'none';

      renderPurchaseHistory();
      profilePage.style.display = 'block';
      
      // Update UI state when opening
      updateProfileUI();
    });
  }

  if (profileBackBtn && profilePage) {
    profileBackBtn.addEventListener('click', () => {
      if (window.history.state) {
        history.back();
      } else {
        history.pushState(null, '', '/');
        renderRoute('/');
      }
    });
  }

  // --- Initial state ---
  updateProfileUI();
}

function updateProfileUI() {
  const profileNameEl = $('#profileUsername');
  const profileAvatarEl = $('#profileLoggedIn .profile-avatar');
  const editBtn = $('#editUsernameBtn');
  const topNavName = $('.nav-title');
  const loggedInArea = $('#profileLoggedIn');
  const guestArea = $('#profileGuest');
  const verifyArea = $('#profileVerify');
  
  if (!profileNameEl) return;

  const createPostPanel = $('#feedCreatePostPanel');
  if (createPostPanel) {
    createPostPanel.style.display = isCurrentUserAdmin() ? 'flex' : 'none';
  }

  const tabAdmin = $('#tabAdmin');
  if (tabAdmin) {
    const isAdmin = isCurrentUserAdmin();
    tabAdmin.style.setProperty('display', isAdmin ? 'flex' : 'none', 'important');
  }
  
  const savedName = localStorage.getItem('mcshop_username');
  const isGuest = !localStorage.getItem('mcshop_current_user');
  const fbUser = typeof firebase !== 'undefined' ? firebase.auth().currentUser : null;

  // Reset displays
  if (loggedInArea) loggedInArea.style.display = 'none';
  if (guestArea) guestArea.style.display = 'none';
  if (verifyArea) verifyArea.style.display = 'none';

  if (isGuest) {
    if (guestArea) guestArea.style.display = 'flex';
    // if (topNavName) topNavName.textContent = 'MARKETPLACE';
  } else if (fbUser && !fbUser.emailVerified) {
    // BLOCKED: Verification required
    if (verifyArea) {
      verifyArea.style.display = 'flex';
      const msg = $('#verifyMessage');
      if (msg) msg.textContent = `We sent a verification link to ${fbUser.email}. Please check your inbox and click the link to activate your profile.`;
      
      const resendBtn = $('#resendVerifyBtn');
      const doneBtn = $('#verifyDoneBtn');
      const logoutBtn = $('#verifyLogoutBtn');
      
      if (resendBtn) resendBtn.onclick = () => {
        fbUser.sendEmailVerification().then(() => alert("Verification email resent!"));
      };
      
      if (doneBtn) doneBtn.onclick = () => {
        // Force reload user to check verification status
        fbUser.reload().then(() => {
          if (fbUser.emailVerified) {
            updateProfileUI();
          } else {
            alert("Email not yet verified. Please click the link in your email.");
          }
        });
      };
      
      if (logoutBtn) logoutBtn.onclick = () => logout();
    }
    // if (topNavName) topNavName.textContent = 'VERIFICATION REQUIRED';
  } else {
    // LOGGED IN & VERIFIED (or legacy local account)
    if (loggedInArea) loggedInArea.style.display = 'flex';
    
    profileNameEl.textContent = savedName;
    // if (topNavName) topNavName.textContent = savedName.toUpperCase() + ' PROFILE';

    const menuAdminPanel = $('#menuAdminPanel');
    if (menuAdminPanel) {
      const isAdmin = (fbUser && fbUser.email === 'mayor8900@gmail.com') || (savedName && (savedName.toLowerCase().replace(/\s+/g, '') === 'jmafkbedrock' || savedName.toLowerCase() === 'jmmayor414'));
      menuAdminPanel.style.display = isAdmin ? 'block' : 'none';
    }

    const profileEmailEl = $('#profileEmail');
    if (profileEmailEl) {
      const emailSpan = profileEmailEl.querySelector('span');
      const verifiedBadge = $('#emailVerifiedBadge');
      const verifyBtn = $('#verifyEmailBtn');
      
      const isFirebaseAvailable = typeof firebase !== 'undefined' && firebase.auth;
      const fbUser = isFirebaseAvailable ? firebase.auth().currentUser : null;
      
      if (fbUser) {
        profileEmailEl.style.display = 'flex';
        emailSpan.textContent = fbUser.email;
        if (fbUser.emailVerified) {
          verifiedBadge.style.display = 'block';
          verifyBtn.style.display = 'none';
        } else {
          verifiedBadge.style.display = 'none';
          verifyBtn.style.display = 'block';
          
          verifyBtn.onclick = () => {
            fbUser.sendEmailVerification().then(() => {
              alert("Verification email sent!");
              verifyBtn.textContent = "Sent!";
              verifyBtn.disabled = true;
            });
          };
        }
      } else {
        const localUser = JSON.parse(localStorage.getItem('mcshop_current_user') || '{}');
        if (localUser && localUser.email) {
          profileEmailEl.style.display = 'flex';
          emailSpan.textContent = localUser.email;
          verifiedBadge.style.display = 'block';
          verifyBtn.style.display = 'none';
        } else {
          profileEmailEl.style.display = 'none';
        }
      }
    }

    if (profileAvatarEl) {
      const nameLower = (savedName || '').toLowerCase();
      if (nameLower === 'alex') profileAvatarEl.src = 'assets/images/icon_alex.png';
      else if (nameLower === 'steve') profileAvatarEl.src = 'assets/images/icon_steve.png';
      else if (nameLower === 'llama') profileAvatarEl.src = 'assets/images/icon_llama.png';
      else if (nameLower === 'panda') profileAvatarEl.src = 'assets/images/icon_panda.png';
      else profileAvatarEl.src = 'assets/images/profile_screen_icon.png';
    }
  }
  
  if (editBtn) {
    // Refresh listener
    const newBtn = editBtn.cloneNode(true);
    editBtn.parentNode.replaceChild(newBtn, editBtn);
    
    newBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isGuest) {
        alert("Please sign in to change your username.");
        return;
      }
      const modal = $('#renameModal');
      const input = $('#renameInput');
      const confirmBtn = $('#btnConfirmRename');
      const cancelBtn = $('#btnCancelRename');
      
      if (modal && input) {
        input.value = localStorage.getItem('mcshop_username') || 'JMAFK';
        modal.classList.add('active');
        
        // Setup confirmation
        confirmBtn.onclick = () => {
          const newName = input.value.trim();
          if (newName.length > 0) {
            const users = JSON.parse(localStorage.getItem('mcshop_users') || '[]');
            const current = JSON.parse(localStorage.getItem('mcshop_current_user') || '{}');
            
            // Update in users list
            const idx = users.findIndex(u => u.username === current.username);
            if (idx !== -1) {
              users[idx].username = newName;
              localStorage.setItem('mcshop_users', JSON.stringify(users));
            }
            
            // Update current user
            current.username = newName;
            localStorage.setItem('mcshop_current_user', JSON.stringify(current));
            localStorage.setItem('mcshop_username', newName.substring(0, 16));
            
            modal.classList.remove('active');
            updateProfileUI();
          }
        };
        
        // Setup cancel
        cancelBtn.onclick = () => modal.classList.remove('active');
      }
    });
  }
}

// ============================================
// COIN SYSTEM
// ============================================
let USER_COINS = 0;

function initCoins() {
  const storedCoins = localStorage.getItem('mcshop_coins');
  if (storedCoins) {
    USER_COINS = parseInt(storedCoins) || 0;
  } else {
    USER_COINS = 8400; // Default starting coins
    localStorage.setItem('mcshop_coins', USER_COINS);
  }
  updateCoinDisplay();
  
  const coinDisplay = $('#coinDisplay');
  const coinModal = $('#coinModal');
  const closeCoinModalBtn = $('#closeCoinModalBtn');

  if (coinDisplay && coinModal) {
    coinDisplay.addEventListener('click', () => {
      coinModal.classList.add('active');
    });
  }

  if (closeCoinModalBtn && coinModal) {
    closeCoinModalBtn.addEventListener('click', () => {
      coinModal.classList.remove('active');
    });
  }

  $$('.coin-package').forEach(pkg => {
    pkg.addEventListener('mouseover', () => pkg.style.borderColor = '#6f6f6f');
    pkg.addEventListener('mouseout', () => pkg.style.borderColor = '#111');
    pkg.addEventListener('click', () => {
      const amount = parseInt(pkg.dataset.amount);
      if (amount && !isNaN(amount)) {
        USER_COINS += amount;
        localStorage.setItem('mcshop_coins', USER_COINS);
        updateCoinDisplay();
        
        // Quick visual feedback
        const oldHtml = pkg.innerHTML;
        pkg.innerHTML = `<h3 style="color: var(--accent-green); margin:0;">Purchased!</h3>`;
        setTimeout(() => {
          pkg.innerHTML = oldHtml;
          coinModal.classList.remove('active');
        }, 800);
      }
    });
  });
}

function updateCoinDisplay() {
  const globalCoin = $('#globalCoinAmount');
  const profileCoin = $('#profileCoinCount');
  const formatted = USER_COINS.toLocaleString();
  if (globalCoin) globalCoin.textContent = formatted;
  if (profileCoin) profileCoin.textContent = formatted;
}

// ============================================
// CART SYSTEM
// ============================================
let CART = [];

function initCart() {
  const storedCart = localStorage.getItem('mcshop_cart');
  if (storedCart) {
    try {
      CART = JSON.parse(storedCart);
    } catch(e) {}
  }
  updateCartUI();

  // Cart Modal Toggle
  const cartBtn = $('#cartBtn');
  const cartModal = $('#cartModal');
  const closeCartBtn = $('#closeCartBtn');

  if (cartBtn && cartModal) {
    cartBtn.addEventListener('click', () => {
      renderCartItems();
      cartModal.classList.add('active');
    });
  }

  if (closeCartBtn && cartModal) {
    closeCartBtn.addEventListener('click', () => cartModal.classList.remove('active'));
  }

  // Add to Cart Buttons
  const detailsAddToCartBtn = $('#detailsAddToCartBtn');
  if (detailsAddToCartBtn) {
    detailsAddToCartBtn.addEventListener('click', () => {
      if (window.currentLoadedItem && !window.currentIsAdmin) {
        addToCart(window.currentLoadedItem);
      } else if (window.currentIsAdmin) {
        alert("You cannot add items to cart while in Admin Edit Mode.");
      }
    });
  }

  const drawerAddToCartBtn = $('#drawerAddToCartBtn');
  if (drawerAddToCartBtn) {
    drawerAddToCartBtn.addEventListener('click', () => {
      if (window.currentLoadedItem) {
        addToCart(window.currentLoadedItem);
      }
    });
  }
  
  // Checkout -> Pre-Order
  const checkoutBtn = $('#checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (CART.length === 0) {
        alert("Your cart is empty.");
        return;
      }
      
      // Calculate total cost
      let totalCost = 0;
      CART.forEach(item => totalCost += (item.price || 0));
      
      // Close cart, open pre-order details
      cartModal.classList.remove('active');
      
      const preOrderModal = $('#preOrderModal');
      if (preOrderModal) {
        // Populate default values
        const preOrderContact = $('#preOrderContact');
        const preOrderIgn = $('#preOrderIgn');
        const current = JSON.parse(localStorage.getItem('mcshop_current_user') || '{}');
        
        if (preOrderContact) {
          preOrderContact.value = current.email || localStorage.getItem('mcshop_username') || '';
        }
        if (preOrderIgn) {
          preOrderIgn.value = current.username || localStorage.getItem('mcshop_username') || '';
        }
        
        $('#preOrderItemsCount').textContent = CART.length + (CART.length === 1 ? ' item' : ' items');
        $('#preOrderTotalSum').textContent = '$' + (totalCost / 100).toFixed(2);
        
        preOrderModal.classList.add('active');
      }
    });
  }

  // Pre-Order Modal Buttons
  const btnCancelPreOrder = $('#btnCancelPreOrder');
  if (btnCancelPreOrder) {
    btnCancelPreOrder.onclick = () => {
      $('#preOrderModal').classList.remove('active');
      cartModal.classList.add('active'); // Go back to cart
    };
  }

  const btnConfirmPreOrder = $('#btnConfirmPreOrder');
  if (btnConfirmPreOrder) {
    btnConfirmPreOrder.onclick = async () => {
      const ignInfo = $('#preOrderIgn') ? $('#preOrderIgn').value.trim() : '';
      const contactInfo = $('#preOrderContact') ? $('#preOrderContact').value.trim() : '';
      
      if (!ignInfo) {
        playSound('error');
        alert("Wait! Please enter your In-Game Name (IGN) or Name.");
        return;
      }
      if (!contactInfo) {
        playSound('error');
        alert("Wait! Please enter your Discord username or Email so I can contact you.");
        return;
      }

      // Show custom Minecraft style confirm modal
      const preOrderConfirmModal = $('#preOrderConfirmModal');
      if (preOrderConfirmModal) {
        preOrderConfirmModal.classList.add('active');
        playSound('click');

        const btnCancelConfirm = $('#btnCancelPreOrderConfirm');
        const btnConfirmConfirm = $('#btnConfirmPreOrderConfirm');

        btnCancelConfirm.onclick = () => {
          preOrderConfirmModal.classList.remove('active');
          playSound('click');
        };

        btnConfirmConfirm.onclick = async () => {
          preOrderConfirmModal.classList.remove('active');
          playSound('click');

          btnConfirmPreOrder.disabled = true;
          btnConfirmPreOrder.textContent = 'Submitting...';

          const orderId = 'ORD_' + Math.floor(100000 + Math.random() * 900000);
          const dateStr = new Date().toLocaleString();
          const itemsList = CART.map(i => ({ id: i.id, title: i.title, price: i.price, creator: getCreatorDisplay(i.creator) }));
          
          let totalCost = 0;
          CART.forEach(item => totalCost += (item.price || 0));
          const totalUSD = (totalCost / 100).toFixed(2);

          const newOrder = {
            id: orderId,
            date: dateStr,
            ign: ignInfo,
            contact: contactInfo,
            items: itemsList,
            totalUSD: totalUSD,
            status: 'Pending'
          };

          window.lastSubmittedOrder = newOrder;

          // Submit to server
          const success = await submitPreOrder(newOrder);
          
          btnConfirmPreOrder.disabled = false;
          btnConfirmPreOrder.textContent = 'Confirm Pre-Order';

          if (success) {
            // Clear Cart
            CART = [];
            saveCart();
            updateCartUI();

            // Close pre-order modal
            $('#preOrderModal').classList.remove('active');

            // Populate Receipt Modal
            $('#recOrderId').textContent = newOrder.id;
            $('#recDate').textContent = newOrder.date;
            $('#recIgn').textContent = newOrder.ign;
            $('#recContact').textContent = newOrder.contact;
            $('#recTotalCost').textContent = '$' + newOrder.totalUSD;

            generateHTMLBarcode(newOrder.id, $('#recBarcode'));

            const recItemsList = $('#recItemsList');
            recItemsList.innerHTML = '';
            newOrder.items.forEach(item => {
              const li = document.createElement('li');
              li.style.cssText = 'display:flex; justify-content:space-between; margin-bottom:4px; font-size:0.8rem;';
              li.innerHTML = `<span>- ${item.title}</span><span>$${(item.price/100).toFixed(2)}</span>`;
              recItemsList.appendChild(li);
            });

            // Show receipt modal
            $('#receiptModal').classList.add('active');
            playSound('purchase');
          } else {
            playSound('error');
            alert("Failed to submit pre-order. Please verify backend connection and try again.");
          }
        };
      }
    };
  }

  // Receipt Modal Actions
  const btnPrintReceipt = $('#btnPrintReceipt');
  if (btnPrintReceipt) {
    btnPrintReceipt.onclick = () => {
      window.print();
    };
  }

  const btnDownloadReceipt = $('#btnDownloadReceipt');
  if (btnDownloadReceipt) {
    btnDownloadReceipt.onclick = () => {
      if (window.lastSubmittedOrder) {
        downloadReceiptImage(window.lastSubmittedOrder);
      }
    };
  }

  const btnCloseReceipt = $('#btnCloseReceipt');
  if (btnCloseReceipt) {
    btnCloseReceipt.onclick = () => {
      $('#receiptModal').classList.remove('active');
    };
  }
}

function addToCart(item) {
  if (CART.find(i => i.id === item.id)) {
    alert("This item is already in your cart.");
    return;
  }
  CART.push(item);
  saveCart();
  
  // Find which image is visible
  let sourceImg = null;
  if ($('#drawerOverlay') && $('#drawerOverlay').classList.contains('active')) {
    sourceImg = $('#drawerImage');
  } else if ($('#detailsPage') && $('#detailsPage').style.display === 'block') {
    sourceImg = $('#detailsPageHero');
  }
  
  if (sourceImg) {
    animateFlyToCart(sourceImg, item.image);
  }
  
  // Delay the cart count update until animation finishes
  setTimeout(() => {
    const countSpan = $('#cartCount');
    if (countSpan) {
      countSpan.textContent = 'Added!';
      countSpan.style.color = 'var(--accent-green)';
      setTimeout(() => {
        updateCartUI();
        countSpan.style.color = '';
      }, 1000);
    } else {
      updateCartUI();
    }
  }, sourceImg ? 800 : 0);
}

function animateFlyToCart(sourceElement, imageUrl) {
  const cartBtn = $('#cartBtn');
  if (!cartBtn || !sourceElement) return;

  const startRect = sourceElement.getBoundingClientRect();
  const endRect = cartBtn.getBoundingClientRect();

  const img = document.createElement('img');
  img.src = imageUrl;
  img.style.position = 'fixed';
  img.style.left = startRect.left + 'px';
  img.style.top = startRect.top + 'px';
  img.style.width = startRect.width + 'px';
  img.style.height = startRect.height + 'px';
  img.style.objectFit = 'cover';
  img.style.zIndex = '999999';
  img.style.borderRadius = '4px';
  img.style.boxShadow = '0 0 10px rgba(0,0,0,0.5)';
  img.style.transition = 'all 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
  img.style.pointerEvents = 'none';

  document.body.appendChild(img);

  // Trigger reflow
  img.getBoundingClientRect();

  const targetX = endRect.left + (endRect.width / 2) - 10;
  const targetY = endRect.top + (endRect.height / 2) - 10;

  img.style.left = targetX + 'px';
  img.style.top = targetY + 'px';
  img.style.width = '20px';
  img.style.height = '20px';
  img.style.opacity = '0.2';
  img.style.transform = 'scale(0.5) rotate(360deg)';

  setTimeout(() => {
    img.remove();
    cartBtn.style.transition = 'transform 0.2s, border-color 0.2s';
    cartBtn.style.transform = 'scale(1.1)';
    cartBtn.style.borderColor = 'var(--accent-green)';
    setTimeout(() => {
      cartBtn.style.transform = 'scale(1)';
      cartBtn.style.borderColor = '';
    }, 200);
  }, 800);
}

function saveCart() {
  localStorage.setItem('mcshop_cart', JSON.stringify(CART));
}

function updateCartUI() {
  const countSpan = $('#cartCount');
  if (countSpan) countSpan.textContent = CART.length;
}

function renderCartItems() {
  const container = $('#cartItemsContainer');
  if (!container) return;

  container.innerHTML = '';
  let total = 0;

  const totalCoinsSpan = $('#cartTotalCoins');
  const totalUsdSpan = $('#cartTotalUSD');

  if (CART.length === 0) {
    container.innerHTML = '<p style="color: #aaa; text-align: center; padding: 20px;">Your cart is empty.</p>';
    if (totalCoinsSpan) totalCoinsSpan.textContent = '0';
    if (totalUsdSpan) totalUsdSpan.textContent = '0.00';
    return;
  }

  CART.forEach((item, index) => {
    total += item.price || 0;
    const itemEl = document.createElement('div');
    itemEl.style.cssText = 'display: flex; gap: 16px; background: #222; padding: 12px; border: 2px solid #333; align-items: center;';
    itemEl.innerHTML = `
      <img src="${item.image}" style="width: 80px; height: 50px; object-fit: cover; border: 2px solid #111;" />
      <div style="flex: 1;">
        <h4 style="margin: 0; color: #fff; font-size: 1.1rem;">${item.title}</h4>
        <div style="color: var(--accent-green); font-size: 0.9rem;">${item.price > 0 ? '$' + (item.price / 100).toFixed(2) : 'Free'}</div>
      </div>
      <button class="nav-btn remove-cart-btn" data-index="${index}" style="padding: 6px 12px; color: var(--accent-red);">Remove</button>
    `;
    container.appendChild(itemEl);
  });

  if (totalCoinsSpan) totalCoinsSpan.textContent = total;
  if (totalUsdSpan) totalUsdSpan.textContent = (total / 100).toFixed(2);

  $$('.remove-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.target.dataset.index;
      CART.splice(idx, 1);
      saveCart();
      updateCartUI();
      renderCartItems(); // Re-render modal
    });
  });
}

// Start when DOM ready
document.addEventListener('DOMContentLoaded', async () => {
  async function fetchBackendData() {
    try {
      const res = await fetch('/api/data?_t=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        let changed = false;
        
        if (data.items) {
          const itemsStr = JSON.stringify(data.items);
          if (itemsStr !== localStorage.getItem('mcshop_items')) {
            window.pendingSync['mcshop_items'] = itemsStr;
            try {
              originalSetItem('mcshop_items', itemsStr);
            } catch (err) {
              console.warn("Failed to cache mcshop_items to localStorage:", err);
            }
            Object.assign(ITEMS, data.items);
            changed = true;
          }
        }
        if (data.comments) {
          const commentsStr = JSON.stringify(data.comments);
          if (commentsStr !== localStorage.getItem('mcshop_comments')) {
            window.pendingSync['mcshop_comments'] = commentsStr;
            try {
              originalSetItem('mcshop_comments', commentsStr);
            } catch (err) {
              console.warn("Failed to cache mcshop_comments to localStorage:", err);
            }
            changed = true;
          }
        }
        if (data.pre_orders) {
          const preOrdersStr = JSON.stringify(data.pre_orders);
          if (preOrdersStr !== localStorage.getItem('mcshop_pre_orders')) {
            window.pendingSync['mcshop_pre_orders'] = preOrdersStr;
            try {
              originalSetItem('mcshop_pre_orders', preOrdersStr);
            } catch (err) {
              console.warn("Failed to cache mcshop_pre_orders to localStorage:", err);
            }
            changed = true;
          }
        }
        if (data.discord) {
          const discordStr = JSON.stringify(data.discord);
          if (discordStr !== localStorage.getItem('mcshop_discord')) {
            window.pendingSync['mcshop_discord'] = discordStr;
            try {
              originalSetItem('mcshop_discord', discordStr);
            } catch (err) {
              console.warn("Failed to cache mcshop_discord to localStorage:", err);
            }
            changed = true;
          }
        }
        return changed;
      }
    } catch (e) {
      console.error("Could not sync from server", e);
    }
    return false;
  }

  await fetchBackendData();
  init();

  // SPA Routing Init
  renderRoute(window.location.pathname);
  
  window.addEventListener('popstate', () => {
    renderRoute(window.location.pathname);
  });

  // Live polling for real-time updates
  setInterval(async () => {
    // Don't poll if we are currently syncing to avoid race conditions
    if (window.isSyncing) return;
    
    const hasChanges = await fetchBackendData();
    if (hasChanges) {
      // Refresh current details page if open
      if (window.currentLoadedItem && document.getElementById('detailsPage').style.display === 'block') {
        const itemId = window.currentLoadedItem.id;
        for (const cat in ITEMS) {
          const found = ITEMS[cat].find(i => i.id === itemId);
          if (found) window.currentLoadedItem = found;
        }
        renderComments(itemId);
        document.getElementById('detailsPageTitle').textContent = window.currentLoadedItem.title;
        document.getElementById('detailsPagePrice').textContent = window.currentLoadedItem.price > 0 ? window.currentLoadedItem.price + ' Coins' : 'Free';
        if(document.getElementById('detailsPageSize')) document.getElementById('detailsPageSize').textContent = window.currentLoadedItem.size || '15.4 MB';
        if(document.getElementById('detailsPageVersion')) document.getElementById('detailsPageVersion').textContent = window.currentLoadedItem.version || '1.0.4';
      }
      
      // Refresh admin dashboard if open
      if (document.getElementById('adminDashboard') && document.getElementById('adminDashboard').style.display === 'flex') {
        renderAdminGrid();
        renderAdminOrders();
      }
      
      // Update badge count
      updateAdminOrderCount();
      
      // Refresh home rows
      populateScrollRow('scrollPopular', ITEMS.worlds);
      populateScrollRow('scrollAddons', ITEMS.addons);
      
      // Refresh updates feed if open
      if (document.getElementById('browseUpdatesFeed') && document.getElementById('browseUpdatesFeed').style.display === 'flex') {
        renderUpdatesFeed();
      }
    }
  }, 2000);
});

// ============================================
// AUTH SYSTEM
// ============================================
let CURRENT_USER = null;

function initAuth() {
  const authModal = $('#authModal');
  const tabSignIn = $('#tabSignInBtn');
  const tabSignUp = $('#tabSignUpBtn');
  const authTitle = $('#authTitle');
  const authError = $('#authError');
  const signUpFields = $('#signUpFields');
  const btnConfirm = $('#btnConfirmAuth');
  const btnCancel = $('#btnCancelAuth');
  const profileSignInBtn = $('#profileSignInBtn');

  let mode = 'signin';

  if (!authModal) return;

  const isFirebaseAvailable = typeof firebase !== 'undefined' && firebase.auth;

  // Listen for auth state changes
  if (isFirebaseAvailable) {
    firebase.auth().onAuthStateChanged((user) => {
      if (user) {
        loginFirebase(user);
      } else {
        if (localStorage.getItem('mcshop_firebase_active')) {
          logoutLocal();
          localStorage.removeItem('mcshop_firebase_active');
        }
      }
    });
  }

  const switchMode = (newMode) => {
    mode = newMode;
    authError.style.display = 'none';
    const emailWrapper = $('#authEmailWrapper');
    const confirmWrapper = $('#authConfirmWrapper');
    
    if (mode === 'signin') {
      tabSignIn.classList.add('active');
      tabSignIn.style.color = 'white';
      tabSignUp.classList.remove('active');
      tabSignUp.style.color = '#888';
      authTitle.textContent = isFirebaseAvailable ? 'Welcome Back!' : 'Welcome Back (Local Mode)';
      if (emailWrapper) emailWrapper.style.display = 'none';
      if (confirmWrapper) confirmWrapper.style.display = 'none';
      btnConfirm.textContent = 'Sign In';
      $('#authUsername').placeholder = isFirebaseAvailable ? 'Email Address' : 'Username or Email';
    } else {
      tabSignUp.classList.add('active');
      tabSignUp.style.color = 'white';
      tabSignIn.classList.remove('active');
      tabSignIn.style.color = '#888';
      authTitle.textContent = isFirebaseAvailable ? 'Create Account' : 'Create Account (Local Mode)';
      if (emailWrapper) emailWrapper.style.display = 'flex';
      if (confirmWrapper) confirmWrapper.style.display = 'flex';
      btnConfirm.textContent = 'Sign Up';
      $('#authUsername').placeholder = 'Username';
    }
  };

  tabSignIn.addEventListener('click', () => switchMode('signin'));
  tabSignUp.addEventListener('click', () => switchMode('signup'));

  const openAuth = () => {
    switchMode('signin');
    authModal.classList.add('active');
  };

  if (profileSignInBtn) profileSignInBtn.addEventListener('click', openAuth);

  // Password Visibility Toggle
  document.querySelectorAll('.password-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const targetId = toggle.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input.type === 'password') {
        input.type = 'text';
        toggle.textContent = '👁️‍🗨️';
      } else {
        input.type = 'password';
        toggle.textContent = '👁️';
      }
    });
  });

  btnCancel.addEventListener('click', () => authModal.classList.remove('active'));

  btnConfirm.addEventListener('click', () => {
    const user = $('#authUsername').value.trim();
    const email = $('#authEmail') ? $('#authEmail').value.trim() : '';
    const pass = $('#authPassword').value;
    const confirmPass = $('#authConfirmPassword').value;

    if (!user || !pass || (mode === 'signup' && (!email || !confirmPass))) {
      authError.textContent = 'Please fill in all fields.';
      authError.style.display = 'block';
      return;
    }

    if (mode === 'signup') {
      if (user.length > 16) {
        authError.textContent = 'Username must be 16 characters or less.';
        authError.style.display = 'block';
        return;
      }
      if (pass.length < 6) {
        authError.textContent = 'Password must be at least 6 characters.';
        authError.style.display = 'block';
        return;
      }
      if (pass !== confirmPass) {
        authError.textContent = 'Passwords do not match.';
        authError.style.display = 'block';
        return;
      }
    }

    if (isFirebaseAvailable) {
      if (mode === 'signin') {
        firebase.auth().signInWithEmailAndPassword(user, pass)
          .then(() => {
            localStorage.setItem('mcshop_firebase_active', 'true');
            authModal.classList.remove('active');
          })
          .catch(err => {
            authError.textContent = err.message;
            authError.style.display = 'block';
          });
      } else {
        firebase.auth().createUserWithEmailAndPassword(email, pass)
          .then((userCredential) => {
            const fbUser = userCredential.user;
            return fbUser.updateProfile({ displayName: user })
              .then(() => {
                fbUser.sendEmailVerification();
                localStorage.setItem('mcshop_firebase_active', 'true');
                alert("Account created! A verification email has been sent to " + email);
                authModal.classList.remove('active');
              });
          })
          .catch(err => {
            authError.textContent = err.message;
            authError.style.display = 'block';
          });
      }
    } else {
      // Local Auth Database Fallback
      const localUsers = JSON.parse(localStorage.getItem('mcshop_local_users') || '[]');
      if (mode === 'signin') {
        const matched = localUsers.find(u => (u.email === user || u.username === user) && u.password === pass);
        if (matched) {
          loginLocalSession(matched);
          authModal.classList.remove('active');
        } else {
          authError.textContent = 'Invalid username/email or password (Local Offline Mode).';
          authError.style.display = 'block';
        }
      } else {
        if (localUsers.find(u => u.email === email)) {
          authError.textContent = 'Email already registered locally.';
          authError.style.display = 'block';
          return;
        }
        if (localUsers.find(u => u.username === user)) {
          authError.textContent = 'Username already taken locally.';
          authError.style.display = 'block';
          return;
        }
        const newUser = {
          username: user,
          email: email,
          password: pass,
          verified: true,
          uid: 'local_' + Date.now()
        };
        localUsers.push(newUser);
        localStorage.setItem('mcshop_local_users', JSON.stringify(localUsers));
        loginLocalSession(newUser);
        alert("Account created successfully in Local offline mode!");
        authModal.classList.remove('active');
      }
    }
  });
}

function loginFirebase(fbUser) {
  const user = {
    username: fbUser.displayName || fbUser.email.split('@')[0],
    email: fbUser.email,
    uid: fbUser.uid,
    verified: fbUser.emailVerified,
    coins: parseInt(localStorage.getItem('mcshop_coins')) || 8400,
    history: JSON.parse(localStorage.getItem('mcshop_history')) || []
  };
  
  CURRENT_USER = user;
  localStorage.setItem('mcshop_current_user', JSON.stringify(user));
  localStorage.setItem('mcshop_username', user.username);
  localStorage.setItem('mcshop_coins', user.coins);
  localStorage.setItem('mcshop_history', JSON.stringify(user.history));
  localStorage.setItem('mcshop_firebase_active', 'true');
  
  USER_COINS = user.coins;
  updateCoinDisplay();
  updateProfileUI();
}

function logout() {
  const isFirebaseAvailable = typeof firebase !== 'undefined' && firebase.auth;
  if (isFirebaseAvailable && firebase.auth().currentUser) {
    firebase.auth().signOut().then(() => {
      logoutLocal();
    });
  } else {
    logoutLocal();
  }
}

function logoutLocal() {
  CURRENT_USER = null;
  localStorage.removeItem('mcshop_current_user');
  localStorage.removeItem('mcshop_username');
  localStorage.removeItem('mcshop_coins');
  localStorage.removeItem('mcshop_history');
  localStorage.removeItem('mcshop_firebase_active');
  
  USER_COINS = 8400;
  updateCoinDisplay();
  updateProfileUI();
  
  const profilePage = $('#profilePage');
  if (profilePage && profilePage.style.display === 'block') {
    const homeTab = document.querySelector('[data-tab="home"]');
    if (homeTab) homeTab.click();
  }
}

// ============================================
// PROFILE SYSTEM
// ============================================

function renderPurchaseHistory() {
  const container = $('#purchaseHistoryContainer');
  if (!container) return;

  container.innerHTML = '';
  
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem('mcshop_history')) || [];
  } catch(e) {}

  if (history.length === 0) {
    container.innerHTML = '<p style="color: #aaa; padding: 20px;">You haven\'t purchased anything yet.</p>';
    return;
  }

  history.forEach(item => {
    const el = document.createElement('div');
    el.style.cssText = 'display: flex; gap: 16px; background: #2b2b2b; padding: 12px; border: 2px solid #3c3c3c; align-items: center; cursor: pointer; transition: 0.2s;';
    el.innerHTML = `
      <img src="${item.image}" style="width: 100px; height: 60px; object-fit: cover; border: 2px solid #111;" />
      <div style="flex: 1;">
        <h4 style="margin: 0; color: #fff; font-size: 1.1rem; margin-bottom: 4px;">${item.title}</h4>
        <div style="color: #888; font-size: 0.85rem;">Purchased: ${item.purchaseDate || 'Unknown'}</div>
      </div>
      <button class="nav-btn" style="padding: 8px 16px; pointer-events: none;">View</button>
    `;
    
    el.addEventListener('mouseover', () => el.style.borderColor = '#6f6f6f');
    el.addEventListener('mouseout', () => el.style.borderColor = '#3c3c3c');
    el.addEventListener('click', () => {
      $('#profilePage').style.display = 'none';
      openDetailsPage(item, false);
    });
    
    container.appendChild(el);
  });
}

function openCategoryGrid(title, itemsArray, pushState = true) {
  if (pushState) {
    const slug = title.toLowerCase().includes('addon') ? 'addons' : 'worlds';
    history.pushState({ type: 'category', name: slug }, '', `/category/${slug}`);
  }
  // Hide main browse rows
  const bp = $('#browsePopular');
  if (bp) bp.style.display = 'none';
  const ba = $('#browseAddons');
  if (ba) ba.style.display = 'none';
  const bnf = $('#browseNewsfeed');
  if (bnf) bnf.style.display = 'none';
  
  // Hide admin, details, profile
  const ad = $('#adminDashboard');
  if (ad) ad.style.display = 'none';
  const dp = $('#detailsPage');
  if (dp) dp.style.display = 'none';
  const pp = $('#profilePage');
  if (pp) pp.style.display = 'none';
  
  // Update Grid Title
  const gridTitle = $('#categoryGridTitle');
  if (gridTitle) gridTitle.textContent = title;
  
  // Populate the Grid!
  populateScrollRow('categoryGridContainer', itemsArray);
  
  // Show Grid Page
  const gridPage = $('#categoryGridPage');
  if (gridPage) gridPage.style.display = 'block';
}

// --- FEATURED BANNER LOGIC ---
function initBanner() {
  const banner = document.getElementById("featuredBanner");
  const dotsContainer = document.getElementById("bannerDots");
  if (!banner || !dotsContainer) return;

  // Check if ITEMS is ready (at least initialized)
  if (typeof ITEMS === 'undefined' || !ITEMS.worlds || !ITEMS.addons) {
    console.log("Banner waiting for data...");
    setTimeout(initBanner, 500);
    return;
  }

  // Gather all available items from store database
  let allAvailableItems = [];
  for (const cat of ['worlds', 'addons', 'skins', 'new']) {
    if (ITEMS[cat] && ITEMS[cat].length > 0) {
      allAvailableItems = allAvailableItems.concat(ITEMS[cat]);
    }
  }

  let featuredItems = [];
  if (allAvailableItems.length > 0) {
    const ids = new Set();
    const unique = [];
    allAvailableItems.forEach(item => {
      if (item && item.id && !ids.has(item.id)) {
        ids.add(item.id);
        unique.push(item);
      }
    });
    featuredItems = unique.slice(0, 4).map(item => ({
      id: item.id,
      title: item.title,
      image: item.image || 'assets/images/featured.png',
      badge: item.badge || 'NEW',
      desc: item.description ? item.description.replace(/<[^>]*>/g, '').substring(0, 100) + '...' : 'Check out this amazing creation in our store!'
    }));
  }

  // Fill up to 4 slides with beautiful default fallback items
  const fallbackSlides = [
    { id: 'w1', title: 'SkyBlock Paradise', image: 'assets/images/skyblock.png', badge: 'world', desc: 'Experience the ultimate skyblock adventure with custom islands.' },
    { id: 'w2', title: 'Medieval Kingdom', image: 'assets/images/medieval.png', badge: 'world', desc: 'Build your own empire in a sprawling medieval landscape.' },
    { id: 'a6', title: 'Dragon Riders', image: 'assets/images/dragons.png', badge: 'addon', desc: 'Tame and ride powerful dragons to dominate the skies.' },
    { id: 'a1', title: 'Ultra Shaders', image: 'assets/images/prizma.png', badge: 'addon', desc: 'Breathtaking visuals with realistic lighting and dynamic shadows.' }
  ];

  while (featuredItems.length < 4 && fallbackSlides.length > 0) {
    const nextFallback = fallbackSlides.shift();
    if (!featuredItems.find(f => f.id === nextFallback.id)) {
      featuredItems.push(nextFallback);
    }
  }

  // Clear initial loading slide
  banner.innerHTML = "";
  dotsContainer.innerHTML = "";

  featuredItems.forEach((item, index) => {
    if (!item || !item.image) return;
    const slide = document.createElement("div");
    slide.className = `banner-slide ${index === 0 ? "active" : ""}`;
    slide.innerHTML = `
      <img src="${item.image}" class="banner-img" />
      <div class="banner-content">
        <span class="banner-badge">FEATURED ${item.badge ? item.badge.toUpperCase() : 'NEW'}</span>
        <h2 class="banner-title">${item.title}</h2>
        <p class="banner-desc">${item.desc}</p>
        <button class="nav-btn" onclick="openItemDrawer('${item.id}')" style="color: var(--accent-gold); border-color: var(--accent-gold); margin-top: 12px; padding: 10px 24px;">Explore Now</button>
      </div>
    `;
    banner.appendChild(slide);

    const dot = document.createElement("div");
    dot.className = `banner-dot ${index === 0 ? "active" : ""}`;
    dot.onclick = (e) => {
      e.stopPropagation();
      window.goToBannerSlide(index);
    };
    dotsContainer.appendChild(dot);
  });

  let currentSlide = 0;
  window.goToBannerSlide = (index) => {
    const slides = document.querySelectorAll(".banner-slide");
    const dots = document.querySelectorAll(".banner-dot");
    if (!slides[currentSlide] || !slides[index]) return;

    slides[currentSlide].classList.remove("active");
    dots[currentSlide].classList.remove("active");
    currentSlide = index;
    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
  };

  if (window.bannerInterval) clearInterval(window.bannerInterval);
  window.bannerInterval = setInterval(() => {
    const slides = document.querySelectorAll(".banner-slide");
    if (slides && slides.length > 0) {
      let next = (currentSlide + 1) % slides.length;
      window.goToBannerSlide(next);
    }
  }, 4000); // 4 seconds for better readability
}

// Start initialization
initBanner();


// Initialize Sidebar Drawer Toggle Logic
const backBtn = document.getElementById('navBackBtn');
if (backBtn) {
  backBtn.onclick = () => {
    playSound('click');
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.classList.toggle('drawer-open');
    }
    backBtn.classList.toggle('drawer-open');
  };
}


// --- IMAGE PICKER LOGIC ---
function initImagePicker() {
  const zone = document.getElementById('adminItemImageZone');
  const fileInput = document.getElementById('adminItemFile');
  const hiddenInput = document.getElementById('adminItemImage');
  const placeholder = document.getElementById('imagePickerPlaceholder');
  const previewArea = document.getElementById('imagePreviewArea');
  const previewImg = document.getElementById('imagePreview');

  if (!zone || !fileInput) return;

  zone.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (re) => {
        const base64 = re.target.result;
        const compressed = await compressImage(base64, 800, 600, 0.75);
        previewImg.src = compressed;
        placeholder.style.display = 'none';
        previewArea.style.display = 'block';
        
        const serverUrl = await uploadImageToServer(compressed);
        hiddenInput.value = serverUrl;
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop
  zone.ondragover = (e) => {
    e.preventDefault();
    zone.style.borderColor = 'var(--accent-gold)';
  };

  zone.ondragleave = () => {
    zone.style.borderColor = '#444';
  };

  zone.ondrop = (e) => {
    e.preventDefault();
    zone.style.borderColor = '#444';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = async (re) => {
        const base64 = re.target.result;
        const compressed = await compressImage(base64, 800, 600, 0.75);
        previewImg.src = compressed;
        placeholder.style.display = 'none';
        previewArea.style.display = 'block';

        const serverUrl = await uploadImageToServer(compressed);
        hiddenInput.value = serverUrl;
      };
      reader.readAsDataURL(file);
    }
  };
}

function updateImagePickerPreview(url) {
  const placeholder = document.getElementById('imagePickerPlaceholder');
  const previewArea = document.getElementById('imagePreviewArea');
  const previewImg = document.getElementById('imagePreview');
  const hiddenInput = document.getElementById('adminItemImage');

  if (url) {
    previewImg.src = url;
    hiddenInput.value = url;
    placeholder.style.display = 'none';
    previewArea.style.display = 'block';
  } else {
    placeholder.style.display = 'flex';
    previewArea.style.display = 'none';
    hiddenInput.value = '';
  }
}

// --- AI AUTOFILL LOGIC ---
const btnAi = document.getElementById('btnAiAutofill');
if (btnAi) {
  btnAi.onclick = async () => {
    const hiddenInput = document.getElementById('adminItemImage');
    const base64Image = hiddenInput.value;
    if (!base64Image) return;

    btnAi.textContent = '✨ Thinking...';
    btnAi.disabled = true;

    try {
      const response = await fetch('/api/autofill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
      });
      
      const data = await response.json();
      if (data && data.title) {
        document.getElementById('adminItemTitle').value = data.title;
        const desc = document.getElementById('adminItemDesc');
        if (desc) desc.value = data.description;
        document.getElementById('adminItemPrice').value = data.price;
        
        // Also try to detect category if possible
        if (data.category) {
          const categoryLower = data.category.toLowerCase();
          document.querySelectorAll('.admin-cat-checkbox').forEach(cb => {
            const val = cb.value.toLowerCase(); // worlds, addons, skins, new, tools
            const valNames = {
              'worlds': 'home',
              'skins': 'feeds',
              'addons': 'updates',
              'new': 'sneakpeak',
              'tools': 'tools'
            };
            const mappedName = valNames[cb.value] || val;
            if (mappedName.includes(categoryLower) || categoryLower.includes(mappedName) || val.includes(categoryLower)) {
              cb.checked = true;
            } else {
              cb.checked = false;
            }
          });
          updateCategoryLabel();
        }
      } else if (data.error) {
        alert("AI Error: " + data.error);
      }
    } catch(err) {
      console.error("AI Autofill Failed", err);
      alert("AI Autofill failed. Ensure you have added your API key to server.js");
    }
    
    btnAi.textContent = '✨ Auto-Fill';
    btnAi.disabled = false;
  };
}

// Show AI button when image is picked
function toggleAiButton() {
  const hiddenInput = document.getElementById('adminItemImage');
  const btnAi = document.getElementById('btnAiAutofill');
  if (btnAi) {
    if (hiddenInput.value && hiddenInput.value.startsWith('data:image')) {
      btnAi.style.display = 'block';
    } else {
      btnAi.style.display = 'none';
    }
  }
}
setInterval(toggleAiButton, 1000);

// --- NEW ADMIN FEATURES: Gallery & Sub Features ---
window.tempGalleryImages = [];
window.tempSubFeatures = [];

const btnAddGallery = document.getElementById('btnAddGallery');
const adminGalleryFile = document.getElementById('adminGalleryFile');
const galleryPreviews = document.getElementById('galleryPreviews');

if (btnAddGallery && adminGalleryFile) {
  btnAddGallery.onclick = () => adminGalleryFile.click();
  adminGalleryFile.onchange = (e) => {
    const files = e.target.files;
    if (!files) return;
    for(let i = 0; i < files.length; i++) {
      const reader = new FileReader();
      reader.onload = async (re) => {
        const compressed = await compressImage(re.target.result, 800, 600, 0.75);
        
        // Display local preview instantly for good UX
        const img = document.createElement('img');
        img.src = compressed;
        img.style.width = '120px';
        img.style.height = '80px';
        img.style.objectFit = 'cover';
        img.style.border = '2px solid #555';
        galleryPreviews.appendChild(img);

        // Upload to server and store url
        const serverUrl = await uploadImageToServer(compressed);
        window.tempGalleryImages.push(serverUrl);
      };
      reader.readAsDataURL(files[i]);
    }
  };
}

const btnAddSubFeature = document.getElementById('btnAddSubFeature');
const subFeaturesContainer = document.getElementById('subFeaturesContainer');

if (btnAddSubFeature && subFeaturesContainer) {
  btnAddSubFeature.onclick = () => {
    const featureId = Date.now(); // Use timestamp for unique refs
    
    const box = document.createElement('div');
    box.className = 'sub-feature-box';
    box.style = 'display:flex; gap:10px; padding:10px; background:#222; border:1px solid #444; margin-bottom: 5px; position:relative;';
    box.innerHTML = `
      <div style="width:80px; height:80px; background:#111; display:flex; align-items:center; justify-content:center; cursor:pointer;" onclick="document.getElementById('subImg_${featureId}').click()" id="subPrev_${featureId}">
        <span style="color:#888; font-size:1.5rem;">+</span>
      </div>
      <input type="file" id="subImg_${featureId}" accept="image/*" style="display:none;" />
      <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
        <textarea placeholder="Feature description..." style="background:#111; color:white; border:1px solid #444; padding:8px; resize:none; flex:1;"></textarea>
        <button class="nav-btn btn-ai-sub" style="padding:2px 8px; font-size:0.7rem; align-self:flex-end; display:none; color:var(--accent-gold); border-color:var(--accent-gold);">✨ AI</button>
      </div>
      <button class="nav-btn" style="position:absolute; top:5px; right:5px; padding:2px 8px; font-size:0.7rem; color:#ff5555; border-color:#ff5555;" onclick="this.parentElement.remove()">X</button>
      <input type="hidden" class="sub-feat-img-data" value="" />
    `;
    subFeaturesContainer.appendChild(box);
    
    const fileInput = box.querySelector(`#subImg_${featureId}`);
    const prev = box.querySelector(`#subPrev_${featureId}`);
    const hiddenImg = box.querySelector('.sub-feat-img-data');
    const btnAi = box.querySelector('.btn-ai-sub');
    const textArea = box.querySelector('textarea');

    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if(file) {
        const reader = new FileReader();
        reader.onload = async (re) => {
          const compressed = await compressImage(re.target.result, 800, 600, 0.75);
          prev.innerHTML = `<img src="${compressed}" style="width:100%; height:100%; object-fit:cover;" />`;
          btnAi.style.display = 'block';

          const serverUrl = await uploadImageToServer(compressed);
          hiddenImg.value = serverUrl;
        };
        reader.readAsDataURL(file);
      }
    };

    btnAi.onclick = async () => {
      const base64 = hiddenImg.value;
      if (!base64) return;
      btnAi.textContent = '✨ Thinking...';
      btnAi.disabled = true;
      const mainTitle = document.getElementById('adminItemTitle') ? document.getElementById('adminItemTitle').value : '';
      const mainDesc = document.getElementById('adminItemDesc') ? document.getElementById('adminItemDesc').value : '';
      try {
        const response = await fetch('/api/autofill', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, type: 'subfeature', itemTitle: mainTitle, itemDescription: mainDesc })
        });
        const data = await response.json();
        if (data.description) textArea.value = data.description;
      } catch (e) {
        console.error(e);
      }
      btnAi.textContent = '✨ AI';
      btnAi.disabled = false;
    };
  };
}

// ============================================
// LIGHTBOX
// ============================================

function openLightbox(imgSrc) {
  const modal = $('#lightboxModal');
  const img = $('#lightboxImage');
  if (modal && img) {
    img.src = imgSrc;
    modal.style.display = 'flex';
  }
}

function closeLightbox() {
  const modal = $('#lightboxModal');
  if (modal) modal.style.display = 'none';
}

if ($('#closeLightboxBtn')) {
  $('#closeLightboxBtn').onclick = closeLightbox;
}

if ($('#lightboxModal')) {
  $('#lightboxModal').onclick = (e) => {
    if (e.target.id === 'lightboxModal') closeLightbox();
  };
}

// ============================================
// LIBRARY SYSTEM
// ============================================
function renderLibrary() {
  const ownedContainer = $('#libraryOwnedContainer');
  const wishlistContainer = $('#libraryWishlistContainer');
  if (!ownedContainer || !wishlistContainer) return;
  
  ownedContainer.innerHTML = '';
  wishlistContainer.innerHTML = '';
  
  // 1. Render Owned Content
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem('mcshop_history')) || [];
  } catch(e) {}
  
  if (history.length === 0) {
    ownedContainer.innerHTML = '<p style="color: #888; font-style: italic; padding: 12px; grid-column: 1/-1;">You do not own any templates yet.</p>';
  } else {
    history.forEach(item => {
      ownedContainer.appendChild(createLibraryCard(item));
    });
  }
  
  // 2. Render Wishlisted Content
  const wishlistIds = getWishlist();
  const wishlistedItems = [];
  
  wishlistIds.forEach(id => {
    for (const cat in ITEMS) {
      const found = ITEMS[cat].find(i => i.id === id);
      if (found) {
        wishlistedItems.push(found);
        break;
      }
    }
  });
  
  if (wishlistedItems.length === 0) {
    wishlistContainer.innerHTML = '<p style="color: #888; font-style: italic; padding: 12px; grid-column: 1/-1;">No favorites added yet.</p>';
  } else {
    wishlistedItems.forEach(item => {
      wishlistContainer.appendChild(createLibraryCard(item, true));
    });
  }
}

function createLibraryCard(item, showHeart = false) {
  const badge = BADGE_MAP[item.badge] || BADGE_MAP.addon;
  const card = document.createElement('div');
  card.className = 'small-card animate-in';
  card.dataset.itemId = item.id;
  card.style.position = 'relative';
  
  let heartHTML = '';
  if (showHeart) {
    heartHTML = `<span style="color: var(--accent-red); font-size: 1.2rem; cursor: pointer; position: absolute; top: 6px; right: 6px; text-shadow: 1px 1px 0 #000; z-index: 5;" class="lib-heart-icon" data-id="${item.id}">♥</span>`;
  }
  
  card.innerHTML = `
    <div class="card-image-wrap" style="position: relative;">
      <img src="${item.image}" alt="${item.title}" class="card-image" loading="lazy" style="height: 100px; width: 100%; object-fit: cover;" />
      ${heartHTML}
    </div>
    <div class="card-content" style="padding: 10px;">
      <h3 class="card-title" style="font-size: 0.85rem; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${item.title}">${item.title}</h3>
      <div style="font-size: 0.75rem; color: #888;">By ${getCreatorDisplay(item.creator)}</div>
    </div>
  `;
  
  const heart = card.querySelector('.lib-heart-icon');
  if (heart) {
    heart.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWishlist(item.id);
      renderLibrary();
    });
  }
  
  card.addEventListener('click', () => {
    openItemDrawer(item.id);
  });
  
  return card;
}

// ============================================
// SETTINGS SYSTEM
// ============================================
function initSettingsDashboard() {
  const btnToggleSound = $('#btnToggleSound');
  const btnToggleTexture = $('#btnToggleTexture');
  const btnResetCache = $('#btnResetCache');
  
  if (btnToggleSound) {
    const isSoundEnabled = localStorage.getItem('mcshop_sound_enabled') !== 'false';
    btnToggleSound.textContent = isSoundEnabled ? 'ON' : 'OFF';
    btnToggleSound.style.color = isSoundEnabled ? 'var(--accent-green)' : 'var(--accent-red)';
    
    btnToggleSound.onclick = () => {
      const currentlyEnabled = localStorage.getItem('mcshop_sound_enabled') !== 'false';
      const nextState = !currentlyEnabled;
      localStorage.setItem('mcshop_sound_enabled', nextState ? 'true' : 'false');
      btnToggleSound.textContent = nextState ? 'ON' : 'OFF';
      btnToggleSound.style.color = nextState ? 'var(--accent-green)' : 'var(--accent-red)';
      if (nextState) playSound('click');
    };
  }

  if (btnToggleTexture) {
    const isTextureEnabled = localStorage.getItem('mcshop_texture_enabled') !== 'false';
    btnToggleTexture.textContent = isTextureEnabled ? 'ON' : 'OFF';
    btnToggleTexture.style.color = isTextureEnabled ? 'var(--accent-green)' : 'var(--accent-red)';
    
    const updateOverlay = () => {
      const show = localStorage.getItem('mcshop_texture_enabled') !== 'false';
      document.body.classList.toggle('no-texture', !show);
    };
    updateOverlay();

    btnToggleTexture.onclick = () => {
      const currentlyEnabled = localStorage.getItem('mcshop_texture_enabled') !== 'false';
      const nextState = !currentlyEnabled;
      localStorage.setItem('mcshop_texture_enabled', nextState ? 'true' : 'false');
      btnToggleTexture.textContent = nextState ? 'ON' : 'OFF';
      btnToggleTexture.style.color = nextState ? 'var(--accent-green)' : 'var(--accent-red)';
      updateOverlay();
    };
  }
  
  if (btnResetCache) {
    btnResetCache.onclick = () => {
      playSound('error');
      if (confirm("WARNING: This will clear your purchase history, coin balance, and local accounts. Wipe cache data?")) {
        localStorage.clear();
        alert("Cache wiped! Reloading page...");
        window.location.reload();
      }
    };
  }
}

// ============================================
// PRE-ORDER & RECEIPT HELPER FUNCTIONS
// ============================================

async function submitPreOrder(newOrder) {
  try {
    const currentOrders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');
    currentOrders.push(newOrder);
    localStorage.setItem('mcshop_pre_orders', JSON.stringify(currentOrders));
    
    // Explicit sync update to server
    const response = await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: JSON.parse(localStorage.getItem('mcshop_items') || 'null'),
        comments: JSON.parse(localStorage.getItem('mcshop_comments') || '{}'),
        pre_orders: currentOrders
      })
    });
    if (response.ok) {
      updateAdminOrderCount();
      return true;
    }
    return false;
  } catch (err) {
    console.error("Error submitting pre-order:", err);
    return false;
  }
}

function generateHTMLBarcode(orderId, container) {
  if (!container) return;
  container.innerHTML = '';
  const codeString = "MC_SHOP_" + orderId;
  for (let i = 0; i < codeString.length; i++) {
    const charCode = codeString.charCodeAt(i);
    const barWidth = ((charCode % 3) + 1) * 2;
    const gapWidth = (((charCode >> 1) % 3) + 1) * 2;
    
    const bar = document.createElement('span');
    bar.className = 'bar';
    bar.style.width = `${barWidth}px`;
    container.appendChild(bar);
    
    const gap = document.createElement('span');
    gap.className = 'space';
    gap.style.width = `${gapWidth}px`;
    container.appendChild(gap);
  }
}

function downloadReceiptImage(order) {
  const img = new Image();
  img.src = 'assets/images/pack_icon.png';
  
  const startRender = (iconImage) => {
    const itemHeight = 25;
    const iconSize = 80;
    const paddingHeight = 470; // Extra height for the logo icon and extra fields!
    const width = 420;
    const height = paddingHeight + order.items.length * itemHeight;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Fill Background - Premium Minecraft Dark Grey
    ctx.fillStyle = '#2c2c2c';
    ctx.fillRect(0, 0, width, height);

    // Draw Outer Black Border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, width - 4, height - 4);

    // Draw Inner Highlight (light gray)
    ctx.fillStyle = '#555555';
    ctx.fillRect(4, 4, width - 8, 4); // Top highlight
    ctx.fillRect(4, 4, 4, height - 8); // Left highlight

    // Draw Inner Shadow (dark gray)
    ctx.fillStyle = '#111111';
    ctx.fillRect(4, height - 8, width - 8, 4); // Bottom shadow
    ctx.fillRect(width - 8, 4, 4, height - 8); // Right shadow

    // Helper to draw text with Minecraft-style sharp drop shadow
    const drawText = (text, x, y, font, color, align = 'left') => {
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      
      // Draw shadow first (2px offset)
      ctx.fillStyle = '#000000';
      ctx.fillText(text, x + 2, y + 2);
      
      // Draw main text
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    };

    // Helper to draw a pixelated separator line
    const drawDivider = (yPos) => {
      ctx.fillStyle = '#555555';
      ctx.fillRect(30, yPos, width - 60, 2);
      ctx.fillStyle = '#111111';
      ctx.fillRect(30, yPos + 2, width - 60, 2);
    };

    let y = 35;
    // Draw the centered pixel logo image if loaded
    if (iconImage) {
      try {
        const iconX = (width - iconSize) / 2;
        ctx.drawImage(iconImage, iconX, y, iconSize, iconSize);
        // border for image
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(iconX, y, iconSize, iconSize);

        // draw image bevel highlight/shadow
        ctx.fillStyle = '#555555';
        ctx.fillRect(iconX + 2, y + 2, iconSize - 4, 2); // top
        ctx.fillRect(iconX + 2, y + 2, 2, iconSize - 4); // left
        ctx.fillStyle = '#111111';
        ctx.fillRect(iconX + 2, y + iconSize - 4, iconSize - 4, 2); // bottom
        ctx.fillRect(iconX + iconSize - 4, y + 2, 2, iconSize - 4); // right
      } catch(e) {
        console.error("Could not draw icon on canvas", e);
      }
      y += iconSize + 20;
    } else {
      y += 10;
    }

    // Top Title
    drawText('🏪 MC SHOP', width / 2, y, 'bold 20px monospace', '#ffb81c', 'center');

    y += 20;
    drawText('PRE-ORDER RECEIPT', width / 2, y, '11px monospace', '#888888', 'center');
    
    // Separation line
    y += 15;
    drawDivider(y);

    // Order Info
    y += 20;
    drawText('Order ID:', 30, y, 'bold 12px monospace', '#cccccc');
    drawText(order.id, 130, y, '12px monospace', '#ffffff');
    
    y += 18;
    drawText('Date:', 30, y, 'bold 12px monospace', '#cccccc');
    drawText(order.date, 130, y, '12px monospace', '#ffffff');

    y += 18;
    drawText('IGN / Name:', 30, y, 'bold 12px monospace', '#cccccc');
    drawText(order.ign || 'N/A', 130, y, '12px monospace', '#ffffff');
    
    y += 18;
    drawText('Contact:', 30, y, 'bold 12px monospace', '#cccccc');
    drawText(order.contact, 130, y, '12px monospace', '#ffffff');

    y += 18;
    drawText('Admin:', 30, y, 'bold 12px monospace', '#cccccc');
    drawText('jm_afk (Discord)', 130, y, '12px monospace', '#ffffff');

    // Separation line
    y += 15;
    drawDivider(y);

    // Items Title
    y += 20;
    drawText('ITEMS PRE-ORDERED:', 30, y, 'bold 12px monospace', '#ffb81c');

    // Items list
    order.items.forEach(item => {
      y += itemHeight;
      const maxLen = 24;
      let title = item.title;
      if (title.length > maxLen) title = title.substring(0, maxLen - 3) + '...';
      drawText(`- ${title}`, 30, y, '12px monospace', '#dddddd');
      
      const priceStr = `$${((item.price || 0) / 100).toFixed(2)}`;
      drawText(priceStr, width - 30, y, '12px monospace', '#54b948', 'right');
    });

    // Separation line
    y += 20;
    drawDivider(y);

    // Total
    y += 22;
    drawText('TOTAL PRICE:', 30, y, 'bold 14px monospace', '#ffffff');
    drawText(`$${order.totalUSD}`, width - 30, y, 'bold 14px monospace', '#54b948', 'right');

    // Separation line
    y += 18;
    drawDivider(y);

    // Barcode / Footer
    y += 22;
    drawText('Send a screenshot of this receipt', width / 2, y, 'italic 10px monospace', '#888888', 'center');
    y += 14;
    drawText('on Discord/Email to verify payment!', width / 2, y, 'italic 10px monospace', '#888888', 'center');

    // Barcode lines (white barcode for dark mode contrast, centered and thicker)
    y += 18;
    ctx.fillStyle = '#ffffff';
    const codeString = "MC_SHOP_" + order.id;
    
    // Calculate total width first to center
    let barcodeWidth = 0;
    for (let i = 0; i < codeString.length; i++) {
      const charCode = codeString.charCodeAt(i);
      const barWidth = ((charCode % 3) + 1) * 2;
      const gapWidth = (((charCode >> 1) % 3) + 1) * 2;
      barcodeWidth += barWidth + gapWidth;
    }
    
    // Draw centered barcode
    let currentX = (width - barcodeWidth) / 2;
    for (let i = 0; i < codeString.length; i++) {
      const charCode = codeString.charCodeAt(i);
      const barWidth = ((charCode % 3) + 1) * 2;
      const gapWidth = (((charCode >> 1) % 3) + 1) * 2;
      ctx.fillRect(currentX, y, barWidth, 35);
      currentX += barWidth + gapWidth;
    }

    const dataURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `receipt_${order.id}.png`;
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  img.onload = () => {
    startRender(img);
  };
  img.onerror = () => {
    startRender(null);
  };
}

function initAdminOrders() {
  const tabContent = $('#btnAdminTabContent');
  const tabOrders = $('#btnAdminTabOrders');
  const tabScanner = $('#btnAdminTabScanner');
  const tabDiscord = $('#btnAdminTabDiscord');
  const contentArea = $('#adminContentTab');
  const ordersArea = $('#adminOrdersTab');
  const scannerArea = $('#adminScannerTab');
  const discordArea = $('#adminDiscordTab');
  const clearBtn = $('#btnClearOrders');

  const hideAllTabs = () => {
    [tabContent, tabOrders, tabScanner, tabDiscord].forEach(tab => tab && tab.classList.remove('active'));
    [contentArea, ordersArea, scannerArea, discordArea].forEach(area => area && (area.style.display = 'none'));
  };

  if (tabContent && tabOrders && tabScanner && tabDiscord && contentArea && ordersArea && scannerArea && discordArea) {
    tabContent.onclick = (e) => {
      e.preventDefault();
      hideAllTabs();
      tabContent.classList.add('active');
      contentArea.style.display = 'flex';
    };

    tabOrders.onclick = (e) => {
      e.preventDefault();
      hideAllTabs();
      tabOrders.classList.add('active');
      ordersArea.style.display = 'flex';
      renderAdminOrders();
    };

    tabScanner.onclick = (e) => {
      e.preventDefault();
      hideAllTabs();
      tabScanner.classList.add('active');
      scannerArea.style.display = 'flex';
      resetScanner();
    };

    tabDiscord.onclick = (e) => {
      e.preventDefault();
      hideAllTabs();
      tabDiscord.classList.add('active');
      discordArea.style.display = 'flex';
      initDiscordTabSettings();
    };
  }

  // Discord Tab Initializer
  function initDiscordTabSettings() {
    let config = { webhook_url: "", enabled: false };
    try {
      config = JSON.parse(localStorage.getItem('mcshop_discord')) || { webhook_url: "", enabled: false };
    } catch(e) {}

    const urlInput = $('#discordWebhookUrl');
    const toggleBtn = $('#btnToggleWebhook');
    const statusDiv = $('#webhookTestStatus');

    if (urlInput) urlInput.value = config.webhook_url || "";
    if (toggleBtn) {
      toggleBtn.textContent = config.enabled ? 'ON' : 'OFF';
      toggleBtn.style.color = config.enabled ? 'var(--accent-green)' : 'var(--accent-red)';
    }
    if (statusDiv) statusDiv.style.display = 'none';
  }

  // Bind Webhook Toggle
  const toggleWebhookBtn = $('#btnToggleWebhook');
  if (toggleWebhookBtn) {
    toggleWebhookBtn.onclick = () => {
      let config = { webhook_url: "", enabled: false };
      try {
        config = JSON.parse(localStorage.getItem('mcshop_discord')) || { webhook_url: "", enabled: false };
      } catch(e) {}

      config.enabled = !config.enabled;
      toggleWebhookBtn.textContent = config.enabled ? 'ON' : 'OFF';
      toggleWebhookBtn.style.color = config.enabled ? 'var(--accent-green)' : 'var(--accent-red)';
      playSound('click');

      localStorage.setItem('mcshop_discord', JSON.stringify(config));
    };
  }

  // Bind Webhook URL Change
  const webhookUrlInput = $('#discordWebhookUrl');
  if (webhookUrlInput) {
    webhookUrlInput.oninput = () => {
      let config = { webhook_url: "", enabled: false };
      try {
        config = JSON.parse(localStorage.getItem('mcshop_discord')) || { webhook_url: "", enabled: false };
      } catch(e) {}

      config.webhook_url = webhookUrlInput.value.trim();
      localStorage.setItem('mcshop_discord', JSON.stringify(config));
    };
  }

  // Bind Webhook Visibility Toggle
  const toggleWebhookVisibilityBtn = $('#btnToggleWebhookVisibility');
  if (toggleWebhookVisibilityBtn && webhookUrlInput) {
    toggleWebhookVisibilityBtn.onclick = (e) => {
      e.preventDefault();
      if (webhookUrlInput.type === 'password') {
        webhookUrlInput.type = 'text';
        toggleWebhookVisibilityBtn.textContent = '👁️‍🗨️';
      } else {
        webhookUrlInput.type = 'password';
        toggleWebhookVisibilityBtn.textContent = '👁️';
      }
      playSound('click');
    };
  }

  // Bind Webhook Test Trigger
  const testWebhookBtn = $('#btnTestWebhook');
  const testStatusDiv = $('#webhookTestStatus');
  if (testWebhookBtn && webhookUrlInput && testStatusDiv) {
    testWebhookBtn.onclick = async (e) => {
      e.preventDefault();
      const url = webhookUrlInput.value.trim();
      if (!url) {
        playSound('error');
        alert("Please enter a Discord Webhook URL first.");
        return;
      }

      testWebhookBtn.disabled = true;
      testWebhookBtn.textContent = 'Sending...';
      testStatusDiv.style.display = 'block';
      testStatusDiv.style.border = '2px solid #555';
      testStatusDiv.style.color = '#aaa';
      testStatusDiv.textContent = 'Sending test notification payload to Discord...';
      playSound('click');

      try {
        const response = await fetch('/api/discord/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ webhookUrl: url })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          playSound('purchase');
          testStatusDiv.style.border = '2px solid var(--accent-green)';
          testStatusDiv.style.color = 'var(--accent-green)';
          testStatusDiv.textContent = 'Success! A test message has been posted to your Discord channel. Go check it!';
        } else {
          playSound('error');
          testStatusDiv.style.border = '2px solid var(--accent-red)';
          testStatusDiv.style.color = 'var(--accent-red)';
          testStatusDiv.textContent = `Error: ${data.error || 'Failed to dispatch webhook. Check your URL.'}`;
        }
      } catch (err) {
        playSound('error');
        testStatusDiv.style.border = '2px solid var(--accent-red)';
        testStatusDiv.style.color = 'var(--accent-red)';
        testStatusDiv.textContent = `Network Error: ${err.message || 'Could not connect to backend server.'}`;
      }
      testWebhookBtn.disabled = false;
      testWebhookBtn.textContent = '👾 Send Test Notification';
    };
  }

  // Scanner UI Event Handlers
  const dropZone = $('#receiptDropZone');
  const fileInput = $('#receiptScannerFile');
  
  if (dropZone && fileInput) {
    dropZone.onclick = () => fileInput.click();
    
    dropZone.ondragover = (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--accent-green)';
    };
    
    dropZone.ondragleave = () => {
      dropZone.style.borderColor = 'var(--accent-blue)';
    };
    
    dropZone.ondrop = (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--accent-blue)';
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleReceiptScan(file);
      }
    };
    
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        handleReceiptScan(file);
      }
    };
  }

  const previewAreaOverlay = $('#scannerPreviewArea .change-image-overlay');
  if (previewAreaOverlay) {
    previewAreaOverlay.onclick = (e) => {
      e.stopPropagation(); // prevent file input click
      resetScanner();
    };
  }

  if (clearBtn) {
    clearBtn.onclick = async () => {
      playSound('error');
      if (confirm("Are you sure you want to permanently clear ALL pre-orders? This cannot be undone.")) {
        localStorage.setItem('mcshop_pre_orders', '[]');
        
        const success = await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: JSON.parse(localStorage.getItem('mcshop_items') || 'null'),
            comments: JSON.parse(localStorage.getItem('mcshop_comments') || '{}'),
            pre_orders: []
          })
        }).then(r => r.ok).catch(() => false);
        
        if (success) {
          updateAdminOrderCount();
          renderAdminOrders();
          alert("All orders wiped successfully!");
        } else {
          alert("Failed to wipe orders on server.");
        }
      }
    };
  }

  const btnSyncCF = $('#btnSyncCurseForge');
  if (btnSyncCF) {
    btnSyncCF.onclick = async () => {
      const apiKey = $('#cfApiKey').value.trim();
      const searchFilter = $('#cfSearchFilter').value.trim();
      const statusDiv = $('#cfSyncStatus');

      if (!apiKey || !searchFilter) {
        playSound('error');
        alert("Please enter both the API Key and Search Filter/Author name.");
        return;
      }

      btnSyncCF.disabled = true;
      btnSyncCF.textContent = 'Syncing...';
      statusDiv.style.display = 'block';
      statusDiv.style.color = '#888';
      statusDiv.textContent = 'Contacting CurseForge APIs...';
      playSound('click');

      try {
        const response = await fetch('/api/curseforge/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, searchFilter })
        });

        const data = await response.json();
        btnSyncCF.disabled = false;
        btnSyncCF.textContent = '🔄 Sync Now';

        if (response.ok && data.success) {
          const suffix = data.isFallback ? " (Note: Using JMAFK portfolio fallback due to API Key status)" : "";
          if (data.count > 0) {
            playSound('purchase');
            statusDiv.style.color = 'var(--accent-green)';
            statusDiv.textContent = `Success! Synchronized ${data.count} new items (out of ${data.totalFound} found).${suffix}`;
            
            // Update items locally and refresh grid
            localStorage.setItem('mcshop_items', JSON.stringify(data.items));
            Object.assign(ITEMS, data.items);
            renderAdminGrid(); // Refresh admin content grid
            
            // Refresh home scroll rows in the background if admin panel is open, otherwise click tab
            const adminDashboard = $('#adminDashboard');
            const isAdminVisible = adminDashboard && adminDashboard.style.display === 'flex';
            const activeTab = document.querySelector('.category-tab.active');
            if (activeTab) {
              if (isAdminVisible) {
                const category = activeTab.dataset.category;
                if (category === 'worlds') {
                  populateScrollRow('scrollPopular', ITEMS.worlds);
                  populateScrollRow('scrollAddons', [...ITEMS.worlds].reverse());
                } else if (category === 'addons') {
                  populateScrollRow('scrollPopular', ITEMS.addons);
                  populateScrollRow('scrollAddons', [...ITEMS.addons].sort(() => 0.5 - Math.random()));
                } else if (category === 'skins') {
                  populateScrollRow('scrollPopular', ITEMS.skins || []);
                  populateScrollRow('scrollAddons', [...(ITEMS.skins || [])].reverse());
                } else if (category === 'new') {
                  populateScrollRow('scrollPopular', ITEMS.new || []);
                  populateScrollRow('scrollAddons', [...(ITEMS.new || [])].reverse());
                }
              } else {
                activeTab.click();
              }
            }

            alert(`Sync complete! Added ${data.count} new items.${data.isFallback ? '\n\nNote: Fallback data was used because your CurseForge API Key is currently inactive/unapproved.' : ''}`);
          } else {
            playSound('click');
            statusDiv.style.color = 'var(--accent-gold)';
            statusDiv.textContent = `Sync completed: Found ${data.totalFound} items, but they already exist in database (0 added).${suffix}`;
          }
        } else {
          playSound('error');
          statusDiv.style.color = 'var(--accent-red)';
          statusDiv.textContent = `Sync Failed: ${data.error || 'Unknown error'}`;
        }
      } catch (err) {
        btnSyncCF.disabled = false;
        btnSyncCF.textContent = '🔄 Sync Now';
        playSound('error');
        statusDiv.style.color = 'var(--accent-red)';
        statusDiv.textContent = 'Connection Error: Failed to contact sync backend server.';
      }
    };
  }
  const btnWipe = $('#btnWipeItems');
  if (btnWipe) {
    btnWipe.onclick = () => {
      playSound('error');
      if (confirm("Are you sure you want to delete ALL items in the store database? This will clear Home, Feeds, Updates, SneakPeak, and Tools content. This cannot be undone.")) {
        ITEMS.worlds = [];
        ITEMS.addons = [];
        ITEMS.addons_updates = [];
        ITEMS.skins = [];
        ITEMS.new = [];
        ITEMS.tools = [];
        saveItems();
        renderAdminGrid();
        
        // Refresh home scroll rows
        populateScrollRow('scrollPopular', ITEMS.worlds);
        populateScrollRow('scrollAddons', ITEMS.addons);
        
        // Clear status text
        const statusDiv = $('#cfSyncStatus');
        if (statusDiv) statusDiv.style.display = 'none';
        
        alert("All items wiped successfully! Ready for a fresh sync.");
      }
    };
  }

  updateAdminOrderCount();
}

const resetScanner = () => {
  const fileInput = $('#receiptScannerFile');
  if (fileInput) fileInput.value = '';
  $('#scannerPreviewArea').style.display = 'none';
  $('#scannerPlaceholder').style.display = 'flex';
  $('#scannerResultPanel').style.display = 'none';
  $('#scannerLaser').style.display = 'none';
};

async function handleReceiptScan(file) {
  const reader = new FileReader();
  reader.onload = async (event) => {
    const base64Data = event.target.result;
    
    // Show preview and start scanning laser
    $('#scannerPreview').src = base64Data;
    $('#scannerPreviewArea').style.display = 'block';
    $('#scannerPlaceholder').style.display = 'none';
    $('#scannerLaser').style.display = 'block';
    
    const resultPanel = $('#scannerResultPanel');
    resultPanel.style.display = 'none';
    
    playSound('click');
    
    try {
      const response = await fetch('/api/verify-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Data })
      });
      
      const data = await response.json();
      
      // Stop scanning animation
      $('#scannerLaser').style.display = 'none';
      
      if (data && data.orderId) {
        showScanResult(data.orderId);
      } else {
        playSound('error');
        resultPanel.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; border-bottom: 1px solid #333; padding-bottom: 8px;">
            <span style="font-size: 1.2rem;">❌</span>
            <div>
              <div style="color: var(--accent-red); font-weight: bold;">Verification Failed</div>
              <div style="font-size: 0.75rem; color: #888;">Order ID not recognized</div>
            </div>
          </div>
          <div style="font-size: 0.8rem; color: #aaa; text-shadow: 1px 1px 0 #000;">Could not read a valid Order ID (ORD_XXXXXX) from the uploaded image. Please ensure the receipt screenshot is clean and readable.</div>
        `;
        resultPanel.style.display = 'flex';
      }
    } catch (err) {
      $('#scannerLaser').style.display = 'none';
      playSound('error');
      resultPanel.innerHTML = `
        <div style="color: var(--accent-red); font-weight: bold; margin-bottom: 4px;">❌ Scan Error</div>
        <div style="font-size: 0.8rem; color: #aaa; text-shadow: 1px 1px 0 #000;">Failed to communicate with receipt verification backend.</div>
      `;
      resultPanel.style.display = 'flex';
    }
  };
  reader.readAsDataURL(file);
}

function showScanResult(orderId) {
  const orders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');
  const order = orders.find(o => o.id === orderId);
  const resultPanel = $('#scannerResultPanel');
  
  if (order) {
    playSound('purchase');
    const itemsHtml = order.items.map(item => `
      <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:#ccc; margin-top:2px;">
        <span>- ${item.title}</span>
        <span>$${((item.price || 0)/100).toFixed(2)}</span>
      </div>
    `).join('');
    
    resultPanel.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; border-bottom: 1px solid #333; padding-bottom: 8px;">
        <span style="font-size: 1.2rem;">✅</span>
        <div>
          <div style="color: var(--accent-green); font-weight: bold;">Verified Order Found!</div>
          <div style="font-size: 0.75rem; color: #888;">Order matches server database logs</div>
        </div>
      </div>
      
      <div style="font-size: 0.82rem; display: flex; flex-direction: column; gap: 4px; text-shadow: 1px 1px 0 #000;">
        <div><span style="color:#888;">Order ID:</span> <strong style="color: var(--accent-gold);">${order.id}</strong></div>
        <div><span style="color:#888;">Date:</span> <span style="color:#fff;">${order.date}</span></div>
        <div><span style="color:#888;">IGN / Name:</span> <strong style="color:#fff;">${order.ign || 'N/A'}</strong></div>
        <div><span style="color:#888;">Contact Info:</span> <strong style="color:#fff; font-family: monospace;">${order.contact}</strong></div>
        <div><span style="color:#888;">Status:</span> <span class="badge" style="background: ${order.status === 'Complete' ? 'var(--accent-green)' : 'var(--accent-gold)'}; color: #000; font-size: 0.65rem; font-weight: bold; padding: 1px 4px; display: inline-block; vertical-align: middle; margin-left: 4px;">${order.status}</span></div>
      </div>
      
      <div style="background: #1a1a1a; padding: 8px; border: 1px solid #333; margin-top: 6px; text-shadow: 1px 1px 0 #000;">
        <div style="font-size: 0.78rem; color: #888; font-weight: bold; border-bottom: 1px solid #222; padding-bottom: 4px; margin-bottom: 4px;">Items Pre-ordered:</div>
        ${itemsHtml}
        <div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:bold; color:#fff; border-top: 1px solid #222; margin-top: 6px; padding-top: 4px;">
          <span>Total:</span>
          <span style="color: var(--accent-green);">$${order.totalUSD}</span>
        </div>
      </div>
      
      <div style="display: flex; gap: 8px; margin-top: 10px;">
        <button class="nav-btn btn-scan-complete" style="font-size: 0.75rem; padding: 6px 12px; flex: 1; justify-content: center; height: auto; color: ${order.status === 'Pending' ? 'var(--accent-green)' : 'var(--accent-gold)'}; border-color: ${order.status === 'Pending' ? 'var(--accent-green)' : 'var(--accent-gold)'};">
          ${order.status === 'Pending' ? '✔️ Complete Order' : '⏳ Mark Pending'}
        </button>
      </div>
    `;
    
    // Bind mark status button inside result panel
    resultPanel.querySelector('.btn-scan-complete').onclick = async (e) => {
      const orderIdx = orders.findIndex(o => o.id === orderId);
      if (orderIdx !== -1) {
        orders[orderIdx].status = orders[orderIdx].status === 'Pending' ? 'Complete' : 'Pending';
        localStorage.setItem('mcshop_pre_orders', JSON.stringify(orders));
        
        // Push update to server
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: JSON.parse(localStorage.getItem('mcshop_items') || 'null'),
            comments: JSON.parse(localStorage.getItem('mcshop_comments') || '{}'),
            pre_orders: orders
          })
        });
        
        playSound('click');
        updateAdminOrderCount();
        renderAdminOrders();
        showScanResult(orderId); // refresh results display
      }
    };
  } else {
    playSound('error');
    resultPanel.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; border-bottom: 1px solid #333; padding-bottom: 8px;">
        <span style="font-size: 1.2rem;">⚠️</span>
        <div>
          <div style="color: var(--accent-red); font-weight: bold;">Order ID Not Logged</div>
          <div style="font-size: 0.75rem; color: #888;">ID: ${orderId}</div>
        </div>
      </div>
      <div style="font-size: 0.8rem; color: #aaa; text-shadow: 1px 1px 0 #000;">This Order ID was successfully scanned from the receipt, but it is **not listed** in the server's pre-orders database. It may have been deleted or modified.</div>
    `;
  }
  resultPanel.style.display = 'flex';
}

function updateAdminOrderCount() {
  const countSpan = $('#adminOrderCount');
  if (countSpan) {
    const currentOrders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');
    const pendingCount = currentOrders.filter(o => o.status === 'Pending').length;
    countSpan.textContent = pendingCount;
  }
}

function renderAdminOrders() {
  const listContainer = $('#adminOrdersList');
  if (!listContainer) return;

  listContainer.innerHTML = '';
  const currentOrders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');

  if (currentOrders.length === 0) {
    listContainer.innerHTML = '<p style="color: #666; font-style: italic; padding: 20px; text-align: center;">No orders in log.</p>';
    return;
  }

  // Render newest first
  [...currentOrders].reverse().forEach(order => {
    const card = document.createElement('div');
    card.className = `admin-order-card ${order.status.toLowerCase()}`;
    
    const itemsHtml = order.items.map(item => `
      <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:#ccc;">
        <span>- ${item.title}</span>
        <span>$${((item.price || 0)/100).toFixed(2)}</span>
      </div>
    `).join('');

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
        <div>
          <strong style="color: var(--accent-gold); font-size: 0.95rem;">${order.id}</strong>
          <span style="color: #666; font-size: 0.75rem; margin-left: 8px;">${order.date}</span>
        </div>
        <span class="badge" style="background: ${order.status === 'Complete' ? 'var(--accent-green)' : 'var(--accent-gold)'}; color: #000; font-size: 0.7rem; font-weight: bold; padding: 2px 6px;">
          ${order.status}
        </span>
      </div>
      
      <div style="font-size: 0.85rem; margin-bottom: 4px;">
        <span style="color: #aaa;">IGN / Name:</span> <strong style="color: #fff;">${order.ign || 'N/A'}</strong>
      </div>
      
      <div style="font-size: 0.85rem; margin-bottom: 10px;">
        <span style="color: #aaa;">Contact Info:</span> <strong style="color: #fff; font-family: monospace;">${order.contact}</strong>
      </div>
      
      <div style="border-top: 1px solid #2a2a2a; border-bottom: 1px solid #2a2a2a; padding: 8px 0; margin-bottom: 10px;">
        <div style="font-size: 0.78rem; color: #888; font-weight: bold; margin-bottom: 6px;">Items:</div>
        ${itemsHtml}
      </div>
      
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span style="font-size: 0.85rem; color: #aaa;">Total Cost:</span>
        <strong style="color: var(--accent-green); font-size: 1rem;">$${order.totalUSD}</strong>
      </div>
      
      <div style="display: flex; gap: 8px;">
        <button class="nav-btn btn-toggle-status" style="font-size: 0.75rem; padding: 6px 12px; flex: 1; justify-content: center; height: auto;">
          ${order.status === 'Pending' ? '✔️ Mark Complete' : '⏳ Mark Pending'}
        </button>
        <button class="nav-btn btn-copy-contact" style="font-size: 0.75rem; padding: 6px 12px; height: auto; color: var(--accent-gold); border-color: var(--accent-gold);">
          📋 Copy Info
        </button>
        <button class="nav-btn btn-delete-order" style="font-size: 0.75rem; padding: 6px 12px; height: auto; color: var(--accent-red); border-color: var(--accent-red);">
          🗑️ Del
        </button>
      </div>
    `;

    // Bind Toggle Status
    card.querySelector('.btn-toggle-status').onclick = async () => {
      const orders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');
      const idx = orders.findIndex(o => o.id === order.id);
      if (idx !== -1) {
        orders[idx].status = orders[idx].status === 'Pending' ? 'Complete' : 'Pending';
        localStorage.setItem('mcshop_pre_orders', JSON.stringify(orders));
        
        // Push update to server
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: JSON.parse(localStorage.getItem('mcshop_items') || 'null'),
            comments: JSON.parse(localStorage.getItem('mcshop_comments') || '{}'),
            pre_orders: orders
          })
        });

        updateAdminOrderCount();
        renderAdminOrders();
        playSound('click');
      }
    };

    // Bind Copy Contact
    card.querySelector('.btn-copy-contact').onclick = (e) => {
      navigator.clipboard.writeText(order.contact).then(() => {
        const btn = e.target.closest('.btn-copy-contact');
        const oldText = btn.textContent;
        btn.textContent = '📋 Copied!';
        playSound('purchase');
        setTimeout(() => {
          btn.textContent = oldText;
        }, 1200);
      });
    };

    // Bind Delete Order
    card.querySelector('.btn-delete-order').onclick = async () => {
      playSound('error');
      if (confirm(`Delete pre-order ${order.id}?`)) {
        const orders = JSON.parse(localStorage.getItem('mcshop_pre_orders') || '[]');
        const updated = orders.filter(o => o.id !== order.id);
        localStorage.setItem('mcshop_pre_orders', JSON.stringify(updated));
        
        // Push update to server
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: JSON.parse(localStorage.getItem('mcshop_items') || 'null'),
            comments: JSON.parse(localStorage.getItem('mcshop_comments') || '{}'),
            pre_orders: updated
          })
        });

        updateAdminOrderCount();
        renderAdminOrders();
      }
    };

    listContainer.appendChild(card);
  });
}

function initDetailsScrollButtons() {
  const container = document.getElementById('detailsScrollButtons');
  const upBtn = document.getElementById('detailsScrollUpBtn');
  const downBtn = document.getElementById('detailsScrollDownBtn');
  const contentArea = document.getElementById('contentArea');
  const detailsPage = document.getElementById('detailsPage');
  
  if (!container || !contentArea || !detailsPage) return;
  
  let scrollTimeout = null;
  let isHovered = false;
  
  const showButtons = () => {
    container.classList.add('visible');
    clearTimeout(scrollTimeout);
    
    if (!isHovered) {
      scrollTimeout = setTimeout(() => {
        container.classList.remove('visible');
      }, 3000);
    }
  };
  
  contentArea.addEventListener('scroll', () => {
    if (detailsPage.style.display === 'block') {
      showButtons();
    }
  });
  
  // Use MutationObserver to monitor when detailsPage display changes
  const observer = new MutationObserver(() => {
    if (detailsPage.style.display === 'block') {
      container.classList.add('active');
    } else {
      container.classList.remove('active');
      container.classList.remove('visible');
      clearTimeout(scrollTimeout);
    }
  });
  observer.observe(detailsPage, { attributes: true, attributeFilter: ['style'] });
  
  // Keep visible while hovering (only on hover-capable devices)
  if (window.matchMedia('(hover: hover)').matches) {
    container.addEventListener('mouseenter', () => {
      isHovered = true;
      clearTimeout(scrollTimeout);
      container.classList.add('visible');
    });
    
    container.addEventListener('mouseleave', () => {
      isHovered = false;
      // Start fadeout after 3s when leaving
      scrollTimeout = setTimeout(() => {
        container.classList.remove('visible');
      }, 3000);
    });
  }
  
  if (upBtn) {
    upBtn.addEventListener('click', () => {
      contentArea.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  
  if (downBtn) {
    downBtn.addEventListener('click', () => {
      contentArea.scrollTo({ top: contentArea.scrollHeight, behavior: 'smooth' });
    });
  }
}

function getSlug(title) {
  if (!title) return '';
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function findItemBySlug(slug) {
  if (!slug) return null;
  const cleanSlug = slug.toLowerCase();
  for (const category in ITEMS) {
    if (ITEMS[category]) {
      const found = ITEMS[category].find(item => getSlug(item.title) === cleanSlug || item.id === slug);
      if (found) return found;
    }
  }
  return null;
}

function renderRoute(path) {
  const cleanPath = path.replace(/^\/+/, '').replace(/\/+$/, '');
  console.log("Routing to path:", cleanPath);
  
  // Hide all overlay pages
  const overlays = ['#detailsPage', '#categoryGridPage', '#adminDashboard', '#profilePage'];
  overlays.forEach(selector => {
    const el = document.querySelector(selector);
    if (el) el.style.display = 'none';
  });

  const showStoreUI = (show) => {
    const display = show ? 'block' : 'none';
    
    const isFeedRoute = window.location.pathname.endsWith('/feed') || window.location.pathname.includes('/feed');
    const isUpdatesRoute = window.location.pathname.endsWith('/updates') || window.location.pathname.includes('/updates');
    
    const catWrap = document.querySelector('#categoryWrapper');
    if (catWrap) catWrap.style.display = (show && !isFeedRoute && !isUpdatesRoute) ? 'block' : 'none';
    const banner = document.querySelector('.featured-banner-container');
    if (banner) banner.style.display = (show && !isUpdatesRoute) ? display : 'none';

    const bp = document.querySelector('#browsePopular');
    const ba = document.querySelector('#browseAddons');
    const bnf = document.querySelector('#browseNewsfeed');
    const buf = document.querySelector('#browseUpdatesFeed');
    
    if (show) {
      if (isFeedRoute || isUpdatesRoute) {
        document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      }
      const activeTab = document.querySelector('.category-tab.active');
      const category = activeTab ? activeTab.dataset.category : 'worlds';
      if (category === 'skins' || isFeedRoute) {
        if (bp) bp.style.display = 'none';
        if (ba) ba.style.display = 'none';
        if (bnf) bnf.style.display = 'flex';
        if (buf) buf.style.display = 'none';
        renderNewsfeed();
      } else if (category === 'addons' || isUpdatesRoute) {
        if (bp) bp.style.display = 'none';
        if (ba) ba.style.display = 'none';
        if (bnf) bnf.style.display = 'none';
        if (buf) buf.style.display = 'flex';
        renderUpdatesFeed();
      } else {
        if (bp) bp.style.display = 'flex';
        if (ba) ba.style.display = 'flex';
        if (bnf) bnf.style.display = 'none';
        if (buf) buf.style.display = 'none';
      }
    } else {
      if (bp) bp.style.display = 'none';
      if (ba) ba.style.display = 'none';
      if (bnf) bnf.style.display = 'none';
      if (buf) buf.style.display = 'none';
    }
  };

  // Reset sidebar icons focus
  const resetSidebar = (activeTab) => {
    const sidebarIcons = document.querySelectorAll('.sidebar-icon');
    sidebarIcons.forEach(icon => {
      if (icon.dataset.tab === activeTab) {
        icon.classList.add('active');
      } else {
        icon.classList.remove('active');
      }
    });
  };

  if (cleanPath === '' || cleanPath === 'index.html') {
    showStoreUI(true);
    resetSidebar('home');
  } else if (cleanPath === 'feed') {
    showStoreUI(true);
    resetSidebar('home');
  } else if (cleanPath === 'updates') {
    showStoreUI(true);
    resetSidebar('addons');
  } else if (cleanPath === 'profile') {
    showStoreUI(false);
    const profilePage = document.querySelector('#profilePage');
    if (profilePage) {
      profilePage.style.display = 'block';
      renderPurchaseHistory();
    }
    resetSidebar('profile');
  } else if (cleanPath === 'admin') {
    showStoreUI(false);
    const adminDashboard = document.querySelector('#adminDashboard');
    if (adminDashboard) {
      adminDashboard.style.display = 'block';
    }
  } else if (cleanPath.startsWith('category/')) {
    const category = cleanPath.split('/')[1];
    showStoreUI(false);
    if (category === 'worlds') {
      openCategoryGrid("Popular Home", ITEMS.worlds, false);
    } else if (category === 'addons') {
      history.replaceState({ type: 'updates' }, '', '/updates');
      showStoreUI(true);
      resetSidebar('addons');
    } else if (category === 'skins') {
      openCategoryGrid("Popular Feeds", ITEMS.skins, false);
    } else if (category === 'new') {
      openCategoryGrid("Popular SneakPeaks", ITEMS.new, false);
    } else if (category === 'tools') {
      openCategoryGrid("Popular Tools", ITEMS.tools, false);
    }
  } else if (cleanPath.endsWith('/view') || cleanPath.includes('/view')) {
    let parts = cleanPath.split('/');
    let slug = parts[0] === 'item' ? parts[1] : parts[0];
    const item = findItemBySlug(slug);
    if (item) {
      showStoreUI(false);
      openDetailsPage(item, false, false);
    } else {
      showStoreUI(true);
      resetSidebar('home');
    }
  } else {
    // Check if path matches direct slug
    const item = findItemBySlug(cleanPath);
    if (item) {
      showStoreUI(false);
      openDetailsPage(item, false, false);
    } else {
      showStoreUI(true);
      resetSidebar('home');
    }
  }
}


// ============================================
// DEVELOPER UPDATES FEED SYSTEM (UPDATES)
// ============================================
let updatesUploadedImageBase64 = '';

function initUpdatesFeed() {
  const uploadBtn = $('#updatesBtnUploadImage');
  const fileInput = $('#updatesFileInput');
  const previewArea = $('#updatesImagePreviewArea');
  const previewImg = $('#updatesImagePreview');
  const removeImgBtn = $('#updatesBtnRemoveImage');
  
  const submitPostBtn = $('#updatesBtnSubmitPost');
  const postContent = $('#updatesPostContent');
  const postTitle = $('#updatesPostTitle');
  const postVersion = $('#updatesPostVersion');
  
  if (uploadBtn && fileInput) {
    uploadBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (re) => {
          const base64 = re.target.result;
          const compressed = await compressImage(base64, 800, 600, 0.75);
          updatesUploadedImageBase64 = compressed;
          if (previewImg) previewImg.src = compressed;
          if (previewArea) previewArea.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    };
  }

  if (removeImgBtn) {
    removeImgBtn.onclick = () => {
      updatesUploadedImageBase64 = '';
      if (fileInput) fileInput.value = '';
      if (previewArea) previewArea.style.display = 'none';
      if (previewImg) previewImg.src = '';
    };
  }

  if (submitPostBtn && postContent && postTitle && postVersion) {
    submitPostBtn.onclick = async () => {
      const text = postContent.value.trim();
      const title = postTitle.value.trim();
      const version = postVersion.value.trim();
      
      if (!title || !version || !text) {
        alert("Please fill in all fields (Version, Title, and Description) to publish an update!");
        return;
      }

      submitPostBtn.disabled = true;
      submitPostBtn.textContent = 'Publishing...';
      playSound('click');

      try {
        let finalImageUrl = '';
        if (updatesUploadedImageBase64) {
          finalImageUrl = await uploadImageToServer(updatesUploadedImageBase64);
        }

        const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
        
        const updateObj = {
          id: 'up_' + Date.now(),
          version: version,
          title: title,
          description: text,
          image: finalImageUrl || '',
          creator: currentUser,
          date: new Date().toLocaleString(),
          votes: {}
        };

        if (!ITEMS.addons_updates) ITEMS.addons_updates = [];
        ITEMS.addons_updates.unshift(updateObj);
        
        saveItems();

        postContent.value = '';
        postTitle.value = '';
        postVersion.value = '';
        updatesUploadedImageBase64 = '';
        if (fileInput) fileInput.value = '';
        if (previewArea) previewArea.style.display = 'none';
        if (previewImg) previewImg.src = '';

        playSound('purchase');
        renderUpdatesFeed();
      } catch (err) {
        console.error("Failed to publish update:", err);
        alert("Failed to publish update. Try again.");
      } finally {
        submitPostBtn.disabled = false;
        submitPostBtn.textContent = 'Publish Update';
      }
    };
  }
}

function renderUpdatesFeed() {
  const createPostPanel = $('#updatesCreatePostPanel');
  if (createPostPanel) {
    createPostPanel.style.display = isCurrentUserAdmin() ? 'flex' : 'none';
  }

  const container = $('#updatesPostsContainer');
  if (!container) return;

  container.innerHTML = '';
  const updates = ITEMS.addons_updates || [];

  if (updates.length === 0) {
    container.innerHTML = '<p style="color: #888; font-style: italic; padding: 20px; text-align: center;">No developer updates posted yet.</p>';
    return;
  }

  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
  const isAdmin = isCurrentUserAdmin();

  updates.forEach((update) => {
    const desc = update.description || '';
    const imgUrl = update.image || '';
    const creator = getCreatorDisplay(update.creator);
    const dateText = update.date || 'Legacy Update';
    
    const card = document.createElement('div');
    card.className = 'updates-feed-card animate-in';
    
    // 1. CHECK IF IN EDIT MODE
    const isEditing = (window.editingUpdateId === update.id);
    if (isEditing) {
      card.innerHTML = `
        <div class="post-inline-edit-form" style="border-color: #444; background: #222;">
          <h3 style="color: var(--accent-green); font-size: 1rem; margin: 0 0 8px 0;">✏️ Edit Update</h3>
          
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 120px;" class="form-group">
              <label>Version</label>
              <input type="text" id="editUpdateVersion_${update.id}" value="${update.version || 'v1.0.0'}" />
            </div>
            <div style="flex: 2; min-width: 200px;" class="form-group">
              <label>Update Title</label>
              <input type="text" id="editUpdateTitle_${update.id}" value="${update.title || ''}" />
            </div>
          </div>
          
          <div class="form-group" style="margin-top: 6px;">
            <label>Description / Changelog</label>
            <textarea id="editUpdateContent_${update.id}" class="newsfeed-editor-textarea" style="min-height: 100px;">${desc}</textarea>
          </div>
          
          <div class="form-group" style="margin-top: 8px;">
            <label>Image (Upload new or leave empty to keep current)</label>
            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
              <button class="nav-btn" onclick="document.getElementById('editUpdateFileInput_${update.id}').click()" style="height: 32px; font-size: 0.8rem; border-color: #555;">📷 Change Screenshot</button>
              <input type="file" id="editUpdateFileInput_${update.id}" accept="image/*" style="display: none;" onchange="handleEditUpdateImageSelect(event, '${update.id}')" />
              <button class="nav-btn" onclick="removeEditUpdateImage('${update.id}')" style="height: 32px; font-size: 0.8rem; color: var(--accent-red); border-color: var(--accent-red); ${imgUrl ? '' : 'display: none;'}" id="btnRemoveEditUpdateImg_${update.id}">Remove Image</button>
            </div>
            <div id="editUpdateImagePreviewArea_${update.id}" style="margin-top: 8px; border: 2px solid #111; max-height: 180px; overflow: hidden; background: #151515; display: ${imgUrl ? 'block' : 'none'};">
              <img id="editUpdateImagePreview_${update.id}" src="${imgUrl}" style="max-height: 176px; display: block; margin: 0 auto; object-fit: contain;" />
            </div>
          </div>
          
          <div class="form-actions">
            <button class="nav-btn btn-cancel-edit-update" data-update-id="${update.id}" style="height: 32px; font-size: 0.8rem;">Cancel</button>
            <button class="nav-btn btn-save-edit-update" data-update-id="${update.id}" style="height: 32px; font-size: 0.8rem; color: var(--accent-green); border-color: var(--accent-green);">Save Changes</button>
          </div>
        </div>
      `;
      container.appendChild(card);
      return;
    }

    let upvotes = 0;
    let downvotes = 0;
    let userVote = 0;
    if (update.votes) {
      Object.keys(update.votes).forEach(voter => {
        if (update.votes[voter] === 1) upvotes++;
        if (update.votes[voter] === -1) downvotes++;
        if (voter === currentUser) userVote = update.votes[voter];
      });
    }
    const score = upvotes - downvotes;

    let imageHTML = '';
    if (imgUrl) {
      imageHTML = `
        <div class="updates-feed-image-wrap" onclick="openLightbox('${imgUrl}')" style="margin-top: 14px; border: 3px solid #111; cursor: zoom-in; overflow: hidden; max-height: 380px;">
          <img src="${imgUrl}" style="width: 100%; height: auto; display: block; object-fit: contain;" />
        </div>
      `;
    }

    let lockedBadgeHTML = '';
    if (update.locked) {
      lockedBadgeHTML = `<span class="post-locked-badge" style="vertical-align: middle; border-color: var(--accent-red); color: var(--accent-red); margin-left: 8px;">🔒 Locked</span>`;
    }

    card.innerHTML = `
      <div class="updates-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="badge" style="background: var(--accent-green); color: #000; font-weight: bold; font-size: 0.8rem; padding: 2px 8px; border: 1px solid #000;">${update.version || 'v1.0.0'}</span>
          <strong style="color: #fff; font-size: 1.15rem; text-shadow: 2px 2px 0 #000;">${update.title}</strong>
          ${lockedBadgeHTML}
        </div>
        <span style="color: #666; font-size: 0.75rem;">${dateText}</span>
      </div>

      <div style="border-bottom: 2px dashed #444; margin: 8px 0;"></div>

      <div class="updates-body-text" style="font-size: 0.95rem; color: #ccc; line-height: 1.6; white-space: pre-line;">${desc}</div>
      
      ${imageHTML}

      <div class="updates-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px;">
        <div style="font-size: 0.75rem; color: #888;">Published by <strong style="color: var(--accent-gold);">${creator}</strong></div>
        
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          ${isAdmin ? `
            <div class="post-admin-controls" style="margin-top: 0; display: inline-flex; gap: 6px;">
              <button class="nav-btn btn-edit btn-edit-update" data-update-id="${update.id}" style="border-color: var(--accent-gold); color: var(--accent-gold);">✏️ Edit</button>
              <button class="nav-btn btn-lock btn-lock-update" data-update-id="${update.id}" style="border-color: var(--accent-blue); color: var(--accent-blue);">${update.locked ? '🔓 Unlock' : '🔒 Lock'}</button>
              <button class="nav-btn btn-delete btn-delete-update" data-update-id="${update.id}" style="border-color: var(--accent-red); color: var(--accent-red);">🗑️ Delete</button>
            </div>
          ` : ''}
          <div class="updates-rating-pill">
            <button class="update-vote-btn update-upvote-btn" data-update-id="${update.id}" style="color: ${userVote === 1 ? 'var(--accent-green)' : '#888'};">▲</button>
            <span class="updates-vote-score" style="color: ${score > 0 ? 'var(--accent-green)' : score < 0 ? 'var(--accent-red)' : 'var(--accent-gold)'}; font-size: 0.85rem; font-weight: bold;">${score}</span>
            <button class="update-vote-btn update-downvote-btn" data-update-id="${update.id}" style="color: ${userVote === -1 ? 'var(--accent-red)' : '#888'};">▼</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(card);
  });

  bindUpdatesFeedEvents();
}

function bindUpdatesFeedEvents() {
  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
  const isAdmin = isCurrentUserAdmin();

  $$('.update-upvote-btn').forEach(btn => {
    btn.onclick = () => {
      const updateId = btn.dataset.updateId;
      const update = ITEMS.addons_updates.find(u => u.id === updateId);
      if (update) {
        if (update.locked && !isAdmin) {
          alert("This update post is locked by the admin.");
          return;
        }
        if (!update.votes) update.votes = {};
        if (update.votes[currentUser] === 1) {
          delete update.votes[currentUser];
        } else {
          update.votes[currentUser] = 1;
        }
        saveItems();
        playSound('click');
        renderUpdatesFeed();
      }
    };
  });

  $$('.update-downvote-btn').forEach(btn => {
    btn.onclick = () => {
      const updateId = btn.dataset.updateId;
      const update = ITEMS.addons_updates.find(u => u.id === updateId);
      if (update) {
        if (update.locked && !isAdmin) {
          alert("This update post is locked by the admin.");
          return;
        }
        if (!update.votes) update.votes = {};
        if (update.votes[currentUser] === -1) {
          delete update.votes[currentUser];
        } else {
          update.votes[currentUser] = -1;
        }
        saveItems();
        playSound('click');
        renderUpdatesFeed();
      }
    };
  });

  // --- ADMIN UPDATE EVENTS ---
  $$('.btn-delete-update').forEach(btn => {
    btn.onclick = () => {
      const updateId = btn.dataset.updateId;
      if (confirm("Are you sure you want to delete this update post? This action cannot be undone.")) {
        ITEMS.addons_updates = ITEMS.addons_updates.filter(u => u.id !== updateId);
        saveItems();
        playSound('click');
        renderUpdatesFeed();
      }
    };
  });

  $$('.btn-lock-update').forEach(btn => {
    btn.onclick = () => {
      const updateId = btn.dataset.updateId;
      const update = ITEMS.addons_updates.find(u => u.id === updateId);
      if (update) {
        update.locked = !update.locked;
        saveItems();
        playSound('click');
        renderUpdatesFeed();
      }
    };
  });

  $$('.btn-edit-update').forEach(btn => {
    btn.onclick = () => {
      window.editingUpdateId = btn.dataset.updateId;
      playSound('click');
      renderUpdatesFeed();
    };
  });

  $$('.btn-cancel-edit-update').forEach(btn => {
    btn.onclick = () => {
      window.editingUpdateId = null;
      if (window.editUpdateImages[btn.dataset.updateId]) {
        delete window.editUpdateImages[btn.dataset.updateId];
      }
      playSound('click');
      renderUpdatesFeed();
    };
  });

  $$('.btn-save-edit-update').forEach(btn => {
    btn.onclick = async () => {
      const updateId = btn.dataset.updateId;
      const update = ITEMS.addons_updates.find(u => u.id === updateId);
      if (!update) return;

      const verText = document.getElementById(`editUpdateVersion_${updateId}`).value.trim();
      const titleText = document.getElementById(`editUpdateTitle_${updateId}`).value.trim();
      const descText = document.getElementById(`editUpdateContent_${updateId}`).value.trim();
      
      if (!verText || !titleText || !descText) {
        alert("Please fill in all fields (Version, Title, and Changelog) to save changes!");
        return;
      }

      btn.disabled = true;
      btn.textContent = "Saving...";
      playSound('click');

      try {
        let finalImgUrl = update.image;
        const localImg = window.editUpdateImages[updateId];
        if (localImg === "remove") {
          finalImgUrl = "";
        } else if (localImg && localImg.startsWith('data:image')) {
          finalImgUrl = await uploadImageToServer(localImg);
        }

        update.version = verText;
        update.title = titleText;
        update.description = descText;
        update.image = finalImgUrl;

        saveItems();
        window.editingUpdateId = null;
        if (window.editUpdateImages[updateId]) {
          delete window.editUpdateImages[updateId];
        }
        
        playSound('purchase');
        renderUpdatesFeed();
      } catch (err) {
        console.error("Failed to save update edits:", err);
        alert("Failed to save update changes.");
        btn.disabled = false;
        btn.textContent = "Save Changes";
      }
    };
  });
}

// ============================================
// NEWSFEED SYSTEM (FEEDS)
// ============================================
let feedUploadedImageBase64 = '';

function initNewsfeed() {
  const uploadBtn = $('#feedBtnUploadImage');
  const fileInput = $('#feedFileInput');
  const previewArea = $('#feedImagePreviewArea');
  const previewImg = $('#feedImagePreview');
  const removeImgBtn = $('#feedBtnRemoveImage');
  
  const toggleBetBtn = $('#feedBtnToggleBet');
  const betInputContainer = $('#feedBetInputContainer');
  
  const submitPostBtn = $('#feedBtnSubmitPost');
  const postContent = $('#feedPostContent');
  
  if (uploadBtn && fileInput) {
    uploadBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (re) => {
          const base64 = re.target.result;
          const compressed = await compressImage(base64, 800, 600, 0.75);
          feedUploadedImageBase64 = compressed;
          if (previewImg) previewImg.src = compressed;
          if (previewArea) previewArea.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    };
  }

  if (removeImgBtn) {
    removeImgBtn.onclick = () => {
      feedUploadedImageBase64 = '';
      if (fileInput) fileInput.value = '';
      if (previewArea) previewArea.style.display = 'none';
      if (previewImg) previewImg.src = '';
    };
  }

  if (toggleBetBtn && betInputContainer) {
    toggleBetBtn.onclick = () => {
      if (betInputContainer.style.display === 'none') {
        betInputContainer.style.display = 'flex';
        toggleBetBtn.textContent = '- Remove Bid';
        toggleBetBtn.style.color = 'var(--accent-red)';
      } else {
        betInputContainer.style.display = 'none';
        toggleBetBtn.textContent = '+ Add Bid / Sell';
        toggleBetBtn.style.color = 'var(--accent-green)';
        $('#feedStartingBet').value = '100';
        $('#feedBuyoutPrice').value = '';
      }
    };
  }

  if (submitPostBtn && postContent) {
    submitPostBtn.onclick = async () => {
      const text = postContent.value.trim();
      if (!text) {
        alert("Please write something to share!");
        return;
      }

      submitPostBtn.disabled = true;
      submitPostBtn.textContent = 'Publishing...';
      playSound('click');

      try {
        let finalImageUrl = '';
        if (feedUploadedImageBase64) {
          finalImageUrl = await uploadImageToServer(feedUploadedImageBase64);
        }

        const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
        
        let hasBet = false;
        let startingBet = 0;
        let buyoutPrice = null;

        if (betInputContainer && betInputContainer.style.display !== 'none') {
          hasBet = true;
          startingBet = parseInt($('#feedStartingBet').value) || 100;
          const buyoutVal = $('#feedBuyoutPrice').value;
          buyoutPrice = buyoutVal ? parseInt(buyoutVal) : null;
        }

        const postObj = {
          id: 'post_' + Date.now(),
          title: 'Post by ' + currentUser,
          description: text,
          image: finalImageUrl || '',
          badge: 'skin',
          price: hasBet ? startingBet : 0,
          rating: 5,
          creator: currentUser,
          date: new Date().toLocaleString(),
          isFeedPost: true,
          startingBet: hasBet ? startingBet : null,
          currentBet: hasBet ? startingBet : null,
          highestBidder: '',
          buyoutPrice: buyoutPrice,
          votes: {}
        };

        if (!ITEMS.skins) ITEMS.skins = [];
        ITEMS.skins.unshift(postObj);
        
        saveItems();

        postContent.value = '';
        feedUploadedImageBase64 = '';
        if (fileInput) fileInput.value = '';
        if (previewArea) previewArea.style.display = 'none';
        if (previewImg) previewImg.src = '';
        if (betInputContainer) {
          betInputContainer.style.display = 'none';
          toggleBetBtn.textContent = '+ Add Bid / Sell';
          toggleBetBtn.style.color = 'var(--accent-green)';
          $('#feedStartingBet').value = '100';
          $('#feedBuyoutPrice').value = '';
        }

        playSound('purchase');
        renderNewsfeed();
      } catch (err) {
        console.error("Failed to publish post:", err);
        alert("Failed to publish post. Try again.");
      } finally {
        submitPostBtn.disabled = false;
        submitPostBtn.textContent = 'Publish Post';
      }
    };
  }
}

window.editingPostId = null;
window.editingUpdateId = null;
window.editFeedImages = {};
window.editUpdateImages = {};

window.handleEditFeedImageSelect = function(e, postId) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = async (re) => {
      const base64 = re.target.result;
      const compressed = await compressImage(base64, 800, 600, 0.75);
      window.editFeedImages[postId] = compressed;
      const img = document.getElementById(`editFeedImagePreview_${postId}`);
      const area = document.getElementById(`editFeedImagePreviewArea_${postId}`);
      const removeBtn = document.getElementById(`btnRemoveEditImg_${postId}`);
      if (img) img.src = compressed;
      if (area) area.style.display = 'block';
      if (removeBtn) removeBtn.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
};

window.removeEditFeedImage = function(postId) {
  window.editFeedImages[postId] = "remove";
  const img = document.getElementById(`editFeedImagePreview_${postId}`);
  const area = document.getElementById(`editFeedImagePreviewArea_${postId}`);
  const removeBtn = document.getElementById(`btnRemoveEditImg_${postId}`);
  if (img) img.src = '';
  if (area) area.style.display = 'none';
  if (removeBtn) removeBtn.style.display = 'none';
  const fileInput = document.getElementById(`editFeedFileInput_${postId}`);
  if (fileInput) fileInput.value = '';
};

window.toggleEditFeedBetInputs = function(postId) {
  const cb = document.getElementById(`editFeedHasBet_${postId}`);
  const container = document.getElementById(`editFeedBetInputs_${postId}`);
  if (cb && container) {
    container.style.display = cb.checked ? 'flex' : 'none';
  }
};

window.handleEditUpdateImageSelect = function(e, updateId) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = async (re) => {
      const base64 = re.target.result;
      const compressed = await compressImage(base64, 800, 600, 0.75);
      window.editUpdateImages[updateId] = compressed;
      const img = document.getElementById(`editUpdateImagePreview_${updateId}`);
      const area = document.getElementById(`editUpdateImagePreviewArea_${updateId}`);
      const removeBtn = document.getElementById(`btnRemoveEditUpdateImg_${updateId}`);
      if (img) img.src = compressed;
      if (area) area.style.display = 'block';
      if (removeBtn) removeBtn.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
};

window.removeEditUpdateImage = function(updateId) {
  window.editUpdateImages[updateId] = "remove";
  const img = document.getElementById(`editUpdateImagePreview_${updateId}`);
  const area = document.getElementById(`editUpdateImagePreviewArea_${updateId}`);
  const removeBtn = document.getElementById(`btnRemoveEditUpdateImg_${updateId}`);
  if (img) img.src = '';
  if (area) area.style.display = 'none';
  if (removeBtn) removeBtn.style.display = 'none';
  const fileInput = document.getElementById(`editUpdateFileInput_${updateId}`);
  if (fileInput) fileInput.value = '';
};

function renderNewsfeed() {
  const createPostPanel = $('#feedCreatePostPanel');
  if (createPostPanel) {
    createPostPanel.style.display = isCurrentUserAdmin() ? 'flex' : 'none';
  }

  const container = $('#feedPostsContainer');
  if (!container) return;

  container.innerHTML = '';
  const posts = ITEMS.skins || [];

  if (posts.length === 0) {
    container.innerHTML = '<p style="color: #888; font-style: italic; padding: 20px; text-align: center;">No updates shared yet. Be the first to share an update!</p>';
    return;
  }

  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
  const isAdmin = isCurrentUserAdmin();

  posts.forEach((post) => {
    const content = post.description || post.title || 'Check out this creation!';
    const imgUrl = post.image || '';
    const creator = getCreatorDisplay(post.creator);
    const dateText = post.date || 'Legacy Post';
    
    const div = document.createElement('div');
    div.className = 'newsfeed-card animate-in';

    // 1. CHECK IF IN EDIT MODE
    const isEditing = (window.editingPostId === post.id);
    const hasBet = post.startingBet !== undefined && post.startingBet !== null;
    
    if (isEditing) {
      let betToggleChecked = hasBet ? 'checked' : '';
      div.innerHTML = `
        <div class="post-inline-edit-form">
          <h3 style="color: var(--accent-gold); font-size: 1rem; margin: 0 0 8px 0;">✏️ Edit Post</h3>
          
          <div class="form-group">
            <label>Description / Content</label>
            <textarea id="editFeedContent_${post.id}" class="newsfeed-editor-textarea" style="min-height: 80px;">${post.description || ''}</textarea>
          </div>
          
          <div class="form-group" style="margin-top: 8px;">
            <label>Image (Upload new or leave empty to keep current)</label>
            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
              <button class="nav-btn btn-upload-edit-img" onclick="document.getElementById('editFeedFileInput_${post.id}').click()" style="height: 32px; font-size: 0.8rem;">📷 Change Screenshot</button>
              <input type="file" id="editFeedFileInput_${post.id}" accept="image/*" style="display: none;" onchange="handleEditFeedImageSelect(event, '${post.id}')" />
              <button class="nav-btn" onclick="removeEditFeedImage('${post.id}')" style="height: 32px; font-size: 0.8rem; color: var(--accent-red); border-color: var(--accent-red); ${post.image ? '' : 'display: none;'}" id="btnRemoveEditImg_${post.id}">Remove Image</button>
            </div>
            <div id="editFeedImagePreviewArea_${post.id}" style="margin-top: 8px; border: 2px solid #111; max-height: 180px; overflow: hidden; background: #151515; display: ${post.image ? 'block' : 'none'};">
              <img id="editFeedImagePreview_${post.id}" src="${post.image || ''}" style="max-height: 176px; display: block; margin: 0 auto; object-fit: contain;" />
            </div>
          </div>
          
          <div class="form-group" style="flex-direction: row; align-items: center; gap: 8px; margin: 8px 0;">
            <input type="checkbox" id="editFeedHasBet_${post.id}" ${betToggleChecked} onchange="toggleEditFeedBetInputs('${post.id}')" style="width: auto; cursor: pointer; margin: 0;" />
            <label for="editFeedHasBet_${post.id}" style="cursor: pointer; font-weight: bold; color: var(--accent-green);">Enable Bidding / Sell Template</label>
          </div>
          
          <div id="editFeedBetInputs_${post.id}" style="display: ${hasBet ? 'flex' : 'none'}; gap: 10px; margin-bottom: 8px; flex-wrap: wrap;">
            <div class="newsfeed-bet-field" style="flex: 1; min-width: 120px;">
              <label style="font-size: 0.7rem; color: #888;">Starting Bet (Coins)</label>
              <input type="number" id="editFeedStartingBet_${post.id}" value="${post.startingBet || 100}" min="1" />
            </div>
            <div class="newsfeed-bet-field" style="flex: 1; min-width: 120px;">
              <label style="font-size: 0.7rem; color: #888;">Buyout Price (Coins, Optional)</label>
              <input type="number" id="editFeedBuyoutPrice_${post.id}" value="${post.buyoutPrice || ''}" min="1" placeholder="e.g. 500" />
            </div>
          </div>
          
          <div class="form-actions">
            <button class="nav-btn btn-cancel-edit-post" data-post-id="${post.id}" style="height: 32px; font-size: 0.8rem;">Cancel</button>
            <button class="nav-btn btn-save-edit-post" data-post-id="${post.id}" style="height: 32px; font-size: 0.8rem; color: var(--accent-green); border-color: var(--accent-green);">Save Changes</button>
          </div>
        </div>
      `;
      container.appendChild(div);
      return;
    }

    // Normal rendering
    let upvotes = 0;
    let downvotes = 0;
    let userVote = 0;
    if (post.votes) {
      Object.keys(post.votes).forEach(voter => {
        if (post.votes[voter] === 1) upvotes++;
        if (post.votes[voter] === -1) downvotes++;
        if (voter === currentUser) userVote = post.votes[voter];
      });
    }

    const firstChar = creator.charAt(0).toUpperCase();
    const avatarHTML = `<div class="newsfeed-avatar" style="background-color: HSL(${creator.charCodeAt(0) * 17 % 360}, 65%, 40%); font-weight: bold; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; border: 2px solid #111;">${firstChar}</div>`;

    let imageHTML = '';
    if (imgUrl) {
      imageHTML = `
        <div class="newsfeed-image-wrap" onclick="openLightbox('${imgUrl}')">
          <img src="${imgUrl}" class="newsfeed-image" />
        </div>
      `;
    }

    let betPanelHTML = '';
    const isSold = post.soldTo !== undefined && post.soldTo !== null;

    if (hasBet) {
      if (isSold) {
        betPanelHTML = `
          <div class="newsfeed-bet-badge" style="color: var(--accent-gold); border-color: var(--accent-gold); max-width: max-content;">
            👑 Sold to @${post.soldTo} for ${post.currentBet} Coins
          </div>
        `;
      } else if (post.locked && !isAdmin) {
        betPanelHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; background:#1b1b1b; padding:10px; border:2px solid #111; margin-top:4px; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; flex-direction:column; gap:2px; font-size:0.85rem;">
              <span style="color:#888;">Current Highest Bet:</span>
              <strong style="color:var(--accent-green);">${post.currentBet} Coins ${post.highestBidder ? 'by @' + post.highestBidder : '(No Bids)'}</strong>
            </div>
            <div class="post-locked-badge" style="margin-left: 0; padding: 6px 10px;">🔒 Locked by Admin</div>
          </div>
        `;
      } else {
        let buyoutHTML = '';
        if (post.buyoutPrice) {
          buyoutHTML = `
            <div style="display:flex; flex-direction:column; gap:2px; font-size:0.8rem; text-align:right;">
              <span style="color:#aaa;">Buy Now:</span>
              <strong style="color:var(--accent-gold);">${post.buyoutPrice} Coins</strong>
            </div>
            <button class="nav-btn btn-buyout-feed" data-post-id="${post.id}" style="height:32px; padding: 0 10px; font-size:0.75rem; color:var(--accent-gold); border-color:var(--accent-gold);">Buy Now</button>
          `;
        }

        betPanelHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; background:#1b1b1b; padding:10px; border:2px solid #111; margin-top:4px; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; flex-direction:column; gap:2px; font-size:0.85rem;">
              <span style="color:#888;">Current Highest Bet:</span>
              <strong style="color:var(--accent-green);">${post.currentBet} Coins ${post.highestBidder ? 'by @' + post.highestBidder : '(No Bids)'}</strong>
            </div>
            <div class="newsfeed-bet-action-panel">
              <button class="nav-btn btn-show-bid-input" data-post-id="${post.id}" style="height:32px; padding: 0 10px; font-size:0.75rem; color:var(--accent-green);">Place Bet</button>
              <div class="bid-input-wrapper" style="display:none; gap:6px; align-items:center;">
                <input type="number" class="feed-bid-amount-input" value="${post.currentBet + 10}" min="${post.currentBet + 1}" style="width:80px; background:#111; border:2px solid #333; color:white; padding:4px; font-size:0.8rem; outline:none; height:32px;" />
                <button class="nav-btn btn-confirm-feed-bid" data-post-id="${post.id}" style="height:32px; padding:0 8px; font-size:0.75rem; background:var(--accent-green);">Confirm</button>
                <button class="nav-btn btn-cancel-feed-bid" style="height:32px; padding:0 8px; font-size:0.75rem; color:var(--accent-red);">X</button>
              </div>
              ${buyoutHTML}
            </div>
          </div>
        `;
      }
    }

    let commentsCount = 0;
    let allComments = {};
    try {
      allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
    } catch(e) {}
    const postComments = allComments[post.id] || [];
    commentsCount = postComments.length;

    let commentInputHTML = `
      <!-- Comment Input Box -->
      <div class="newsfeed-comment-input-wrap">
        <textarea class="newsfeed-comment-textarea" id="textareaComment_${post.id}" placeholder="Write a comment..."></textarea>
        <button class="nav-btn btn-submit-feed-comment" data-post-id="${post.id}" style="height:34px; padding: 0 14px;">Comment</button>
      </div>
    `;

    if (post.locked && !isAdmin) {
      commentInputHTML = `
        <div class="post-locked-notice">
          🔒 Comments are locked for this post.
        </div>
      `;
    }

    let lockedBadgeHTML = '';
    if (post.locked) {
      lockedBadgeHTML = `<span class="post-locked-badge" style="vertical-align: middle;">🔒 Locked</span>`;
    }

    div.innerHTML = `
      <div class="newsfeed-header">
        <div class="newsfeed-user-info">
          ${avatarHTML}
          <div class="newsfeed-meta">
            <span class="newsfeed-author">${creator}</span>
            <span class="newsfeed-date">${dateText}</span>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          ${post.badge ? `<span class="badge badge-tool" style="font-size:0.75rem; text-shadow:none;">${post.badge.toUpperCase()}</span>` : ''}
          ${lockedBadgeHTML}
        </div>
      </div>
      <div class="newsfeed-content">${content}</div>
      ${imageHTML}
      ${betPanelHTML}
      <div class="newsfeed-post-actions">
        <div class="newsfeed-voting">
          <button class="nav-btn newsfeed-vote-btn feed-upvote-btn" data-post-id="${post.id}" style="${userVote === 1 ? 'color: var(--accent-green); border-color: var(--accent-green);' : ''}">▲ ${upvotes}</button>
          <button class="nav-btn newsfeed-vote-btn feed-downvote-btn" data-post-id="${post.id}" style="${userVote === -1 ? 'color: var(--accent-red); border-color: var(--accent-red);' : ''}">▼ ${downvotes}</button>
        </div>
        <button class="nav-btn btn-toggle-feed-comments" data-post-id="${post.id}" style="height:32px; font-size:0.8rem; padding: 0 10px;">
          💬 ${commentsCount} Comments
        </button>
      </div>
      
      ${isAdmin ? `
        <div class="post-admin-controls" style="border-top: 1px dashed #444; padding-top: 10px; margin-top: 8px;">
          <button class="nav-btn btn-edit btn-edit-post" data-post-id="${post.id}">✏️ Edit</button>
          <button class="nav-btn btn-lock btn-lock-post" data-post-id="${post.id}">${post.locked ? '🔓 Unlock' : '🔒 Lock'}</button>
          <button class="nav-btn btn-delete btn-delete-post" data-post-id="${post.id}">🗑️ Delete</button>
        </div>
      ` : ''}
      
      <!-- Inline comments section -->
      <div class="newsfeed-comments-section" id="commentsSection_${post.id}" style="display:none;">
        <div class="newsfeed-comments-list" id="commentsList_${post.id}">
          <!-- Comments go here -->
        </div>
        ${commentInputHTML}
      </div>
    `;

    container.appendChild(div);
  });

  bindNewsfeedItemEvents();
}

function bindNewsfeedItemEvents() {
  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';
  const isAdmin = isCurrentUserAdmin();

  $$('.feed-upvote-btn').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (post) {
        if (post.locked && !isAdmin) {
          alert("This post is locked by the admin.");
          return;
        }
        if (!post.votes) post.votes = {};
        if (post.votes[currentUser] === 1) {
          delete post.votes[currentUser];
        } else {
          post.votes[currentUser] = 1;
        }
        saveItems();
        playSound('click');
        renderNewsfeed();
      }
    };
  });

  $$('.feed-downvote-btn').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (post) {
        if (post.locked && !isAdmin) {
          alert("This post is locked by the admin.");
          return;
        }
        if (!post.votes) post.votes = {};
        if (post.votes[currentUser] === -1) {
          delete post.votes[currentUser];
        } else {
          post.votes[currentUser] = -1;
        }
        saveItems();
        playSound('click');
        renderNewsfeed();
      }
    };
  });

  $$('.btn-show-bid-input').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (post && post.locked && !isAdmin) {
        alert("This post is locked by the admin.");
        return;
      }
      const parent = btn.parentNode;
      const inputWrap = parent.querySelector('.bid-input-wrapper');
      btn.style.display = 'none';
      if (inputWrap) inputWrap.style.display = 'flex';
    };
  });

  $$('.btn-cancel-feed-bid').forEach(btn => {
    btn.onclick = () => {
      const parent = btn.parentNode.parentNode;
      const inputWrap = parent.querySelector('.bid-input-wrapper');
      const showBtn = parent.querySelector('.btn-show-bid-input');
      if (inputWrap) inputWrap.style.display = 'none';
      if (showBtn) showBtn.style.display = 'block';
    };
  });

  $$('.btn-confirm-feed-bid').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (!post) return;

      if (post.locked && !isAdmin) {
        alert("This post is locked by the admin.");
        return;
      }

      const parent = btn.parentNode;
      const amountInput = parent.querySelector('.feed-bid-amount-input');
      const newBid = parseInt(amountInput.value) || 0;
      
      if (newBid <= post.currentBet) {
        alert(`Your bet must be higher than the current bet of ${post.currentBet} Coins!`);
        return;
      }

      if (USER_COINS < newBid) {
        alert("You do not have enough coins to place this bet!");
        return;
      }

      post.currentBet = newBid;
      post.highestBidder = currentUser;
      saveItems();
      playSound('purchase');
      alert(`Successfully placed a bet of ${newBid} Coins on this post!`);
      renderNewsfeed();
    };
  });

  $$('.btn-buyout-feed').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (!post) return;

      if (post.locked && !isAdmin) {
        alert("This post is locked by the admin.");
        return;
      }

      if (USER_COINS < post.buyoutPrice) {
        alert("You do not have enough coins to buy this item!");
        return;
      }

      if (confirm(`Buy this template immediately for ${post.buyoutPrice} Coins?`)) {
        USER_COINS -= post.buyoutPrice;
        localStorage.setItem('mcshop_coins', USER_COINS);
        updateCoinDisplay();

        post.soldTo = currentUser;
        post.currentBet = post.buyoutPrice;
        post.highestBidder = currentUser;
        saveItems();

        let history = [];
        try {
          history = JSON.parse(localStorage.getItem('mcshop_history')) || [];
        } catch(e) {}
        
        if (!history.some(item => item.id === post.id)) {
          history.push({
            id: post.id,
            title: post.title || 'Feed Custom creation',
            image: post.image || 'assets/images/featured.png',
            price: post.buyoutPrice,
            purchaseDate: new Date().toLocaleString(),
            creator: post.creator || 'Creator'
          });
          localStorage.setItem('mcshop_history', JSON.stringify(history));
          updateProfileUI();
        }

        playSound('purchase');
        alert("Checkout complete! The template is now unlocked and available in your Library.");
        renderNewsfeed();
      }
    };
  });

  $$('.btn-toggle-feed-comments').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const section = document.getElementById(`commentsSection_${postId}`);
      if (section) {
        if (section.style.display === 'none') {
          section.style.display = 'flex';
          renderPostComments(postId);
        } else {
          section.style.display = 'none';
        }
      }
    };
  });

  $$('.btn-submit-feed-comment').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (post && post.locked && !isAdmin) {
        alert("This post is locked by the admin.");
        return;
      }

      const textarea = document.getElementById(`textareaComment_${postId}`);
      const text = textarea ? textarea.value.trim() : '';
      
      if (!text) return;

      let allComments = {};
      try {
        allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
      } catch(e) {}

      if (!allComments[postId]) allComments[postId] = [];

      allComments[postId].push({
        user: currentUser,
        text: text,
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        votes: {},
        replies: []
      });

      localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
      if (textarea) textarea.value = '';
      
      playSound('click');
      renderPostComments(postId);
      
      const count = allComments[postId].length;
      btn.closest('.newsfeed-card').querySelector('.btn-toggle-feed-comments').textContent = `💬 ${count} Comments`;
    };
  });

  // --- ADMIN INTERACTION EVENTS ---
  $$('.btn-delete-post').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      if (confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
        ITEMS.skins = ITEMS.skins.filter(p => p.id !== postId);
        saveItems();
        playSound('click');
        renderNewsfeed();
      }
    };
  });

  $$('.btn-lock-post').forEach(btn => {
    btn.onclick = () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (post) {
        post.locked = !post.locked;
        saveItems();
        playSound('click');
        renderNewsfeed();
      }
    };
  });

  $$('.btn-edit-post').forEach(btn => {
    btn.onclick = () => {
      window.editingPostId = btn.dataset.postId;
      playSound('click');
      renderNewsfeed();
    };
  });

  $$('.btn-cancel-edit-post').forEach(btn => {
    btn.onclick = () => {
      window.editingPostId = null;
      if (window.editFeedImages[btn.dataset.postId]) {
        delete window.editFeedImages[btn.dataset.postId];
      }
      playSound('click');
      renderNewsfeed();
    };
  });

  $$('.btn-save-edit-post').forEach(btn => {
    btn.onclick = async () => {
      const postId = btn.dataset.postId;
      const post = ITEMS.skins.find(p => p.id === postId);
      if (!post) return;

      const descText = document.getElementById(`editFeedContent_${postId}`).value.trim();
      const hasBet = document.getElementById(`editFeedHasBet_${postId}`).checked;
      
      if (!descText) {
        alert("Please enter a description for the post!");
        return;
      }

      btn.disabled = true;
      btn.textContent = "Saving...";
      playSound('click');

      try {
        let finalImgUrl = post.image;
        const localImg = window.editFeedImages[postId];
        if (localImg === "remove") {
          finalImgUrl = "";
        } else if (localImg && localImg.startsWith('data:image')) {
          finalImgUrl = await uploadImageToServer(localImg);
        }

        post.description = descText;
        post.image = finalImgUrl;
        
        if (hasBet) {
          const startingBet = parseInt(document.getElementById(`editFeedStartingBet_${postId}`).value) || 100;
          const buyoutVal = document.getElementById(`editFeedBuyoutPrice_${postId}`).value;
          const buyoutPrice = buyoutVal ? parseInt(buyoutVal) : null;
          
          post.startingBet = startingBet;
          if (post.currentBet === null || post.currentBet === undefined || post.currentBet < startingBet) {
            post.currentBet = startingBet;
          }
          post.buyoutPrice = buyoutPrice;
        } else {
          post.startingBet = null;
          post.currentBet = null;
          post.buyoutPrice = null;
          post.highestBidder = '';
          post.soldTo = null;
        }

        saveItems();
        window.editingPostId = null;
        if (window.editFeedImages[postId]) {
          delete window.editFeedImages[postId];
        }
        
        playSound('purchase');
        renderNewsfeed();
      } catch (err) {
        console.error("Failed to save post edits:", err);
        alert("Failed to save post changes.");
        btn.disabled = false;
        btn.textContent = "Save Changes";
      }
    };
  });
}

function renderPostComments(postId) {
  const list = document.getElementById(`commentsList_${postId}`);
  if (!list) return;

  list.innerHTML = '';
  
  let allComments = {};
  try {
    allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
  } catch(e) {}

  const comments = allComments[postId] || [];
  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';

  if (comments.length === 0) {
    list.innerHTML = '<p style="color: #666; font-style: italic; font-size: 0.8rem; margin: 4px 0;">No comments yet.</p>';
    return;
  }

  comments.forEach((c, index) => {
    const card = document.createElement('div');
    card.className = 'newsfeed-comment-card';
    
    let upvotes = 0;
    let downvotes = 0;
    let userVote = 0;
    if (c.votes) {
      Object.keys(c.votes).forEach(voter => {
        if (c.votes[voter] === 1) upvotes++;
        if (c.votes[voter] === -1) downvotes++;
        if (voter === currentUser) userVote = c.votes[voter];
      });
    }

    let repliesHTML = '';
    if (c.replies && c.replies.length > 0) {
      const replyCards = c.replies.map(reply => `
        <div class="newsfeed-reply-card">
          <div class="newsfeed-comment-header">
            <strong style="color: var(--accent-gold); font-size: 0.8rem;">@${reply.user}</strong>
            <span style="color: #555; font-size: 0.7rem;">${reply.date}</span>
          </div>
          <p class="newsfeed-comment-text" style="font-size: 0.8rem;">${reply.text}</p>
        </div>
      `).join('');
      repliesHTML = `<div class="newsfeed-replies-list">${replyCards}</div>`;
    }

    card.innerHTML = `
      <div class="newsfeed-comment-header">
        <strong class="newsfeed-comment-author">@${c.user}</strong>
        <span style="color: #555; font-size: 0.75rem;">${c.date}</span>
      </div>
      <p class="newsfeed-comment-text">${c.text}</p>
      
      <div class="newsfeed-comment-actions">
        <button class="newsfeed-comment-btn comment-upvote-btn" data-post-id="${postId}" data-comment-idx="${index}" style="${userVote === 1 ? 'color: var(--accent-green);' : ''}">▲ ${upvotes}</button>
        <button class="newsfeed-comment-btn comment-downvote-btn" data-post-id="${postId}" data-comment-idx="${index}" style="${userVote === -1 ? 'color: var(--accent-red);' : ''}">▼ ${downvotes}</button>
        <button class="newsfeed-comment-btn btn-show-reply-input" style="color: var(--accent-blue);">Reply</button>
      </div>

      <!-- Nested reply input -->
      <div class="reply-input-wrap" style="display:none; gap:6px; margin-top:8px;">
        <input type="text" class="newsfeed-comment-textarea reply-text-input" placeholder="Write a reply..." style="height:30px;" />
        <button class="nav-btn btn-submit-feed-reply" data-post-id="${postId}" data-comment-idx="${index}" style="height:30px; padding: 0 8px; font-size:0.75rem;">Post</button>
        <button class="nav-btn btn-cancel-feed-reply" style="height:30px; padding: 0 8px; font-size:0.75rem; color:var(--accent-red);">Cancel</button>
      </div>

      ${repliesHTML}
    `;

    list.appendChild(card);
  });

  bindCommentItemEvents(postId);
}

function bindCommentItemEvents(postId) {
  const currentUser = localStorage.getItem('mcshop_username') || 'JMAFK';

  $$(`#commentsList_${postId} .comment-upvote-btn`).forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.commentIdx);
      let allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
      const comments = allComments[postId] || [];
      const comment = comments[idx];
      
      if (comment) {
        if (!comment.votes) comment.votes = {};
        if (comment.votes[currentUser] === 1) {
          delete comment.votes[currentUser];
        } else {
          comment.votes[currentUser] = 1;
        }
        allComments[postId] = comments;
        localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
        playSound('click');
        renderPostComments(postId);
      }
    };
  });

  $$(`#commentsList_${postId} .comment-downvote-btn`).forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.commentIdx);
      let allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
      const comments = allComments[postId] || [];
      const comment = comments[idx];

      if (comment) {
        if (!comment.votes) comment.votes = {};
        if (comment.votes[currentUser] === -1) {
          delete comment.votes[currentUser];
        } else {
          comment.votes[currentUser] = -1;
        }
        allComments[postId] = comments;
        localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
        playSound('click');
        renderPostComments(postId);
      }
    };
  });

  $$(`#commentsList_${postId} .btn-show-reply-input`).forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.newsfeed-comment-card');
      const inputWrap = card.querySelector('.reply-input-wrap');
      btn.style.display = 'none';
      if (inputWrap) inputWrap.style.display = 'flex';
    };
  });

  $$(`#commentsList_${postId} .btn-cancel-feed-reply`).forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('.newsfeed-comment-card');
      const inputWrap = card.querySelector('.reply-input-wrap');
      const replyBtn = card.querySelector('.btn-show-reply-input');
      if (inputWrap) inputWrap.style.display = 'none';
      if (replyBtn) replyBtn.style.display = 'flex';
    };
  });

  $$(`#commentsList_${postId} .btn-submit-feed-reply`).forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.commentIdx);
      const card = btn.closest('.newsfeed-comment-card');
      const replyInput = card.querySelector('.reply-text-input');
      const replyText = replyInput ? replyInput.value.trim() : '';

      if (!replyText) return;

      let allComments = JSON.parse(localStorage.getItem('mcshop_comments') || '{}');
      const comments = allComments[postId] || [];
      const comment = comments[idx];

      if (comment) {
        if (!comment.replies) comment.replies = [];
        comment.replies.push({
          user: currentUser,
          text: replyText,
          date: new Date().toLocaleDateString()
        });
        allComments[postId] = comments;
        localStorage.setItem('mcshop_comments', JSON.stringify(allComments));
        playSound('click');
        renderPostComments(postId);
      }
    };
  });
}

function getCreatorDisplay(creator) {
  const val = creator || 'JMAFK BEDROCK';
  return (val.toLowerCase() === 'admin') ? 'JMAFK BEDROCK' : val;
}

function isCurrentUserAdmin() {
  const isGuest = !localStorage.getItem('mcshop_current_user');
  if (isGuest) return false;
  const isFirebaseAvailable = typeof firebase !== 'undefined' && firebase.auth;
  const fbUser = isFirebaseAvailable ? firebase.auth().currentUser : null;
  const savedName = localStorage.getItem('mcshop_username');
  return (fbUser && fbUser.email === 'mayor8900@gmail.com') || 
         (savedName && (savedName.toLowerCase().replace(/\s+/g, '') === 'jmafkbedrock' || savedName.toLowerCase() === 'jmmayor414'));
}
