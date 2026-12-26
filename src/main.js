
import Phaser from 'phaser';
import './style.css';

const WORLD_WIDTH = 2600;
const WORLD_HEIGHT = 1900;

class SurvivalScene extends Phaser.Scene {
  constructor() {
    super('SurvivalScene');

    this.wood = 0;
    this.stone = 0;
    this.resources = [];
    this.joystickVector = { x: 0, y: 0 };
    this.joystickActive = false;
    this.hintTimer = null;
  }

  create() {
    this.createWorld();
    this.createPlayer();
    this.createHud();
    this.createControls();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E');

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.input.keyboard.on('keydown-E', () => {
      this.collectNearby();
    });

    this.updateHud();
  }

  createWorld() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0x78ad55, 1);
    graphics.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    graphics.lineStyle(1, 0x6b9f4c, 0.28);

    for (let i = 0; i < 1150; i++) {
      const x = Phaser.Math.Between(0, WORLD_WIDTH);
      const y = Phaser.Math.Between(0, WORLD_HEIGHT);

      graphics.lineBetween(
        x,
        y,
        x + Phaser.Math.Between(-3, 3),
        y - Phaser.Math.Between(2, 6)
      );
    }

    graphics.lineStyle(14, 0x426b39, 1);
    graphics.strokeRect(
      7,
      7,
      WORLD_WIDTH - 14,
      WORLD_HEIGHT - 14
    );

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.obstacles = this.physics.add.staticGroup();
    this.resources = [];

    for (let i = 0; i < 52; i++) {
      const x = Phaser.Math.Between(90, WORLD_WIDTH - 90);
      const y = Phaser.Math.Between(90, WORLD_HEIGHT - 90);

      if (
        Phaser.Math.Distance.Between(
          x, y, WORLD_WIDTH / 2, WORLD_HEIGHT / 2
        ) < 190
      ) continue;

      this.addTree(x, y);
    }

    for (let i = 0; i < 34; i++) {
      const x = Phaser.Math.Between(90, WORLD_WIDTH - 90);
      const y = Phaser.Math.Between(90, WORLD_HEIGHT - 90);

      if (
        Phaser.Math.Distance.Between(
          x, y, WORLD_WIDTH / 2, WORLD_HEIGHT / 2
        ) < 170
      ) continue;

      this.addRock(x, y);
    }
  }

  addTree(x, y) {
    const tree = this.add.container(x, y);

    const shadow = this.add.ellipse(4, 13, 44, 18, 0x35522d, 0.35);
    const trunk = this.add.rectangle(0, 5, 13, 22, 0x80512e);
    const leavesBack = this.add.circle(0, -8, 23, 0x286b37);
    const leaves = this.add.circle(-3, -13, 18, 0x398545);
    const highlight = this.add.circle(-9, -19, 7, 0x55a34e);

    tree.add([shadow, trunk, leavesBack, leaves, highlight]);
    tree.setSize(44, 48);

    this.physics.add.existing(tree, true);
    tree.body.setCircle(17, -17, -27);

    this.obstacles.add(tree);

    this.resources.push({
      x,
      y,
      type: 'wood',
      object: tree,
      label: 'Árbol'
    });
  }

  addRock(x, y) {
    const rock = this.add.container(x, y);

    const shadow = this.add.ellipse(3, 10, 43, 17, 0x40513a, 0.35);
    const base = this.add.ellipse(0, 0, 35, 27, 0x777d7b);
    const face = this.add.ellipse(-4, -5, 22, 15, 0xa6aaa3);
    const shade = this.add.ellipse(8, 3, 13, 10, 0x626966);

    rock.add([shadow, base, face, shade]);
    rock.setSize(42, 34);

    this.physics.add.existing(rock, true);
    rock.body.setCircle(16, -16, -16);

    this.obstacles.add(rock);

    this.resources.push({
      x,
      y,
      type: 'stone',
      object: rock,
      label: 'Piedra'
    });
  }

  createPlayer() {
    this.player = this.add.container(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2
    );

    const shadow = this.add.ellipse(2, 11, 34, 14, 0x34502e, 0.35);
    const body = this.add.circle(0, 0, 15, 0x3d79d8);

    body.setStrokeStyle(3, 0x214d91);

    const face = this.add.circle(5, -4, 3, 0xf4e8c8);

    this.player.add([shadow, body, face]);

    this.physics.add.existing(this.player);

    this.player.body.setCircle(13, -13, -13);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setMaxVelocity(230, 230);

    this.physics.add.collider(this.player, this.obstacles);
  }

  createHud() {
    this.hud = document.createElement('div');
    this.hud.className = 'hud';

    this.hud.innerHTML = `
      <div class="brand">
        SURVIVAL <span>PROTOTIPO</span>
      </div>

      <div class="resources">
        <div class="resource">
          <b class="wood-icon">◆</b>
          <span id="wood-count">0</span>
        </div>

        <div class="resource">
          <b class="stone-icon">●</b>
          <span id="stone-count">0</span>
        </div>
      </div>

      <div class="hint" id="hint">
        Acercate a un árbol o piedra y presioná E para recolectar.
      </div>

      <div class="bottom-hint">
        WASD / Flechas para moverte · E para recolectar
      </div>
    `;

    document.body.appendChild(this.hud);

    this.hintElement = this.hud.querySelector('#hint');
    this.woodElement = this.hud.querySelector('#wood-count');
    this.stoneElement = this.hud.querySelector('#stone-count');
  }

  createControls() {
    this.joystick = document.getElementById('joystick');
    this.stick = document.getElementById('stick');
    this.collectButton = document.getElementById('collect-button');

    // Los controles táctiles son opcionales.
    // Si no existen, el juego sigue funcionando con teclado.

    if (this.joystick && this.stick) {
      const updateStick = (pointer) => {
        const rect = this.joystick.getBoundingClientRect();

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = pointer.clientX - cx;
        const dy = pointer.clientY - cy;

        const max = 39;
        const length = Math.hypot(dx, dy) || 1;
        const scale = Math.min(1, max / length);

        const sx = dx * scale;
        const sy = dy * scale;

        this.joystickVector = {
          x: sx / max,
          y: sy / max
        };

        this.stick.style.transform =
          `translate(${sx}px, ${sy}px)`;
      };

      this.joystick.addEventListener('pointerdown', (event) => {
        this.joystickActive = true;
        this.joystick.setPointerCapture(event.pointerId);
        updateStick(event);
      });

      this.joystick.addEventListener('pointermove', (event) => {
        if (this.joystickActive) {
          updateStick(event);
        }
      });

      const stop = () => {
        this.joystickActive = false;
        this.joystickVector = { x: 0, y: 0 };
        this.stick.style.transform = 'translate(0, 0)';
      };

      this.joystick.addEventListener('pointerup', stop);
      this.joystick.addEventListener('pointercancel', stop);
    }

    if (this.collectButton) {
      this.collectButton.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.collectNearby();
      });
    }
  }

  collectNearby() {
    let closest = null;
    let bestDistance = 78;

    for (const resource of this.resources) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        resource.x,
        resource.y
      );

      if (distance < bestDistance) {
        closest = resource;
        bestDistance = distance;
      }
    }

    if (!closest) {
      this.setHint('No hay recursos suficientemente cerca.');
      return;
    }

    if (closest.type === 'wood') {
      this.wood += 1;
    } else {
      this.stone += 1;
    }

    closest.object.destroy();

    this.resources = this.resources.filter(
      (item) => item !== closest
    );

    this.updateHud();

    this.setHint(
      closest.type === 'wood' ? '+1 madera' : '+1 piedra'
    );
  }

  updateHud() {
    if (this.woodElement) {
      this.woodElement.textContent = this.wood;
    }

    if (this.stoneElement) {
      this.stoneElement.textContent = this.stone;
    }
  }

  setHint(message) {
    if (!this.hintElement) return;

    this.hintElement.textContent = message;

    clearTimeout(this.hintTimer);

    this.hintTimer = setTimeout(() => {
      this.hintTimer = null;

      if (this.hintElement) {
        this.hintElement.textContent =
          'Acercate a un árbol o piedra y presioná E para recolectar.';
      }
    }, 1700);
  }

  setPrompt(message) {
    if (!this.hintElement || this.hintTimer) return;

    this.hintElement.textContent =
      message ||
      'Acercate a un árbol o piedra y presioná E para recolectar.';
  }

  update() {
    if (!this.player?.body) return;

    let x = 0;
    let y = 0;

    if (this.keys.A.isDown || this.cursors.left.isDown) x -= 1;
    if (this.keys.D.isDown || this.cursors.right.isDown) x += 1;
    if (this.keys.W.isDown || this.cursors.up.isDown) y -= 1;
    if (this.keys.S.isDown || this.cursors.down.isDown) y += 1;

    if (this.joystickActive) {
      x = this.joystickVector.x;
      y = this.joystickVector.y;
    }

    const vector = new Phaser.Math.Vector2(x, y);

    if (vector.length() > 1) {
      vector.normalize();
    }

    this.player.body.setVelocity(
      vector.x * 190,
      vector.y * 190
    );

    let nearest = null;
    let nearestDistance = 100;

    for (const resource of this.resources) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        resource.x,
        resource.y
      );

      if (distance < nearestDistance) {
        nearest = resource;
        nearestDistance = distance;
      }
    }

    if (nearest) {
      this.setPrompt(`Cerca: ${nearest.label} · Presioná E`);
    } else {
      this.setPrompt('');
    }
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#78ad55',

  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },

  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  scene: [SurvivalScene]
};

new Phaser.Game(config);
