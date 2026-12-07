// БАЗОВЫЙ КЛАСС. Общие свойства и методы всех участников битвы.
    class Character {
      #name;
      #health;
      #maxHealth;
      #baseDamage;

      constructor(name, health, baseDamage) {
        this.#name = name;
        this.#health = health;
        this.#maxHealth = health;
        this.#baseDamage = baseDamage;
      }

      // Геттеры дают безопасный доступ к приватным данным.
      get name() { return this.#name; }
      get health() { return this.#health; }
      get maxHealth() { return this.#maxHealth; }
      get isAlive() { return this.#health > 0; }

      takeDamage(amount) {
        const damage = Math.max(0, Math.round(amount));
        const actualDamage = Math.min(damage, this.#health);
        this.#health = Math.max(0, this.#health - actualDamage);
        return actualDamage;
      }

      // Общий вариант атаки. Дочерние классы могут переопределять этот метод.
      attack(target) {
        const damage = Character.randomInt(this.#baseDamage, this.#baseDamage + 5);
        const dealt = target.takeDamage(damage);
        return `${this.#name} атакует и наносит ${dealt} урона.`;
      }

      // Статический метод принадлежит классу Character, а не его объектам.
      static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
      }
    }

    // НАСЛЕДОВАНИЕ: Warrior получает возможности Character через extends.
    class Warrior extends Character {
      constructor() {
        super("Воин", 120, 15);
      }

      // ПОЛИМОРФИЗМ: своя реализация метода attack().
      attack(target) {
        const damage = Character.randomInt(19, 27);
        const dealt = target.takeDamage(damage);
        return `Воин наносит удар мечом и снимает ${dealt} здоровья.`;
      }
    }

    class Mage extends Character {
      #mana = 4;

      constructor() {
        super("Маг", 90, 12);
      }

      get mana() { return this.#mana; }

      // Та же команда attack(), но другое поведение — магическая атака.
      attack(target) {
        if (this.#mana > 0) {
          this.#mana--;
          const damage = Character.randomInt(22, 31);
          const dealt = target.takeDamage(damage);
          return `Маг использует заклинание (мана: ${this.#mana}) и наносит ${dealt} урона.`;
        }

        return `У мага закончилась мана. ${super.attack(target)}`;
      }
    }

    // Ещё один дочерний класс. Противник тоже является Character.
    class Monster extends Character {
      constructor(name, health, damage, emoji) {
        super(name, health, damage);
        this.emoji = emoji; // публичное свойство
      }

      // Переопределённая атака монстра.
      attack(target) {
        const damage = Character.randomInt(10, 19);
        const dealt = target.takeDamage(damage);
        return `${this.name} наносит ответный удар на ${dealt} урона.`;
      }

      // Статический фабричный метод создаёт случайного противника.
      static createRandom() {
        const monsters = [
          { name: "Гоблин", health: 75, damage: 10, emoji: "👺" },
          { name: "Орк", health: 100, damage: 13, emoji: "👹" },
          { name: "Тёмный рыцарь", health: 115, damage: 15, emoji: "💀" }
        ];
        const chosen = monsters[Character.randomInt(0, monsters.length - 1)];
        return new Monster(chosen.name, chosen.health, chosen.damage, chosen.emoji);
      }
    }

    // Элементы интерфейса.
    const selection = document.getElementById("selection");
    const arena = document.getElementById("arena");
    const attackBtn = document.getElementById("attackBtn");
    const battleLog = document.getElementById("battleLog");
    const result = document.getElementById("result");

    let player = null;
    let enemy = null;
    let playerEmoji = "🛡️";

    function addLog(message) {
      const item = document.createElement("li");
      item.textContent = message;
      battleLog.prepend(item);
      while (battleLog.children.length > 5) {
        battleLog.removeChild(battleLog.lastElementChild);
      }
    }

    function updateFighter(prefix, character) {
      const percent = character.maxHealth === 0 ? 0 : (character.health / character.maxHealth) * 100;
      document.getElementById(`${prefix}HealthText`).textContent = `${character.health} / ${character.maxHealth}`;
      document.getElementById(`${prefix}HealthBar`).style.width = `${percent}%`;
    }

    function updateScreen() {
      document.getElementById("playerName").textContent = player.name;
      document.getElementById("playerEmoji").textContent = playerEmoji;
      document.getElementById("enemyName").textContent = enemy.name;
      document.getElementById("enemyEmoji").textContent = enemy.emoji;
      updateFighter("player", player);
      updateFighter("enemy", enemy);
      document.getElementById("manaText").textContent = player instanceof Mage
        ? `Мана: ${player.mana} / 4`
        : "";
    }

    function startBattle(heroType) {
      if (heroType === "warrior") {
        player = new Warrior();
        playerEmoji = "🛡️";
      } else {
        player = new Mage();
        playerEmoji = "🧙";
      }

      enemy = Monster.createRandom();
      selection.classList.add("hidden");
      arena.classList.add("visible");
      result.classList.remove("visible");
      result.textContent = "";
      attackBtn.disabled = false;
      battleLog.innerHTML = "";
      addLog(`${player.name} встречает противника: ${enemy.name}.`);
      addLog("Твой ход! Нажми «Атаковать».");
      updateScreen();
    }

    function finishBattle() {
      attackBtn.disabled = true;
      result.textContent = player.isAlive ? "Победа! Ты выиграл битву!" : "Поражение. Попробуй ещё раз!";
      result.classList.add("visible");
    }

    attackBtn.addEventListener("click", () => {
      if (!player || !enemy || !player.isAlive || !enemy.isAlive) return;

      // Одинаковый вызов attack() работает с разными классами — это полиморфизм.
      addLog(player.attack(enemy));

      if (enemy.isAlive) {
        addLog(enemy.attack(player));
      }

      updateScreen();
      if (!player.isAlive || !enemy.isAlive) finishBattle();
    });

    document.querySelectorAll("[data-hero]").forEach(button => {
      button.addEventListener("click", () => startBattle(button.dataset.hero));
    });

    document.getElementById("newBattleBtn").addEventListener("click", () => {
      startBattle(player instanceof Warrior ? "warrior" : "mage");
    });

    document.getElementById("changeHeroBtn").addEventListener("click", () => {
      arena.classList.remove("visible");
      selection.classList.remove("hidden");
      player = null;
      enemy = null;
    });
