export class GameUI {
    constructor(game) {
        this.game = game;
        this.cookieEl = document.getElementById('big-cookie');
        this.cookieCountEl = document.getElementById('cookie-count');
        this.cpsEl = document.getElementById('cps-display');
        this.shopEl = document.getElementById('upgrades-list');
    }

    init() {
        this.cookieEl.addEventListener('click', (e) => {
            this.game.clickCookie(e.clientX, e.clientY);
        });

        this.renderShop();
        this.updateStats();
    }

    updateStats() {
        this.cookieCountEl.innerText = `${Math.floor(this.game.cookies).toLocaleString()} cookies`;
        this.cpsEl.innerText = `per second: ${this.game.cps.toLocaleString(undefined, {minimumFractionDigits: 1})}`;
        
        // Refresh shop disabled state based on current cookies
        const items = this.shopEl.querySelectorAll('.upgrade-item');
        items.forEach(item => {
            const id = item.dataset.id;
            const upgrade = this.game.upgrades.find(u => u.id === id);
            const cost = this.game.getUpgradePrice(upgrade);
            if (this.game.cookies < cost) {
                item.classList.add('disabled');
            } else {
                item.classList.remove('disabled');
            }
        });
    }

    renderShop() {
        this.shopEl.innerHTML = '';
        this.game.upgrades.forEach(upgrade => {
            const item = document.createElement('div');
            item.className = 'upgrade-item';
            item.dataset.id = upgrade.id;
            
            const cost = this.game.getUpgradePrice(upgrade);
            
            item.innerHTML = `
                <img src="${upgrade.image}" alt="${upgrade.name}">
                <div class="upgrade-info">
                    <h4>${upgrade.name}</h4>
                    <p>Cost: ${cost.toLocaleString()} | Owned: ${upgrade.count}</p>
                </div>
            `;
            
            item.addEventListener('click', () => {
                this.game.buyUpgrade(upgrade.id);
            });
            
            this.shopEl.appendChild(item);
        });
        this.updateStats();
    }

    createFloatingText(text, x, y) {
        const el = document.createElement('div');
        el.className = 'floating-text';
        el.innerText = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }
}