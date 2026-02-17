import { ModSystem } from './mod-system.js';
import { GameUI } from './ui.js';

class Game {
    constructor() {
        this.cookies = 0;
        this.totalCookiesEarned = 0;
        this.cps = 0;
        this.isCrashing = false;

        this.upgrades = [
            { id: 'cursor', name: 'Cursor', basePrice: 15, baseCps: 0.1, count: 0, image: 'cursor.png', multiplier: 1 },
            { id: 'grandma', name: 'Grandma', basePrice: 100, baseCps: 1, count: 0, image: 'grandma.png', multiplier: 1 },
            { id: 'farm', name: 'Farm', basePrice: 1100, baseCps: 8, count: 0, image: 'cookie.png', multiplier: 1 },
            { id: 'factory', name: 'Factory', basePrice: 12000, baseCps: 47, count: 0, image: 'cookie.png', multiplier: 1 },
            { id: 'bank', name: 'Bank', basePrice: 130000, baseCps: 260, count: 0, image: 'cookie.png', multiplier: 1 }
        ];

        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.sounds = {};
        
        this.ui = new GameUI(this);
        this.modSystem = new ModSystem(this);

        this.init();
    }

    async init() {
        await this.loadSounds();
        this.ui.init();
        this.modSystem.init();
        this.startLoop();
    }

    async loadSounds() {
        const soundFiles = {
            click: 'click_sound.mp3',
            buy: 'buy_sound.mp3',
            glitch: 'glitch_sound.mp3'
        };

        for (const [key, url] of Object.entries(soundFiles)) {
            try {
                const response = await fetch(url);
                const arrayBuffer = await response.arrayBuffer();
                this.sounds[key] = await this.audioCtx.decodeAudioData(arrayBuffer);
            } catch (e) {
                console.error(`Failed to load sound: ${key}`);
            }
        }
    }

    playSound(name) {
        if (!this.sounds[name]) return;
        const source = this.audioCtx.createBufferSource();
        source.buffer = this.sounds[name];
        source.connect(this.audioCtx.destination);
        source.start(0);
    }

    clickCookie(x, y) {
        if (this.isCrashing) return;
        this.addCookies(1);
        this.playSound('click');
        this.ui.createFloatingText('+1', x, y);
    }

    addCookies(amount) {
        if (this.isCrashing) return;
        this.cookies += amount;
        this.totalCookiesEarned += amount;
        this.ui.updateStats();
    }

    buyUpgrade(upgradeId) {
        if (this.isCrashing) return;
        const upgrade = this.upgrades.find(u => u.id === upgradeId);
        const cost = this.getUpgradePrice(upgrade);

        if (this.cookies >= cost) {
            this.cookies -= cost;
            // The mod multiplier determines how many we get per purchase
            const amountToAdd = upgrade.multiplier || 1;
            upgrade.count += amountToAdd;
            
            this.playSound('buy');
            this.calculateCPS();
            this.ui.updateStats();
            this.ui.renderShop();
        }
    }

    getUpgradePrice(upgrade) {
        // Price increases by 15% per individual item owned
        // If multiplier > 1, the logic is usually cost of the NEXT item, 
        // but we'll stick to a standard price scaling based on current count
        return Math.floor(upgrade.basePrice * Math.pow(1.15, upgrade.count));
    }

    calculateCPS() {
        this.cps = this.upgrades.reduce((sum, u) => sum + (u.count * u.baseCps), 0);
    }

    startLoop() {
        let lastTime = performance.now();
        const tick = (now) => {
            if (this.isCrashing) return;
            
            const dt = (now - lastTime) / 1000;
            if (dt >= 1) {
                this.addCookies(this.cps);
                lastTime = now;
            }
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    setCookies(val) {
        const num = parseFloat(val);
        if (!isNaN(num)) {
            this.cookies = num;
            this.ui.updateStats();
        }
    }

    setCps(val) {
        const num = parseFloat(val);
        if (!isNaN(num)) {
            this.cps = num;
            this.ui.updateStats();
        }
    }
}

window.addEventListener('load', () => {
    window.game = new Game();
});