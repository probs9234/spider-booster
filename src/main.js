import './style.css';

// State
let processes = [];
let allProcesses = [];
let currentMode = 'booster'; // booster, performance, focus
let config = {
  booster: { targets: [], whitelist: ['fxsound'] },
  performance: { targets: [], whitelist: ['fxsound'] },
  focus: { targets: [], whitelist: ['fxsound'] }
};

let searchTarget = '';
let searchBg = '';

// Terminal Splash
const splashLines = [
  "INITIALIZING SPIDER BOOSTER KERNEL...",
  "BYPASSING SYSTEM LIMITATIONS...",
  "ACCESSING REGISTRY KEYS...",
  "ESTABLISHING ROOT CONNECTION...",
  "SYSTEM OVERRIDE READY."
];

let splashActive = true;

async function runSplash() {
  const term = document.getElementById('terminal');
  let lineIndex = 0;
  let charIndex = 0;
  
  function typeChar() {
    if (!splashActive) return;
    if (lineIndex >= splashLines.length) {
      document.getElementById('enter-btn').classList.remove('hidden');
      return;
    }
    
    if (charIndex === 0) term.innerHTML += '> ';
    
    term.innerHTML += splashLines[lineIndex][charIndex];
    charIndex++;
    
    if (charIndex >= splashLines[lineIndex].length) {
      term.innerHTML += '\n';
      lineIndex++;
      charIndex = 0;
      setTimeout(typeChar, 400);
    } else {
      setTimeout(typeChar, 40);
    }
  }
  
  typeChar();
}

function skipSplash() {
  if (!splashActive) return;
  splashActive = false;
  document.getElementById('splash').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  if (window.electronAPI && window.electronAPI.resizeWindow) {
    window.electronAPI.resizeWindow(1024, 768);
  }
  initApp();
}

document.getElementById('enter-btn').onclick = skipSplash;
window.addEventListener('keydown', skipSplash);
document.getElementById('splash').onclick = skipSplash;

runSplash();

async function initApp() {
  if (!window.electronAPI) {
    document.getElementById('status-text').innerText = 'ERROR: MISSING IPC BRIDGE';
    return;
  }
  const savedConfig = await window.electronAPI.loadConfig();
  if (savedConfig) {
    config = { ...config, ...savedConfig };
  }
  
  renderApp();
  loadProcesses();
}

const appDiv = document.querySelector('#app');

function renderApp() {
  appDiv.innerHTML = `
    <div class="header">
      <img src="/logo.png" alt="Logo" />
      <h1>SPIDER BOOSTER</h1>
    </div>
    
    <div class="mode-selector">
      <button class="mode-btn ${currentMode === 'booster' ? 'active' : ''}" data-mode="booster">BOOSTER (GPU+MAX)</button>
      <button class="mode-btn ${currentMode === 'performance' ? 'active' : ''}" data-mode="performance">PERFORMANCE</button>
      <button class="mode-btn ${currentMode === 'focus' ? 'active' : ''}" data-mode="focus">FOCUS</button>
    </div>
    
    <div class="content">
      <div class="col">
        <h2>TARGET APPS</h2>
        <div class="search-container">
          <span class="search-icon">🔍</span>
          <input type="text" id="search-target" class="search-bar" placeholder="Search apps..." value="${searchTarget}">
        </div>
        <ul class="process-list" id="target-list"></ul>
      </div>
      
      <div class="col">
        <h2>BACKGROUND PROCESSES</h2>
        <div class="search-container">
          <span class="search-icon">🔍</span>
          <input type="text" id="search-bg" class="search-bar" placeholder="Search processes..." value="${searchBg}">
        </div>
        <ul class="process-list" id="bg-list"></ul>
      </div>
    </div>
    
    <div class="execute-container">
      <button class="btn-boost" id="activate-btn">EXECUTE OVERRIDE</button>
      <button class="btn-stop" id="stop-btn">STOP OVERRIDE</button>
    </div>
    
    <div class="status-bar" id="status-text">
      SYSTEM STANDBY.
    </div>
    <div class="developer-credit">DEVELOPER: PROBS</div>
  `;

  document.getElementById('search-target').onkeyup = (e) => {
    searchTarget = e.target.value.toLowerCase();
    renderLists();
  };
  document.getElementById('search-bg').onkeyup = (e) => {
    searchBg = e.target.value.toLowerCase();
    renderLists();
  };

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.onclick = () => {
      currentMode = btn.getAttribute('data-mode');
      renderApp();
      renderLists();
    };
  });

  document.getElementById('activate-btn').onclick = executeOverride;
  document.getElementById('stop-btn').onclick = stopOverride;
  renderLists();
}

async function loadProcesses() {
  if (!window.electronAPI) return;
  const procs = await window.electronAPI.getProcesses();
  procs.sort((a, b) => a.Name.localeCompare(b.Name));
  
  const unique = [];
  const names = new Set();
  for (const p of procs) {
    if (!names.has(p.Name)) {
      unique.push(p);
      names.add(p.Name);
    }
  }
  allProcesses = unique;
  processes = unique;
  if(document.getElementById('target-list')) renderLists();
}

function renderLists() {
  const targetList = document.getElementById('target-list');
  const bgList = document.getElementById('bg-list');
  if(!targetList || !bgList) return;

  targetList.innerHTML = '';
  bgList.innerHTML = '';
  
  const state = config[currentMode];

  processes.forEach(p => {
    const isTarget = state.targets.includes(p.Name);
    const isWhite = state.whitelist.includes(p.Name.toLowerCase());
    
    if (p.Name.toLowerCase().includes(searchTarget)) {
      const tLi = document.createElement('li');
      tLi.className = `process-item ${isTarget ? 'active-item' : ''}`;
      tLi.innerHTML = `
        <img class="process-icon" data-path="${p.Path || ''}" src="" />
        <span class="process-name">${p.Name}</span>
        <button class="small-btn target-btn ${isTarget ? 'selected' : ''}">
          ${isTarget ? '✓' : ''}
        </button>
      `;
      tLi.querySelector('button').onclick = async () => {
        if (isTarget) {
          state.targets = state.targets.filter(t => t !== p.Name);
        } else {
          state.targets.push(p.Name);
        }
        await window.electronAPI.saveConfig(config);
        renderLists();
      };
      targetList.appendChild(tLi);
    }
    
    if (p.Name.toLowerCase().includes(searchBg)) {
      const bLi = document.createElement('li');
      bLi.className = 'process-item';
      bLi.innerHTML = `
        <img class="process-icon" data-path="${p.Path || ''}" src="" />
        <span class="process-name">${p.Name}</span>
        <button class="small-btn action-btn ${isWhite ? 'safe' : ''}">
          ${isWhite ? 'SAFE' : 'KILL'}
        </button>
      `;
      bLi.querySelector('button').onclick = async () => {
        const lower = p.Name.toLowerCase();
        if (isWhite) {
          state.whitelist = state.whitelist.filter(w => w !== lower);
        } else {
          state.whitelist.push(lower);
        }
        await window.electronAPI.saveConfig(config);
        renderLists();
      };
      bgList.appendChild(bLi);
    }
  });

  // Fetch icons asynchronously
  document.querySelectorAll('.process-icon').forEach(async (img) => {
    const path = img.getAttribute('data-path');
    if (path && window.electronAPI) {
      const dataUrl = await window.electronAPI.getIcon(path);
      if (dataUrl) {
        img.src = dataUrl;
        img.style.display = 'block';
      }
    }
  });
}

async function executeOverride() {
  const state = config[currentMode];
  document.getElementById('status-text').innerText = 'EXECUTING OVERRIDE SEQUENCE...';
  
  if (currentMode === 'booster') {
    for (const targetName of state.targets) {
      const targetProc = processes.find(p => p.Name === targetName);
      if (targetProc) {
        await window.electronAPI.setPriority(targetProc.Name, 'High');
        if (targetProc.Path) await window.electronAPI.forceGpu(targetProc.Path);
      }
    }
    await window.electronAPI.setPower('performance');
  } 
  else if (currentMode === 'performance') {
    for (const targetName of state.targets) {
      await window.electronAPI.setPriority(targetName, 'AboveNormal');
    }
    await window.electronAPI.setPower('performance');
  } 
  else if (currentMode === 'focus') {
    await window.electronAPI.setDnd(true);
    await window.electronAPI.setPower('saver');
  }

  // Kill ALL unwanted apps AND background services (not just the visible GUI list)
  let allRunning = processes;
  try {
    if (window.electronAPI.getAllProcesses) {
      allRunning = await window.electronAPI.getAllProcesses();
    }
  } catch (e) {
    console.error('getAllProcesses failed, falling back to visible list:', e);
  }
  const targetNamesLower = state.targets.map(t => t.toLowerCase());
  const safeNamesLower = state.whitelist.map(w => w.toLowerCase());
  let killed = 0;
  for (const p of allRunning) {
    const pNameLower = p.Name.toLowerCase();
    if (!targetNamesLower.includes(pNameLower) && !safeNamesLower.includes(pNameLower)) {
      try {
        const res = await window.electronAPI.killProcessByName(p.Name);
        if (res && res.success) killed++;
      } catch (e) {
        // ignore unkillable/protected process
      }
    }
  }

  document.getElementById('status-text').innerHTML = `<span style="color:var(--pink)">OVERRIDE COMPLETE. ${killed} PROCESSES TERMINATED.</span>`;
  setTimeout(loadProcesses, 3000);
}

async function stopOverride() {
  document.getElementById('status-text').innerText = 'RESTORING SYSTEM DEFAULTS...';
  
  // 1. Revert Power Plan to Balanced
  await window.electronAPI.setPower('balanced');
  
  // 2. Revert Do Not Disturb
  await window.electronAPI.setDnd(false);
  
  // 3. Reset Priorities to Normal
  const state = config[currentMode];
  for (const targetName of state.targets) {
    await window.electronAPI.setPriority(targetName, 'Normal');
  }
  
  document.getElementById('status-text').innerHTML = `<span style="color:var(--text-main)">SYSTEM NORMALIZED. OVERRIDE STOPPED.</span>`;
}
