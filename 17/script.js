class Fighter {
    #name;
    #health;

    constructor(name, health) {
        this.#name = name;
        this.#health = health;
    }

    get name() {
        return this.#name;
    }

    get health() {
        return this.#health;
    }

    takeDamage(damage) {
        this.#health = Math.max(0, this.#health - damage);
    }

    heal(amount) {
        this.#health = Math.min(100, this.#health + amount);
    }
}

class Hero extends Fighter {
    act(action) {
        if (action === "attack") return { damage: 20, healing: 0 };
        if (action === "shield") return { damage: 8, healing: 0 };
        return { damage: 0, healing: 18 };
    }
}

class Dragon extends Fighter {
    makeMove() {
        return Math.random() > 0.35 ? "attack" : "fire";
    }

    getDamage(move) {
        return move === "fire" ? 18 : 12;
    }
}

class Battle {
    constructor(hero, dragon) {
        this.hero = hero;
        this.dragon = dragon;
    }

    static describeWinner(hero, dragon) {
        if (hero.health === 0) return "Дракон победил.";
        if (dragon.health === 0) return "Вы победили дракона!";
        return "Битва продолжается.";
    }

    play(action) {
        const heroAction = this.hero.act(action);
        this.hero.heal(heroAction.healing);

        if (heroAction.damage > 0) {
            this.dragon.takeDamage(heroAction.damage);
        }

        let enemyMessage = "";
        if (this.dragon.health > 0) {
            const enemyAction = this.dragon.makeMove();
            const damage = action === "shield"
                ? Math.max(4, this.dragon.getDamage(enemyAction) - 8)
                : this.dragon.getDamage(enemyAction);
            this.hero.takeDamage(damage);
            enemyMessage = ` Дракон нанёс ${damage} урона.`;
        }

        return `${Battle.describeWinner(this.hero, this.dragon)}${enemyMessage}`;
    }
}

const hero = new Hero("Дмитрий", 100);
const dragon = new Dragon("Огненный дракон", 100);
const battle = new Battle(hero, dragon);

const statusElement = document.querySelector("#status");
const heroHealthElement = document.querySelector("#hero-health");
const dragonHealthElement = document.querySelector("#enemy-health");

document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
        if (hero.health === 0 || dragon.health === 0) {
            statusElement.textContent = "Битва окончена. Обновите страницу для новой игры.";
            return;
        }

        statusElement.textContent = battle.play(button.dataset.action);
        heroHealthElement.textContent = hero.health;
        dragonHealthElement.textContent = dragon.health;
    });
});
