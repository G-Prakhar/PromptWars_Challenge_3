// TerraPulse Biosphere Rendering Engine
// Procedural Canvas-based 3D-like rotating globe that reflects carbon levels

export class BiosphereEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    // Engine State
    this.health = 80; // 0 to 100
    this.rotation = 0; // longitude rotation in radians
    this.rotationSpeed = 0.005; // speed of auto-rotation
    this.isDragging = false;
    this.lastMouseX = 0;
    this.windBladeAngle = 0;
    
    // Particle system (smog/oxygen particles)
    this.particles = [];
    this.maxParticles = 40;
    
    // Upgrades unlocked
    this.unlockedUpgrades = [];
    
    // Procedural Landmass Nodes (latitude, longitude, size)
    this.landmasses = [
      // Continent A
      { lat: 0.1, lon: 0.2, size: 0.35 },
      { lat: 0.2, lon: 0.5, size: 0.30 },
      { lat: -0.1, lon: 0.3, size: 0.40 },
      { lat: -0.3, lon: 0.4, size: 0.25 },
      // Continent B
      { lat: 0.4, lon: 2.2, size: 0.38 },
      { lat: 0.3, lon: 2.5, size: 0.32 },
      { lat: 0.5, lon: 1.9, size: 0.28 },
      // Continent C
      { lat: -0.4, lon: 4.0, size: 0.35 },
      { lat: -0.2, lon: 4.4, size: 0.42 },
      { lat: -0.5, lon: 4.6, size: 0.28 },
      // Polar ice caps
      { lat: 1.3, lon: 0.0, size: 0.5, isIce: true },
      { lat: -1.3, lon: 0.0, size: 0.45, isIce: true },
      // Small islands
      { lat: 0.1, lon: 1.2, size: 0.12 },
      { lat: -0.2, lon: 5.7, size: 0.15 },
      { lat: 0.6, lon: 3.5, size: 0.10 },
      { lat: -0.6, lon: 2.8, size: 0.18 }
    ];
    
    // Preset coordinates for Upgrades on the globe (lat, lon, heightOffset)
    this.upgradeSites = {
      mini_forest: [
        { lat: 0.15, lon: 0.35, icon: '🌲' },
        { lat: -0.1, lon: 0.45, icon: '🌲' },
        { lat: 0.35, lon: 2.3, icon: '🌳' },
        { lat: -0.35, lon: 4.2, icon: '🌲' }
      ],
      solar_panel: [
        { lat: 0.25, lon: 0.5, icon: '☀️' },
        { lat: 0.45, lon: 2.5, icon: '☀️' }
      ],
      wind_turbine: [
        { lat: 0.5, lon: 1.9, isTurbine: true },
        { lat: -0.2, lon: 4.4, isTurbine: true }
      ],
      water_restoration: [
        { lat: 0.0, lon: 1.2, icon: '🪷' },
        { lat: -0.15, lon: 2.9, icon: '🪷' }
      ],
      bike_lanes: [
        { lat: -0.05, lon: 0.3, icon: '🚲' },
        { lat: 0.3, lon: 2.1, icon: '🚲' }
      ]
    };
    
    this.init();
  }
  
  init() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    // Mouse Drag Listeners for Interactive Rotation
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.lastMouseX = e.clientX;
    });
    
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const deltaX = e.clientX - this.lastMouseX;
      this.rotation += deltaX * 0.007; // rotate based on drag
      this.lastMouseX = e.clientX;
    });
    
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
    
    // Touch support
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouseX = e.touches[0].clientX;
      }
    });
    
    this.canvas.addEventListener('touchmove', (e) => {
      if (!this.isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - this.lastMouseX;
      this.rotation += deltaX * 0.007;
      this.lastMouseX = e.touches[0].clientX;
    });
    
    this.canvas.addEventListener('touchend', () => {
      this.isDragging = false;
    });
    
    // Populate initial particles
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.createParticle(true));
    }
    
    // Start Animation loop
    this.animate();
  }
  
  resizeCanvas() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }
  
  createParticle(randomStart = false) {
    const angle = Math.random() * Math.PI * 2;
    const distanceFactor = 1.05 + Math.random() * 0.25; // slightly outer ring
    return {
      angle: angle,
      speed: (0.001 + Math.random() * 0.003) * (Math.random() > 0.5 ? 1 : -1),
      radius: distanceFactor,
      size: 1 + Math.random() * 3,
      alpha: 0.1 + Math.random() * 0.5,
      pulse: Math.random() * 0.1
    };
  }
  
  updateState(health, unlockedUpgrades) {
    this.health = health;
    this.unlockedUpgrades = unlockedUpgrades;
  }
  
  // Interpolates between two hex/rgb colors based on factor [0, 1]
  interpolateColor(color1, color2, factor) {
    const c1 = this.parseColor(color1);
    const c2 = this.parseColor(color2);
    
    const r = Math.round(c1.r + (c2.r - c1.r) * factor);
    const g = Math.round(c1.g + (c2.g - c1.g) * factor);
    const b = Math.round(c1.b + (c2.b - c1.b) * factor);
    
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  parseColor(color) {
    // Basic parser for hex colors
    if (color.startsWith('#')) {
      const hex = color.substring(1);
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return { r, g, b };
    }
    // Default fallback
    return { r: 0, g: 0, b: 0 };
  }
  
  animate() {
    if (!this.isDragging) {
      this.rotation += this.rotationSpeed;
    }
    this.windBladeAngle += 0.08;
    
    this.render();
    requestAnimationFrame(() => this.animate());
  }
  
  render() {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) * 0.32; // planet radius
    
    const healthFactor = this.health / 100;
    
    // Dynamic Colors based on Health
    const healthyOcean = '#1e3a8a'; // Rich indigo blue
    const unhealthyOcean = '#2b2a26'; // Ash brown
    const oceanColor = this.interpolateColor(unhealthyOcean, healthyOcean, healthFactor);
    
    const healthyLand = '#10b981'; // Emerald
    const unhealthyLand = '#a16207'; // Dry brown/yellow
    const landColor = this.interpolateColor(unhealthyLand, healthyLand, healthFactor);
    
    const iceColor = '#f1f5f9';
    
    // Draw Atmosphere Outer Glow
    const glowRad = r * 1.35;
    const glowGrad = ctx.createRadialGradient(cx, cy, r * 0.95, cx, cy, glowRad);
    if (healthFactor > 0.6) {
      glowGrad.addColorStop(0, 'rgba(6, 182, 212, 0.15)'); // Cyan inner glow
      glowGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.08)'); // Green outer glow
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      glowGrad.addColorStop(0, 'rgba(239, 68, 68, 0.12)'); // Red inner glow
      glowGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.06)'); // Amber outer glow
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.beginPath();
    ctx.arc(cx, cy, glowRad, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();
    
    // Draw Planet Base (Ocean)
    const oceanGrad = ctx.createRadialGradient(cx - r*0.3, cy - r*0.3, r * 0.1, cx, cy, r);
    oceanGrad.addColorStop(0, oceanColor);
    oceanGrad.addColorStop(1, '#020617'); // Dark shadowed edge
    
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = oceanGrad;
    ctx.shadowBlur = 30;
    ctx.shadowColor = healthFactor > 0.6 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.15)';
    ctx.fill();
    ctx.shadowBlur = 0; // reset shadow
    
    // Clip drawing area to planet circle for continents
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    
    // Draw Continents (Landmasses)
    this.landmasses.forEach(land => {
      const adjLon = land.lon + this.rotation;
      const x3d = Math.cos(land.lat) * Math.sin(adjLon);
      const y3d = Math.sin(land.lat);
      const z3d = Math.cos(land.lat) * Math.cos(adjLon);
      
      if (z3d > -0.15) { // draw slightly wrapped edges
        const scale = (z3d + 1) / 2; // flat lighting scaling
        const X = cx + x3d * r;
        const Y = cy - y3d * r;
        const landR = land.size * r * scale;
        
        ctx.beginPath();
        ctx.arc(X, Y, Math.max(0, landR), 0, Math.PI * 2);
        
        if (land.isIce) {
          ctx.fillStyle = iceColor;
        } else {
          // Add slight color gradient to land
          const landGrad = ctx.createRadialGradient(X, Y, 0, X, Y, landR);
          landGrad.addColorStop(0, landColor);
          landGrad.addColorStop(1, this.interpolateColor('#090d16', landColor, 0.7));
          ctx.fillStyle = landGrad;
        }
        ctx.fill();
      }
    });
    
    // Render Active Upgrades on the Planet Surface
    this.unlockedUpgrades.forEach(upgradeId => {
      const sites = this.upgradeSites[upgradeId] || [];
      sites.forEach(site => {
        const adjLon = site.lon + this.rotation;
        const x3d = Math.cos(site.lat) * Math.sin(adjLon);
        const y3d = Math.sin(site.lat);
        const z3d = Math.cos(site.lat) * Math.cos(adjLon);
        
        if (z3d > 0.05) { // strictly on front half
          const X = cx + x3d * r;
          const Y = cy - y3d * r;
          const scale = z3d; // Orthographic depth scaling
          
          if (site.isTurbine) {
            // Draw Wind Turbine lines
            ctx.strokeStyle = `rgba(241, 245, 249, ${scale})`;
            ctx.lineWidth = Math.max(1, 2 * scale);
            const height = 22 * scale;
            
            // Pole
            ctx.beginPath();
            ctx.moveTo(X, Y);
            ctx.lineTo(X, Y - height);
            ctx.stroke();
            
            // Blades
            const bx = X;
            const by = Y - height;
            const bladeLen = 9 * scale;
            
            ctx.strokeStyle = `rgba(241, 245, 249, ${scale * 0.9})`;
            ctx.lineWidth = Math.max(0.7, 1.2 * scale);
            for (let i = 0; i < 3; i++) {
              const angle = this.windBladeAngle + (i * Math.PI * 2 / 3);
              ctx.beginPath();
              ctx.moveTo(bx, by);
              ctx.lineTo(bx + Math.cos(angle) * bladeLen, by + Math.sin(angle) * bladeLen);
              ctx.stroke();
            }
          } else {
            // Draw regular emoji billboards
            ctx.font = `${Math.round(14 * scale)}px var(--font-sans)`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            // Simple shadow for legibility
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillText(site.icon, X, Y + 1);
            ctx.fillStyle = `rgba(255, 255, 255, ${scale})`;
            ctx.fillText(site.icon, X, Y);
          }
        }
      });
    });
    
    // Draw 3D Shading Spherical Overlay
    const shadowGrad = ctx.createRadialGradient(cx - r*0.2, cy - r*0.2, r*0.4, cx, cy, r);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadowGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.25)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.85)'); // strong shadow near border
    
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = shadowGrad;
    ctx.fill();
    
    // Draw Smog Atmosphere Overlay (dependent on carbon index)
    const smogOpacity = Math.max(0, (1 - healthFactor) * 0.6);
    if (smogOpacity > 0.02) {
      const smogGrad = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r);
      smogGrad.addColorStop(0, `rgba(92, 85, 74, ${smogOpacity * 0.3})`);
      smogGrad.addColorStop(1, `rgba(60, 50, 40, ${smogOpacity})`);
      
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = smogGrad;
      ctx.fill();
    }
    
    ctx.restore(); // restore clipping path
    
    // Draw Atmosphere Edge Ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = healthFactor > 0.6 ? 'rgba(6, 182, 212, 0.3)' : 'rgba(239, 68, 68, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Render Atmospheric Floating Particles (oxygen/carbon particles)
    this.particles.forEach(p => {
      // Rotate particle angle
      p.angle += p.speed;
      
      const pDist = r * p.radius;
      const px = cx + Math.cos(p.angle) * pDist;
      const py = cy + Math.sin(p.angle) * pDist;
      
      // Depth calculation: fade/shrink particles when behind the planet
      // We can assume particles in the top hemisphere of depth (sin angle) are in front
      const isFront = Math.sin(p.angle + Math.PI/4) > 0;
      
      ctx.beginPath();
      ctx.arc(px, py, p.size * (isFront ? 1.0 : 0.5), 0, Math.PI * 2);
      
      if (healthFactor > 0.6) {
        // Healthy: Clean green/cyan air sparks
        ctx.fillStyle = `rgba(16, 185, 129, ${p.alpha * (isFront ? 1.0 : 0.3)})`;
      } else {
        // Unhealthy: Grey soot particles
        ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha * (isFront ? 1.0 : 0.2)})`;
      }
      ctx.fill();
    });
  }
}
