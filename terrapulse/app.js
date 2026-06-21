// TerraPulse Application Logic & State Controller

import { EMISSION_COEFFICIENTS, QUESTS, UPGRADES, GLOBAL_CONSTANTS } from './data.js';
import { BiosphereEngine } from './biosphere.js';

class TerraPulseApp {
  constructor() {
    this.engine = null;
    
    // Default Application State
    this.state = {
      points: 150, // starting green credits
      unlockedUpgrades: [],
      activeQuests: [],
      completedQuests: [],
      ledger: [
        {
          id: 'baseline-allowance',
          name: 'Paris Agreement Daily Target',
          amount: 5.0,
          type: 'allowance',
          category: 'energy',
          icon: '🌍',
          date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        },
        {
          id: 'init-car-commute',
          name: 'Car Commute to Office (Petrol)',
          amount: 3.6,
          type: 'expense',
          category: 'transport',
          icon: '🚗',
          date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        },
        {
          id: 'init-avg-meal',
          name: 'Meat Burger Lunch',
          amount: 2.2,
          type: 'expense',
          category: 'food',
          icon: '🍽️',
          date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        }
      ]
    };
    
    this.init();
  }
  
  init() {
    // Load local storage if available
    const savedState = localStorage.getItem('terrapulse_state');
    if (savedState) {
      try {
        this.state = JSON.parse(savedState);
      } catch (e) {
        console.error("Could not parse saved state, starting fresh", e);
      }
    }
    
    // Instantiate Biosphere Engine
    this.engine = new BiosphereEngine('biosphere-canvas');
    
    // DOM bindings
    this.bindEvents();
    
    // Initial Render
    this.recalculate();
    this.renderAll();
  }
  
  saveState() {
    localStorage.setItem('terrapulse_state', JSON.stringify(this.state));
  }
  
  bindEvents() {
    // Navigation Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        document.getElementById(`${targetTab}-tab`).classList.add('active');
      });
    });
    
    // Form Toggle (Add Ledger Entry)
    const btnOpenForm = document.getElementById('btn-open-form');
    const formPanel = document.getElementById('ledger-form-panel');
    const btnCancelForm = document.getElementById('btn-cancel-form');
    
    if (btnOpenForm && formPanel) {
      btnOpenForm.addEventListener('click', () => {
        formPanel.classList.add('active');
        btnOpenForm.style.display = 'none';
      });
    }
    
    if (btnCancelForm && formPanel && btnOpenForm) {
      btnCancelForm.addEventListener('click', () => {
        formPanel.classList.remove('active');
        btnOpenForm.style.display = 'flex';
        document.getElementById('ledger-form').reset();
      });
    }
    
    // Custom Ledger Form Submit
    const ledgerForm = document.getElementById('ledger-form');
    if (ledgerForm) {
      ledgerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const category = document.getElementById('log-category').value;
        const subcategory = document.getElementById('log-subcategory').value;
        const inputQuantity = parseFloat(document.getElementById('log-quantity').value);
        
        if (isNaN(inputQuantity) || inputQuantity <= 0) return;
        
        const subData = EMISSION_COEFFICIENTS[category][subcategory];
        const calculatedCO2 = parseFloat((subData.factor * inputQuantity).toFixed(2));
        
        this.addLedgerEntry(
          `${subData.name} (${inputQuantity} ${subData.unit})`,
          calculatedCO2,
          'expense',
          category,
          subData.icon
        );
        
        // Reset form
        ledgerForm.reset();
        formPanel.classList.remove('active');
        if (btnOpenForm) btnOpenForm.style.display = 'flex';
      });
      
      // Dynamic dropdown binding
      const categorySelect = document.getElementById('log-category');
      const subcategorySelect = document.getElementById('log-subcategory');
      const quantityUnit = document.getElementById('quantity-unit');
      
      if (categorySelect && subcategorySelect && quantityUnit) {
        categorySelect.addEventListener('change', () => {
          const category = categorySelect.value;
          subcategorySelect.innerHTML = '';
          
          const options = EMISSION_COEFFICIENTS[category];
          let firstUnit = '';
          
          Object.keys(options).forEach((key, index) => {
            const opt = options[key];
            const optionEl = document.createElement('option');
            optionEl.value = key;
            optionEl.textContent = `${opt.icon} ${opt.name}`;
            subcategorySelect.appendChild(optionEl);
            if (index === 0) firstUnit = opt.unit;
          });
          
          quantityUnit.textContent = firstUnit;
        });
      }
    }
    
    // Interactive Presets Buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-category');
        const sub = btn.getAttribute('data-sub');
        const quantity = parseFloat(btn.getAttribute('data-quantity'));
        
        const subData = EMISSION_COEFFICIENTS[cat][sub];
        const calculatedCO2 = parseFloat((subData.factor * quantity).toFixed(2));
        
        this.addLedgerEntry(
          `${subData.name} (${quantity} ${subData.unit})`,
          calculatedCO2,
          'expense',
          cat,
          subData.icon
        );
        
        this.showFloatingText(btn, `+${calculatedCO2} kg CO2e`, 'var(--danger)');
      });
    });
    
    // Simulator Global Scaling Slider
    const simSlider = document.getElementById('sim-global-scale');
    if (simSlider) {
      simSlider.addEventListener('input', () => {
        this.renderSimulatorProjections();
      });
    }
    
    // Manual Biosphere Controls (Rotation)
    const btnRotLeft = document.getElementById('btn-rot-left');
    const btnRotRight = document.getElementById('btn-rot-right');
    
    if (btnRotLeft) {
      btnRotLeft.addEventListener('click', () => {
        this.engine.rotation -= 0.5;
      });
    }
    if (btnRotRight) {
      btnRotRight.addEventListener('click', () => {
        this.engine.rotation += 0.5;
      });
    }
  }
  
  showFloatingText(element, text, color) {
    const rect = element.getBoundingClientRect();
    const floating = document.createElement('div');
    floating.className = 'floating-text';
    floating.textContent = text;
    floating.style.color = color;
    floating.style.left = `${rect.left + rect.width / 2}px`;
    floating.style.top = `${rect.top}px`;
    
    document.body.appendChild(floating);
    
    setTimeout(() => {
      floating.remove();
    }, 1500);
  }
  
  addLedgerEntry(name, amount, type, category, icon) {
    const entry = {
      id: 'entry-' + Date.now(),
      name,
      amount,
      type,
      category,
      icon,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    };
    
    this.state.ledger.unshift(entry);
    this.saveState();
    this.recalculate();
    this.renderAll();
  }
  
  deleteLedgerEntry(id) {
    // Do not allow deleting the baseline target
    if (id === 'baseline-allowance') return;
    
    this.state.ledger = this.state.ledger.filter(entry => entry.id !== id);
    this.saveState();
    this.recalculate();
    this.renderAll();
  }
  
  toggleQuest(questId) {
    const quest = QUESTS.find(q => q.id === questId);
    if (!quest) return;
    
    const isActive = this.state.activeQuests.includes(questId);
    
    if (isActive) {
      // Complete Quest
      this.state.activeQuests = this.state.activeQuests.filter(id => id !== questId);
      this.state.completedQuests.push(questId);
      this.state.points += quest.credits;
      
      // Log negative carbon entry (offset income)
      this.addLedgerEntry(
        `Quest Completed: ${quest.title}`,
        quest.offset,
        'income',
        quest.category,
        '🌱'
      );
      
      this.saveState();
      this.recalculate();
      this.renderAll();
      
      // Highlight points badge briefly
      const ptsBadge = document.querySelector('.points-badge');
      if (ptsBadge) {
        ptsBadge.classList.add('active-glow');
        setTimeout(() => ptsBadge.classList.remove('active-glow'), 2000);
      }
    } else {
      // Activate Quest
      this.state.activeQuests.push(questId);
      this.saveState();
      this.renderQuests();
    }
  }
  
  purchaseUpgrade(upgradeId) {
    const upgrade = UPGRADES.find(u => u.id === upgradeId);
    if (!upgrade || this.state.points < upgrade.cost) return;
    
    this.state.points -= upgrade.cost;
    this.state.unlockedUpgrades.push(upgradeId);
    
    // Log offset upgrade
    this.addLedgerEntry(
      `Installed: ${upgrade.name}`,
      upgrade.dailyReduction,
      'income',
      'energy',
      '🛠️'
    );
    
    this.saveState();
    this.recalculate();
    this.renderAll();
  }
  
  recalculate() {
    // 1. Calculate Ledger Sums
    let totalEmissions = 0;
    let totalOffsets = 0;
    
    this.state.ledger.forEach(entry => {
      if (entry.type === 'expense') {
        totalEmissions += entry.amount;
      } else if (entry.type === 'income') {
        totalOffsets += entry.amount;
      }
    });
    
    // Net Footprint = Total Expenses - Offsets
    const netFootprint = parseFloat(Math.max(0, totalEmissions - totalOffsets).toFixed(2));
    
    // 2. Health Calculation: 100 - excess * multiplier
    const target = GLOBAL_CONSTANTS.PARIS_DAILY_TARGET;
    const excess = netFootprint - target;
    let health = 100;
    
    if (excess > 0) {
      // 10kg excess drops health by 80 points
      health = Math.max(5, Math.round(100 - (excess * 8)));
    } else {
      // Under target = perfect 100% or very close
      health = Math.min(100, Math.round(100 - (excess * 2))); // e.g. -2kg adds bonus
    }
    
    // Update local variables
    this.metrics = {
      totalEmissions: parseFloat(totalEmissions.toFixed(2)),
      totalOffsets: parseFloat(totalOffsets.toFixed(2)),
      netFootprint,
      health
    };
    
    // Update Biosphere canvas engine state
    if (this.engine) {
      this.engine.updateState(health, this.state.unlockedUpgrades);
    }
  }
  
  renderAll() {
    this.renderHeader();
    this.renderLedger();
    this.renderQuests();
    this.renderUpgrades();
    this.renderAnalytics();
    this.renderSimulatorProjections();
  }
  
  renderHeader() {
    const valEl = document.getElementById('header-carbon-val');
    const healthEl = document.getElementById('header-health-val');
    const dotEl = document.getElementById('header-status-dot');
    
    if (valEl) {
      valEl.textContent = `${this.metrics.netFootprint} kg`;
      // Warn user if over baseline allowance
      if (this.metrics.netFootprint > GLOBAL_CONSTANTS.PARIS_DAILY_TARGET) {
        valEl.style.color = 'var(--danger)';
      } else {
        valEl.style.color = 'var(--accent-green)';
      }
    }
    
    if (healthEl) {
      healthEl.textContent = `${this.metrics.health}%`;
    }
    
    if (dotEl) {
      dotEl.className = 'indicator-dot';
      if (this.metrics.health >= 80) {
        dotEl.classList.add('dot-green');
      } else if (this.metrics.health >= 45) {
        dotEl.classList.add('dot-warning');
      } else {
        dotEl.classList.add('dot-danger');
      }
    }
    
    // Overlay metrics inside Canvas viewport
    const ovHealth = document.getElementById('overlay-health-pct');
    const ovPoints = document.getElementById('overlay-points-val');
    
    if (ovHealth) ovHealth.textContent = `${this.metrics.health}%`;
    if (ovPoints) ovPoints.textContent = this.state.points;
    
    // Update simple gauge bars
    this.updateStatusMeters();
  }
  
  updateStatusMeters() {
    const smogMeter = document.getElementById('meter-smog');
    const tempMeter = document.getElementById('meter-temp');
    const bioMeter = document.getElementById('meter-biodiversity');
    const waterMeter = document.getElementById('meter-water');
    
    const health = this.metrics.health;
    
    if (smogMeter) {
      const smogPct = Math.round(100 - health);
      smogMeter.style.width = `${smogPct}%`;
      smogMeter.className = `meter-bar ${smogPct > 60 ? 'bg-rose' : smogPct > 30 ? 'bg-cyan' : 'bg-emerald'}`;
    }
    
    if (tempMeter) {
      // Map health 0-100 to temperature rise 1.1C - 4.2C
      const tempRise = 1.1 + ((100 - health) / 100) * 3.1;
      const progress = Math.min(100, Math.round(((tempRise - 1.1) / 3.1) * 100));
      tempMeter.style.width = `${progress}%`;
      tempMeter.className = `meter-bar ${tempRise > 3.0 ? 'bg-rose' : tempRise > 2.0 ? 'bg-cyan' : 'bg-emerald'}`;
      
      const tempLabel = tempMeter.parentElement.previousElementSibling;
      if (tempLabel) tempLabel.textContent = `TEMP (+${tempRise.toFixed(1)}°C)`;
    }
    
    if (bioMeter) {
      // Boosted by Afforestation upgrades
      const forestCount = this.state.unlockedUpgrades.filter(id => id === 'mini_forest').length;
      const bioPct = Math.min(100, Math.round(health * 0.8 + forestCount * 20));
      bioMeter.style.width = `${bioPct}%`;
      bioMeter.className = `meter-bar ${bioPct < 40 ? 'bg-rose' : bioPct < 75 ? 'bg-cyan' : 'bg-emerald'}`;
    }
    
    if (waterMeter) {
      const waterCount = this.state.unlockedUpgrades.filter(id => id === 'water_restoration').length;
      const waterPct = Math.min(100, Math.round(health * 0.75 + waterCount * 25));
      waterMeter.style.width = `${waterPct}%`;
      waterMeter.className = `meter-bar ${waterPct < 40 ? 'bg-rose' : waterPct < 75 ? 'bg-cyan' : 'bg-emerald'}`;
    }
  }
  
  renderLedger() {
    const listContainer = document.getElementById('ledger-list-items');
    const summaryEmissions = document.getElementById('sum-emissions');
    const summaryOffsets = document.getElementById('sum-offsets');
    const summaryNet = document.getElementById('sum-net');
    
    if (summaryEmissions) summaryEmissions.textContent = `${this.metrics.totalEmissions} kg`;
    if (summaryOffsets) summaryOffsets.textContent = `${this.metrics.totalOffsets} kg`;
    if (summaryNet) {
      summaryNet.textContent = `${this.metrics.netFootprint} kg`;
      summaryNet.className = `summary-val ${this.metrics.netFootprint > GLOBAL_CONSTANTS.PARIS_DAILY_TARGET ? 'text-red' : 'text-green'}`;
    }
    
    if (!listContainer) return;
    listContainer.innerHTML = '';
    
    // Filter out baseline allowance from rendering to keep ledger clean and actionable,
    // or keep it but styled differently. Let's keep it as an anchor.
    if (this.state.ledger.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📄</div>
          <p>Your ledger is empty. Add a trip or meal to begin.</p>
        </div>
      `;
      return;
    }
    
    this.state.ledger.forEach(entry => {
      const row = document.createElement('div');
      row.className = 'ledger-row';
      
      const isExpense = entry.type === 'expense';
      const isAllowance = entry.type === 'allowance';
      
      let amountClass = 'row-amount';
      let amountSign = '';
      if (isExpense) {
        amountClass += ' expense';
        amountSign = '+';
      } else if (isAllowance) {
        amountClass += ' allowance text-teal';
        amountSign = '';
      } else {
        amountClass += ' income';
        amountSign = '-';
      }
      
      row.innerHTML = `
        <div class="row-left">
          <div class="row-icon">${entry.icon || '🌍'}</div>
          <div class="row-info">
            <span class="row-name">${entry.name}</span>
            <span class="row-date">${entry.date}</span>
          </div>
        </div>
        <div class="row-right">
          <span class="${amountClass}">${amountSign}${entry.amount} kg</span>
          ${isAllowance ? '' : `<button class="btn-delete" data-id="${entry.id}">✕</button>`}
        </div>
      `;
      
      // Bind delete button
      if (!isAllowance) {
        row.querySelector('.btn-delete').addEventListener('click', () => {
          this.deleteLedgerEntry(entry.id);
        });
      }
      
      listContainer.appendChild(row);
    });
  }
  
  renderQuests() {
    const questContainer = document.getElementById('quests-list-container');
    if (!questContainer) return;
    questContainer.innerHTML = '';
    
    QUESTS.forEach(quest => {
      const isActive = this.state.activeQuests.includes(quest.id);
      const isCompleted = this.state.completedQuests.includes(quest.id);
      
      const card = document.createElement('div');
      card.className = 'quest-card';
      
      let actionBtnText = 'Accept Challenge';
      let actionBtnClass = 'btn-quest-action';
      
      if (isCompleted) {
        actionBtnText = 'Completed ✓';
        actionBtnClass += ' completed';
      } else if (isActive) {
        actionBtnText = 'Claim Reward';
        actionBtnClass += ' active';
      }
      
      card.innerHTML = `
        <div class="quest-left">
          <div class="quest-avatar">${quest.icon}</div>
          <div class="quest-details">
            <div class="quest-title-row">
              <span class="quest-title">${quest.title}</span>
              <span class="quest-badge qb-${quest.category}">${quest.category}</span>
            </div>
            <p class="quest-description">${quest.description}</p>
            <div class="quest-rewards">
              <span class="reward-item reward-credits">💎 +${quest.credits} credits</span>
              <span class="reward-item reward-offset">🌱 -${quest.offset} kg CO2e</span>
            </div>
          </div>
        </div>
        <button class="${actionBtnClass}" data-id="${quest.id}">${actionBtnText}</button>
      `;
      
      // Hook action button
      if (!isCompleted) {
        card.querySelector('.btn-quest-action').addEventListener('click', (e) => {
          this.toggleQuest(quest.id);
          this.showFloatingText(e.target, isActive ? `Completed!` : `Quest Active!`, 'var(--accent-green)');
        });
      }
      
      questContainer.appendChild(card);
    });
  }
  
  renderUpgrades() {
    const upgradesContainer = document.getElementById('upgrades-grid-container');
    if (!upgradesContainer) return;
    upgradesContainer.innerHTML = '';
    
    UPGRADES.forEach(upgrade => {
      const isOwned = this.state.unlockedUpgrades.includes(upgrade.id);
      
      const card = document.createElement('div');
      card.className = 'upgrade-card';
      
      const canAfford = this.state.points >= upgrade.cost;
      const buyDisabled = isOwned ? 'disabled' : (canAfford ? '' : 'disabled');
      const buyText = isOwned ? 'Installed ✓' : `Install (${upgrade.cost} pts)`;
      
      card.innerHTML = `
        <div class="upgrade-header">
          <div class="upgrade-icon">${upgrade.icon}</div>
          <div class="upgrade-name-col">
            <span class="upgrade-name">${upgrade.name}</span>
          </div>
        </div>
        <p class="upgrade-desc">${upgrade.description}</p>
        <div class="upgrade-footer">
          <span class="upgrade-impact">Offset: -${upgrade.dailyReduction} kg/day</span>
          <button class="btn-buy" ${buyDisabled} data-id="${upgrade.id}">
            ${isOwned ? '✓ Installed' : `💎 ${upgrade.cost} pts`}
          </button>
        </div>
      `;
      
      if (!isOwned && canAfford) {
        card.querySelector('.btn-buy').addEventListener('click', (e) => {
          this.purchaseUpgrade(upgrade.id);
          this.showFloatingText(e.target, `Installed!`, 'var(--accent-teal)');
        });
      }
      
      upgradesContainer.appendChild(card);
    });
  }
  
  renderAnalytics() {
    // Compute category summaries
    const categoryTotals = {
      transport: 0,
      food: 0,
      energy: 0,
      consumption: 0
    };
    
    this.state.ledger.forEach(entry => {
      if (entry.type === 'expense' && categoryTotals[entry.category] !== undefined) {
        categoryTotals[entry.category] += entry.amount;
      }
    });
    
    const maxVal = Math.max(1, ...Object.values(categoryTotals));
    
    // Render Bar Chart heights and values
    Object.keys(categoryTotals).forEach(cat => {
      const fillEl = document.getElementById(`bar-${cat}-fill`);
      const labelEl = document.getElementById(`bar-${cat}-label`);
      
      if (fillEl) {
        const heightPct = Math.max(5, Math.round((categoryTotals[cat] / maxVal) * 100));
        fillEl.style.height = `${heightPct}%`;
        fillEl.setAttribute('data-val', `${categoryTotals[cat].toFixed(1)} kg`);
      }
    });
    
    // Draw SVG Donut Chart dynamically
    const totalEmissions = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    const svgCircle = document.getElementById('donut-stroke-circle');
    const donutPctLabel = document.getElementById('donut-pct-val');
    
    if (donutPctLabel) {
      donutPctLabel.textContent = `${totalEmissions.toFixed(1)}`;
    }
    
    if (svgCircle) {
      // Circle circumference for R=45 is 2 * PI * 45 = ~282.74
      const circumference = 282.74;
      const targetAllowance = GLOBAL_CONSTANTS.PARIS_DAILY_TARGET;
      
      // Calculate fraction of standard Paris Agreement Target used
      const targetRatio = Math.min(2.0, totalEmissions / targetAllowance); // cap at 200%
      const dashOffset = circumference - (circumference * Math.min(1, targetRatio));
      
      svgCircle.style.strokeDasharray = `${circumference}`;
      svgCircle.style.strokeDashoffset = `${dashOffset}`;
      
      // Shift stroke color to red if exceeding target
      if (totalEmissions > targetAllowance) {
        svgCircle.style.stroke = 'var(--danger)';
      } else {
        svgCircle.style.stroke = 'var(--accent-green)';
      }
    }
  }
  
  renderSimulatorProjections() {
    const slider = document.getElementById('sim-global-scale');
    if (!slider) return;
    
    // Global Population Factor (slider value, representing % of population living like user)
    const popScaleFactor = parseFloat(slider.value) / 100.0;
    
    // Calculate User Daily Output
    const userDaily = this.metrics.netFootprint;
    const globalBaseline = GLOBAL_CONSTANTS.GLOBAL_DAILY_AVG; // 13.0 kg
    
    // Projected daily global emissions per capita if user lifestyle scales up
    // We mix global average with user average based on population scale factor
    const projectionCapita = globalBaseline + (userDaily - globalBaseline) * popScaleFactor;
    
    // Compute total yearly gigatons of CO2 for 8 billion people
    // 8B people * E kg * 365 days / 10^12 kg = Gigatons
    const gigatons = parseFloat(((8.0e9 * projectionCapita * 365) / 1e12).toFixed(1));
    
    // Standard baseline gigatons (approx 38 Gt/year)
    const baseGt = 38.0;
    const ratio = gigatons / baseGt;
    
    // Math mappings for 2050 climatic indicators
    const tempRiseVal = parseFloat((1.1 + (ratio - 0.5) * 1.8).toFixed(2));
    const seaRiseVal = parseFloat((0.15 + (ratio - 0.5) * 0.45).toFixed(2));
    const weatherFreqVal = parseFloat((1.0 + (ratio - 0.5) * 1.5).toFixed(1));
    
    // Update UI elements
    const gtEl = document.getElementById('sim-gt-value');
    const scaleLabel = document.getElementById('sim-scale-label-val');
    
    const outTemp = document.getElementById('out-temp');
    const outSea = document.getElementById('out-sea');
    const outWeather = document.getElementById('out-weather');
    
    if (scaleLabel) {
      scaleLabel.textContent = `${slider.value}%`;
    }
    
    if (gtEl) {
      gtEl.textContent = `${gigatons} Gt/yr`;
      if (gigatons > baseGt) {
        gtEl.style.color = 'var(--danger)';
      } else {
        gtEl.style.color = 'var(--accent-green)';
      }
    }
    
    if (outTemp) {
      outTemp.textContent = `+${tempRiseVal.toFixed(1)}°C`;
      outTemp.className = `sim-val ${tempRiseVal > 3.0 ? 'danger' : tempRiseVal > 1.8 ? 'warning' : 'text-green'}`;
    }
    
    if (outSea) {
      outSea.textContent = `+${seaRiseVal.toFixed(2)}m`;
      outSea.className = `sim-val ${seaRiseVal > 0.6 ? 'danger' : seaRiseVal > 0.3 ? 'warning' : 'text-green'}`;
    }
    
    if (outWeather) {
      outWeather.textContent = `${weatherFreqVal.toFixed(1)}x`;
      outWeather.className = `sim-val ${weatherFreqVal > 2.5 ? 'danger' : weatherFreqVal > 1.5 ? 'warning' : 'text-green'}`;
    }
  }
}

// Instantiate App once DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  window.appController = new TerraPulseApp();
});
