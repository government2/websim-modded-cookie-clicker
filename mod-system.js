export class ModSystem {
    constructor(game) {
        this.game = game;
        this.panel = document.getElementById('mod-panel');
        this.toggleBtn = document.getElementById('mod-panel-toggle');
        this.closeBtn = document.getElementById('close-mod-panel');
        this.cookieInput = document.getElementById('mod-set-cookies');
        this.cpsInput = document.getElementById('mod-set-cps');
        this.upgradesConfig = document.getElementById('mod-upgrades-config');
        
        this.grahamTrigger = "Graham's number";
    }

    init() {
        this.toggleBtn.addEventListener('click', () => this.panel.classList.toggle('hidden'));
        this.closeBtn.addEventListener('click', () => this.panel.classList.add('hidden'));

        this.cookieInput.addEventListener('input', (e) => {
            this.checkGraham(e.target.value);
            this.game.setCookies(e.target.value);
        });

        this.cpsInput.addEventListener('input', (e) => {
            this.checkGraham(e.target.value);
            this.game.setCps(e.target.value);
        });

        this.renderUpgradeMods();
    }

    renderUpgradeMods() {
        this.upgradesConfig.innerHTML = '';
        this.game.upgrades.forEach(u => {
            const row = document.createElement('div');
            row.className = 'mod-upgrade-row';
            row.innerHTML = `
                <h5>${u.name} Mod</h5>
                <div class="mod-input-grid">
                    <div class="mod-section">
                        <label>Base Price:</label>
                        <input type="text" class="mod-price" data-id="${u.id}" value="${u.basePrice}">
                    </div>
                    <div class="mod-section">
                        <label>Purchase Mult (xN):</label>
                        <input type="text" class="mod-mult" data-id="${u.id}" value="${u.multiplier}">
                    </div>
                </div>
            `;
            this.upgradesConfig.appendChild(row);
        });

        this.upgradesConfig.querySelectorAll('.mod-price').forEach(input => {
            input.addEventListener('input', (e) => {
                this.checkGraham(e.target.value);
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) {
                    const up = this.game.upgrades.find(u => u.id === e.target.dataset.id);
                    up.basePrice = val;
                    this.game.ui.renderShop();
                }
            });
        });

        this.upgradesConfig.querySelectorAll('.mod-mult').forEach(input => {
            input.addEventListener('input', (e) => {
                this.checkGraham(e.target.value);
                const val = parseInt(e.target.value);
                if (!isNaN(val)) {
                    const up = this.game.upgrades.find(u => u.id === e.target.dataset.id);
                    up.multiplier = val;
                }
            });
        });
    }

    checkGraham(val) {
        if (typeof val === 'string' && val.toLowerCase().includes(this.grahamTrigger.toLowerCase())) {
            this.triggerCorruption();
        }
        // Also trigger if they try to enter an impossibly large number representation
        if (parseFloat(val) > 1e100) {
            this.triggerCorruption();
        }
    }

    triggerCorruption() {
        if (this.game.isCrashing) return;
        this.game.isCrashing = true;
        this.game.playSound('glitch');

        const elements = document.querySelectorAll('div, h1, h2, h3, p, button, img, input');
        const glitchText = "0101110 ERROR GRAHAM OVERFLOW NULL POINTER EXCEPTION CORRUPTION ";
        
        document.getElementById('mod-panel').classList.add('hidden');
        
        let intensity = 0;
        const corruptionLoop = () => {
            intensity += 0.5;
            
            elements.forEach(el => {
                if (Math.random() > 0.8) {
                    el.style.transform = `translate(${Math.random() * intensity - intensity/2}px, ${Math.random() * intensity - intensity/2}px) rotate(${Math.random() * intensity}deg)`;
                    el.style.filter = `hue-rotate(${Math.random() * 360}deg) invert(${Math.random()}) blur(${intensity/20}px)`;
                    
                    if (el.innerText && el.innerText.length > 0 && Math.random() > 0.9) {
                        el.innerText = glitchText.substring(Math.random() * glitchText.length);
                    }
                }
            });

            if (intensity < 100) {
                requestAnimationFrame(corruptionLoop);
            } else {
                this.crashGame();
            }
        };

        requestAnimationFrame(corruptionLoop);
    }

    crashGame() {
        document.getElementById('crash-screen').classList.remove('hidden');
        const glitchContainer = document.getElementById('glitch-text');
        
        setInterval(() => {
            const char = String.fromCharCode(Math.floor(Math.random() * 100) + 33);
            glitchContainer.innerText += char;
            if (glitchContainer.innerText.length > 500) {
                glitchContainer.innerText = glitchContainer.innerText.slice(100);
            }
        }, 30);

        // Stop all interactions
        document.body.style.pointerEvents = 'none';
        
        // Final "Crash" - remove body content after 5 seconds of glitching
        setTimeout(() => {
            document.body.innerHTML = '<div style="background:black; color:white; height:100vh; display:flex; align-items:center; justify-content:center; font-family:monospace; font-size:12px;">[REDACTED]</div>';
        }, 5000);
    }
}