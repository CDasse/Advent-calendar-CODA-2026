(() => {
    "use strict";

    const W = 1280;
    const H = 760;
    const TABLE_X = 350;
    const TABLE_W = 580;
    const TABLE_RIGHT = TABLE_X + TABLE_W; // 930

    const GRAVITY = 720;
    const BALL_R = 12;
    const SUBSTEPS = 8;

    const STYLE = `
    :host {
      display: block;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      user-select: none;
      background: #060812;
    }

    .viewport {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      outline: none;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .hud-bar {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(10, 14, 28, 0.86);
      border: 2px solid #334155;
      padding: 8px 18px;
      border-radius: 999px;
      backdrop-filter: blur(6px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.65);
      color: #e2e8f0;
      font-size: 0.85rem;
      font-weight: 700;
      z-index: 3;
    }

    kbd {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 6px;
      background: #1e293b;
      border: 1px solid #475569;
      color: #ffd166;
      font: inherit;
      font-weight: 900;
    }

    button {
      border: 0;
      border-radius: 999px;
      padding: 6px 14px;
      font: inherit;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
      background: #1e293b;
      color: #f8fafc;
      transition: transform 0.12s, background 0.2s;
    }

    button:hover {
      background: #334155;
    }

    button:active {
      transform: scale(0.95);
    }

    button.primary {
      background: #ff2a5f;
      color: #ffffff;
    }

    button.primary:hover {
      background: #ff4775;
    }
  `;

    const TEMPLATE = document.createElement("template");
    TEMPLATE.innerHTML = `
    <style>${STYLE}</style>
    <div class="viewport" tabindex="0" role="application" aria-label="Flipper 404 de Noël. Flèches gauche et droite pour les batteurs, Espace pour lancer la bille.">
      <canvas></canvas>
      <div class="hud-bar">
        <span><kbd>←</kbd> <kbd>→</kbd> ou Clic G/D : Batteurs</span>
        <span>·</span>
        <span><kbd>Espace</kbd> : Propulser</span>
        <button type="button" id="sound-btn" aria-pressed="false">🔇 Son</button>
        <button type="button" class="primary" id="action-btn">🚀 Lancer la bille</button>
      </div>
    </div>
  `;

    class KrampusPinball extends HTMLElement {
        #root = this.attachShadow({ mode: "closed" });
        #viewport;
        #canvas;
        #ctx;
        #soundBtn;
        #actionBtn;

        #raf = 0;
        #last = 0;
        #clock = 0;

        #score = 0;
        #bestScore = 0;
        #multi = 1;
        #ballsLeft = 3;
        #gameState = "READY"; // "READY" | "PLAYING" | "GAMEOVER"
        #stuckTimer = 0;

        #soundOn = false;
        #audioCtx = null;
        #keys = { left: false, right: false };

        #ball = { x: 902, y: 655, vx: 0, vy: 0, inLane: true, trail: [] };
        #particles = [];
        #popups = [];

        #snow = Array.from({ length: 75 }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            r: 1.2 + Math.random() * 2.6,
            vy: 22 + Math.random() * 45,
            drift: Math.random() * Math.PI * 2
        }));

        #sleigh = { x: TABLE_X + 70, y: 88, dir: 1 };

        #spinner = { x: 625, y: 385, angle: 0, speed: 2.0, armLen: 42 };

        #bumpers = [
            { x: 625, y: 155, r: 28, color: "#ffcc00", glow: "#fff3b0", pts: 500, pulse: 0, icon: "⭐" },
            { x: 525, y: 245, r: 25, color: "#ff2a5f", glow: "#ff8fa3", pts: 250, pulse: 0, icon: "🎄" },
            { x: 725, y: 245, r: 25, color: "#00f5a0", glow: "#99ffdb", pts: 250, pulse: 0, icon: "❄️" },
            { x: 625, y: 275, r: 21, color: "#a855f7", glow: "#e9d5ff", pts: 300, pulse: 0, icon: "🎁" }
        ];

        #targets = [
            { x: TABLE_X + 58, y: 220, r: 13, hit: false, timer: 0 },
            { x: TABLE_X + 58, y: 275, r: 13, hit: false, timer: 0 },
            { x: TABLE_X + 58, y: 330, r: 13, hit: false, timer: 0 },
            { x: TABLE_RIGHT - 98, y: 220, r: 13, hit: false, timer: 0 },
            { x: TABLE_RIGHT - 98, y: 275, r: 13, hit: false, timer: 0 },
            { x: TABLE_RIGHT - 98, y: 330, r: 13, hit: false, timer: 0 }
        ];

        // Murs physiques : aucun trou latéral, la bille glisse obligatoirement sur les batteurs
        // et ne peut tomber que dans l'ouverture centrale entre les deux batteurs
        #walls = [
            // Mur extérieur gauche descendant jusqu'au départ de la pente vers le batteur gauche
            [TABLE_X + 16, 180, TABLE_X + 16, 555, 0.68],
            // Voûte supérieure
            [TABLE_X + 16, 180, TABLE_X + 85, 76, 0.72],
            [TABLE_X + 85, 76, 635, 36, 0.72],
            [635, 36, TABLE_RIGHT - 85, 76, 0.72],
            [TABLE_RIGHT - 85, 76, TABLE_RIGHT - 12, 180, 0.72],
            // Mur extérieur droit (couloir de lancement)
            [TABLE_RIGHT - 12, 180, TABLE_RIGHT - 12, 695, 0.65],

            // Séparation du couloir de lancement à droite
            [TABLE_RIGHT - 58, 215, TABLE_RIGHT - 58, 555, 0.68],
            [TABLE_RIGHT - 58, 555, TABLE_RIGHT - 58, 695, 0.68],

            // Entonnoirs fermés sur les côtés : ramènent directement la bille vers les pivots des batteurs
            [TABLE_X + 16, 555, 535, 646, 0.72],
            [TABLE_RIGHT - 58, 555, 715, 646, 0.72],

            // Slingshots triangulaires au-dessus des pentes (espacés de 55px des murs pour un passage large)
            [TABLE_X + 88, 470, TABLE_X + 88, 535, 0.72],
            [TABLE_X + 88, 535, 515, 582, 0.72],
            [515, 582, TABLE_X + 88, 470, 1.38],

            [TABLE_RIGHT - 130, 470, TABLE_RIGHT - 130, 535, 0.72],
            [TABLE_RIGHT - 130, 535, 735, 582, 0.72],
            [735, 582, TABLE_RIGHT - 130, 470, 1.38]
        ];

        #flippers = [
            { pivotX: 539, pivotY: 648, len: 74, restAngle: 0.44, activeAngle: -0.46, angle: 0.44, angVel: 0 },
            { pivotX: 711, pivotY: 648, len: 74, restAngle: Math.PI - 0.44, activeAngle: Math.PI + 0.46, angle: Math.PI - 0.44, angVel: 0 }
        ];

        constructor() {
            super();
            this.#root.append(TEMPLATE.content.cloneNode(true));
            this.#viewport = this.#root.querySelector(".viewport");
            this.#canvas = this.#root.querySelector("canvas");
            this.#ctx = this.#canvas.getContext("2d");
            this.#soundBtn = this.#root.querySelector("#sound-btn");
            this.#actionBtn = this.#root.querySelector("#action-btn");

            this.#viewport.addEventListener("keydown", this.#onKeyDown);
            this.#viewport.addEventListener("keyup", this.#onKeyUp);
            this.#viewport.addEventListener("pointerdown", this.#onPointerDown);
            this.#viewport.addEventListener("pointerup", this.#onPointerUp);
            this.#viewport.addEventListener("pointercancel", this.#onPointerUp);

            this.#actionBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.#handlePrimaryAction();
                this.#viewport.focus();
            });

            this.#soundBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.#soundOn = !this.#soundOn;
                this.#soundBtn.textContent = this.#soundOn ? "🔊 Son" : "🔇 Son";
                this.#soundBtn.setAttribute("aria-pressed", String(this.#soundOn));
                if (this.#soundOn) this.#beep(659.25, 0.14, "triangle");
                this.#viewport.focus();
            });
        }

        connectedCallback() {
            this.#resizeCanvas();
            window.addEventListener("resize", this.#onResize);
            this.#resetBallToLauncher();
            this.#viewport.focus();
            this.#last = performance.now();
            this.#raf = requestAnimationFrame(this.#loop);
        }

        disconnectedCallback() {
            cancelAnimationFrame(this.#raf);
            window.removeEventListener("resize", this.#onResize);
        }

        #onResize = () => this.#resizeCanvas();

        #resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.#canvas.width = W * dpr;
            this.#canvas.height = H * dpr;
            this.#ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        #resetBallToLauncher() {
            this.#ball = {
                x: TABLE_RIGHT - 35,
                y: 655,
                vx: 0,
                vy: 0,
                inLane: true,
                trail: []
            };
            this.#stuckTimer = 0;
            this.#gameState = "READY";
            this.#actionBtn.textContent = "🚀 Lancer la bille";
        }

        #startNewGame() {
            this.#score = 0;
            this.#multi = 1;
            this.#ballsLeft = 3;
            for (const t of this.#targets) {
                t.hit = false;
                t.timer = 0;
            }
            this.#resetBallToLauncher();
            this.#launchBall();
        }

        #handlePrimaryAction() {
            if (this.#gameState === "GAMEOVER") {
                this.#startNewGame();
            } else if (this.#ball.inLane) {
                this.#launchBall();
            }
        }

        #launchBall() {
            if (!this.#ball.inLane) return;
            this.#ball.inLane = false;
            this.#stuckTimer = 0;
            this.#gameState = "PLAYING";
            this.#ball.vx = -55 - Math.random() * 35;
            this.#ball.vy = -1260 - Math.random() * 100;
            this.#actionBtn.textContent = "❄️ En jeu";
            this.#spawnSparks(this.#ball.x, this.#ball.y, "#ffcc00", 18);
            this.#beep(523.25, 0.16, "sawtooth");
        }

        #onKeyDown = (e) => {
            if (e.key === "ArrowLeft" || e.key === "a" || e.key === "q") {
                e.preventDefault();
                this.#keys.left = true;
            } else if (e.key === "ArrowRight" || e.key === "d") {
                e.preventDefault();
                this.#keys.right = true;
            } else if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                if (this.#gameState === "GAMEOVER") {
                    this.#startNewGame();
                } else if (this.#ball.inLane) {
                    this.#launchBall();
                } else {
                    this.#keys.left = true;
                    this.#keys.right = true;
                }
            }
        };

        #onKeyUp = (e) => {
            if (e.key === "ArrowLeft" || e.key === "a" || e.key === "q") this.#keys.left = false;
            if (e.key === "ArrowRight" || e.key === "d") this.#keys.right = false;
            if (e.key === " " || e.key === "Enter") {
                this.#keys.left = false;
                this.#keys.right = false;
            }
        };

        #onPointerDown = (e) => {
            if (e.target.closest(".hud-bar")) return;
            if (this.#gameState === "GAMEOVER") {
                this.#startNewGame();
                return;
            }
            if (this.#ball.inLane) {
                this.#launchBall();
                return;
            }
            const rect = this.#viewport.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            if (relX < 0.5) this.#keys.left = true;
            else this.#keys.right = true;
        };

        #onPointerUp = () => {
            this.#keys.left = false;
            this.#keys.right = false;
        };

        #addScore(pts, x, y, color = "#ffcc00") {
            const gained = pts * this.#multi;
            this.#score += gained;
            if (this.#score > this.#bestScore) this.#bestScore = this.#score;
            this.#popups.push({ text: `+${gained}`, x, y, vy: -50, life: 0.9, color });
        }

        #beep(freq, dur = 0.1, type = "sine") {
            if (!this.#soundOn) return;
            try {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return;
                if (!this.#audioCtx) this.#audioCtx = new AC();
                if (this.#audioCtx.state === "suspended") this.#audioCtx.resume();

                const osc = this.#audioCtx.createOscillator();
                const gain = this.#audioCtx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.#audioCtx.currentTime);
                gain.gain.setValueAtTime(0.06, this.#audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, this.#audioCtx.currentTime + dur);

                osc.connect(gain);
                gain.connect(this.#audioCtx.destination);
                osc.start();
                osc.stop(this.#audioCtx.currentTime + dur);
            } catch (_) {}
        }

        #spawnSparks(x, y, color, count) {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const spd = 70 + Math.random() * 210;
                this.#particles.push({
                    x, y,
                    vx: Math.cos(a) * spd,
                    vy: Math.sin(a) * spd,
                    r: 2 + Math.random() * 3,
                    color,
                    life: 0.45 + Math.random() * 0.4
                });
            }
        }

        #loop = (now) => {
            const dt = Math.min((now - this.#last) / 1000, 0.04);
            this.#last = now;
            this.#update(dt);
            this.#draw();
            this.#raf = requestAnimationFrame(this.#loop);
        };

        #update(dt) {
            this.#clock += dt;

            for (const s of this.#snow) {
                s.y += s.vy * dt;
                s.x += Math.sin(this.#clock * 1.4 + s.drift) * 18 * dt;
                if (s.y > H + 6) {
                    s.y = -6;
                    s.x = Math.random() * W;
                }
            }

            this.#sleigh.x += this.#sleigh.dir * 68 * dt;
            if (this.#sleigh.x > TABLE_RIGHT - 95) this.#sleigh.dir = -1;
            if (this.#sleigh.x < TABLE_X + 75) this.#sleigh.dir = 1;

            this.#spinner.angle = (this.#spinner.angle + this.#spinner.speed * dt) % (Math.PI * 2);

            const targetAngles = [
                this.#keys.left ? this.#flippers[0].activeAngle : this.#flippers[0].restAngle,
                this.#keys.right ? this.#flippers[1].activeAngle : this.#flippers[1].restAngle
            ];

            for (let i = 0; i < 2; i++) {
                const f = this.#flippers[i];
                const prev = f.angle;
                const diff = targetAngles[i] - f.angle;
                f.angle += diff * Math.min(1, dt * 28);
                f.angVel = (f.angle - prev) / (dt || 0.016);
            }

            for (const b of this.#bumpers) b.pulse = Math.max(0, b.pulse - dt * 4);
            for (const t of this.#targets) {
                if (t.hit) {
                    t.timer -= dt;
                    if (t.timer <= 0) t.hit = false;
                }
            }

            if (this.#gameState === "PLAYING" && !this.#ball.inLane) {
                const subDt = dt / SUBSTEPS;
                for (let step = 0; step < SUBSTEPS; step++) {
                    this.#stepPhysics(subDt);
                    if (this.#gameState !== "PLAYING" || this.#ball.inLane) break;
                }

                const currentSpeed = Math.hypot(this.#ball.vx, this.#ball.vy);
                if (currentSpeed < 25) {
                    this.#stuckTimer += dt;
                    if (this.#stuckTimer > 1.2) {
                        this.#spawnSparks(this.#ball.x, this.#ball.y, "#00f5a0", 14);
                        this.#ball.x = 625;
                        this.#ball.y = 105;
                        this.#ball.vx = (Math.random() < 0.5 ? -1 : 1) * 140;
                        this.#ball.vy = 60;
                        this.#ball.trail = [];
                        this.#stuckTimer = 0;
                        this.#spawnSparks(this.#ball.x, this.#ball.y, "#ffcc00", 14);
                        this.#popups.push({ text: "TÉLÉPORTATION LUTIN !", x: 625, y: 120, vy: -35, life: 1.0, color: "#00f5a0" });
                    }
                } else {
                    this.#stuckTimer = 0;
                }

                this.#ball.trail.push({ x: this.#ball.x, y: this.#ball.y });
                if (this.#ball.trail.length > 14) this.#ball.trail.shift();
            }

            this.#particles = this.#particles.filter(p => {
                p.life -= dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 280 * dt;
                return p.life > 0;
            });

            this.#popups = this.#popups.filter(p => {
                p.life -= dt;
                p.y += p.vy * dt;
                return p.life > 0;
            });
        }

        #stepPhysics(dt) {
            const b = this.#ball;
            b.vy += GRAVITY * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;

            const speed = Math.hypot(b.vx, b.vy);
            if (speed > 1450) {
                b.vx = (b.vx / speed) * 1450;
                b.vy = (b.vy / speed) * 1450;
            }

            if (b.x > TABLE_RIGHT - 58 - BALL_R && b.y < 215 && b.vy > 0 && b.vx > -30) {
                b.vx -= 140 * dt;
            }

            for (const [x1, y1, x2, y2, rest] of this.#walls) {
                this.#collideSegment(x1, y1, x2, y2, rest, null);
            }

            const sp = this.#spinner;
            for (let arm = 0; arm < 2; arm++) {
                const a = sp.angle + (arm * Math.PI) / 2;
                const dx = Math.cos(a) * sp.armLen;
                const dy = Math.sin(a) * sp.armLen;
                this.#collideSegment(sp.x - dx, sp.y - dy, sp.x + dx, sp.y + dy, 0.95, {
                    pivotX: sp.x,
                    pivotY: sp.y,
                    angVel: sp.speed * 1.4,
                    isSpinner: true
                });
            }

            for (const f of this.#flippers) {
                const tipX = f.pivotX + Math.cos(f.angle) * f.len;
                const tipY = f.pivotY + Math.sin(f.angle) * f.len;
                this.#collideSegment(f.pivotX, f.pivotY, tipX, tipY, 0.78, f);
            }

            for (const bmp of this.#bumpers) {
                const dx = b.x - bmp.x;
                const dy = b.y - bmp.y;
                const dist = Math.hypot(dx, dy);
                const minDist = BALL_R + bmp.r;
                if (dist < minDist && dist > 0.001) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    b.x = bmp.x + nx * (minDist + 0.6);
                    b.y = bmp.y + ny * (minDist + 0.6);
                    const kick = 560 + Math.random() * 90;
                    b.vx = nx * kick;
                    b.vy = ny * kick;
                    bmp.pulse = 1;
                    this.#addScore(bmp.pts, bmp.x, bmp.y - bmp.r, bmp.glow);
                    this.#spawnSparks(bmp.x + nx * bmp.r, bmp.y + ny * bmp.r, bmp.color, 12);
                    this.#beep(420 + bmp.pts, 0.12, "triangle");
                }
            }

            for (const t of this.#targets) {
                if (t.hit) continue;
                const dx = b.x - t.x;
                const dy = b.y - t.y;
                if (Math.hypot(dx, dy) < BALL_R + t.r) {
                    t.hit = true;
                    t.timer = 7;
                    this.#multi = Math.min(8, this.#multi + 1);
                    this.#addScore(400, t.x, t.y - 14, "#00f5a0");
                    this.#spawnSparks(t.x, t.y, "#00f5a0", 14);
                    this.#beep(880, 0.15, "sine");
                }
            }

            // Perte de la bille uniquement lorsqu'elle passe entre les deux batteurs centraux
            if (b.y > H + 18) {
                this.#onBallLost();
            }
        }

        #onBallLost() {
            this.#multi = 1;
            this.#ballsLeft -= 1;
            this.#beep(165, 0.35, "sawtooth");

            if (this.#ballsLeft > 0) {
                this.#popups.push({
                    text: `BILLE PERDUE ! (${this.#ballsLeft} RESTANTE${this.#ballsLeft > 1 ? "S" : ""})`,
                    x: 625,
                    y: 520,
                    vy: -30,
                    life: 1.4,
                    color: "#ff2a5f"
                });
                this.#resetBallToLauncher();
            } else {
                this.#gameState = "GAMEOVER";
                this.#ball.trail = [];
                this.#actionBtn.textContent = "🔄 Rejouer";
            }
        }

        #collideSegment(x1, y1, x2, y2, restitution, rotator) {
            const b = this.#ball;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const lenSq = dx * dx + dy * dy;
            if (lenSq === 0) return;

            let t = ((b.x - x1) * dx + (b.y - y1) * dy) / lenSq;
            t = Math.max(0, Math.min(1, t));

            const closestX = x1 + t * dx;
            const closestY = y1 + t * dy;
            const distX = b.x - closestX;
            const distY = b.y - closestY;
            const dist = Math.hypot(distX, distY);
            const radius = BALL_R + (rotator ? 6 : 2.5);

            if (dist < radius && dist > 0.0001) {
                const nx = distX / dist;
                const ny = distY / dist;
                b.x = closestX + nx * (radius + 0.5);
                b.y = closestY + ny * (radius + 0.5);

                let surfVx = 0;
                let surfVy = 0;
                if (rotator) {
                    const rx = closestX - rotator.pivotX;
                    const ry = closestY - rotator.pivotY;
                    surfVx = -rotator.angVel * ry;
                    surfVy = rotator.angVel * rx;
                }

                const rvx = b.vx - surfVx;
                const rvy = b.vy - surfVy;
                const velAlongNormal = rvx * nx + rvy * ny;

                if (velAlongNormal < 0) {
                    const impulse = -(1 + restitution) * velAlongNormal;
                    b.vx += impulse * nx;
                    b.vy += impulse * ny;

                    if (rotator && !rotator.isSpinner && Math.abs(rotator.angVel) > 2) {
                        b.vy -= 155;
                        this.#beep(330, 0.07, "square");
                    } else if (rotator && rotator.isSpinner) {
                        this.#addScore(75, closestX, closestY, "#ffd166");
                        this.#beep(700, 0.06, "sine");
                    } else if (restitution > 1.1) {
                        this.#addScore(120, closestX, closestY, "#ff2a5f");
                        this.#spawnSparks(closestX, closestY, "#ff2a5f", 9);
                        this.#beep(620, 0.08, "triangle");
                    }
                }
            }
        }

        #draw() {
            const ctx = this.#ctx;
            ctx.clearRect(0, 0, W, H);

            const bg = ctx.createRadialGradient(W / 2, H * 0.25, 80, W / 2, H / 2, W * 0.75);
            bg.addColorStop(0, "#191538");
            bg.addColorStop(0.6, "#0b0e1f");
            bg.addColorStop(1, "#05070f");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
            for (const s of this.#snow) {
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }

            this.#drawSidePanels(ctx);

            ctx.save();
            ctx.beginPath();
            ctx.roundRect(TABLE_X, 16, TABLE_W, H - 32, 34);
            const tableGrad = ctx.createLinearGradient(0, 16, 0, H - 16);
            tableGrad.addColorStop(0, "#101b39");
            tableGrad.addColorStop(0.55, "#0c1226");
            tableGrad.addColorStop(1, "#1e0c21");
            ctx.fillStyle = tableGrad;
            ctx.fill();
            ctx.lineWidth = 6;
            ctx.strokeStyle = "#ffd166";
            ctx.stroke();
            ctx.clip();

            // Aurore boréale ondulante
            const wave = Math.sin(this.#clock * 1.4) * 18;
            const aurora = ctx.createLinearGradient(TABLE_X, 40, TABLE_RIGHT, 170);
            aurora.addColorStop(0, "rgba(0, 245, 160, 0)");
            aurora.addColorStop(0.35, "rgba(0, 245, 160, 0.16)");
            aurora.addColorStop(0.68, "rgba(168, 85, 247, 0.18)");
            aurora.addColorStop(1, "rgba(0, 245, 160, 0)");
            ctx.fillStyle = aurora;
            ctx.beginPath();
            ctx.moveTo(TABLE_X, 55);
            ctx.bezierCurveTo(TABLE_X + 180, 35 + wave, TABLE_X + 380, 115 - wave, TABLE_RIGHT, 75);
            ctx.lineTo(TABLE_RIGHT, 175);
            ctx.lineTo(TABLE_X, 175);
            ctx.closePath();
            ctx.fill();

            this.#drawSleigh(ctx);
            this.#drawBackgroundTree(ctx);

            // Marquage 404 au fond du plateau
            ctx.save();
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.font = "900 132px system-ui, sans-serif";
            ctx.fillStyle = "rgba(255, 42, 95, 0.11)";
            ctx.fillText("404", 625, 455);
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "rgba(255, 209, 102, 0.22)";
            ctx.strokeText("404", 625, 455);

            ctx.font = "900 15px system-ui, sans-serif";
            ctx.fillStyle = "rgba(0, 245, 160, 0.42)";
            ctx.fillText("PAGE INTROUVABLE · PÔLE NORD", 625, 530);
            ctx.restore();

            // Zone de perte ciblée uniquement sous l'espace central entre les batteurs
            const pitGrad = ctx.createLinearGradient(0, 645, 0, H);
            pitGrad.addColorStop(0, "rgba(255, 42, 95, 0)");
            pitGrad.addColorStop(1, "rgba(255, 42, 95, 0.38)");
            ctx.fillStyle = pitGrad;
            ctx.fillRect(535, 645, 180, H - 645);

            // Murs et rampes
            ctx.lineCap = "round";
            for (const [x1, y1, x2, y2, rest] of this.#walls) {
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                if (rest > 1.1) {
                    ctx.strokeStyle = "#ff2a5f";
                    ctx.lineWidth = 7;
                } else {
                    ctx.strokeStyle = "#475569";
                    ctx.lineWidth = 5;
                }
                ctx.stroke();
            }

            this.#drawSpinner(ctx);

            // Cibles Pain d'épices
            for (const t of this.#targets) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
                ctx.fillStyle = t.hit ? "rgba(217, 119, 6, 0.16)" : "#d97706";
                ctx.fill();
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = t.hit ? "#334155" : "#fef3c7";
                ctx.stroke();
                if (!t.hit) {
                    ctx.font = "14px system-ui, sans-serif";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText("🍪", t.x, t.y + 1);
                }
                ctx.restore();
            }

            // Bumpers Boules de Noël
            for (const bmp of this.#bumpers) {
                const scale = 1 + bmp.pulse * 0.24;
                ctx.save();
                ctx.translate(bmp.x, bmp.y);
                ctx.scale(scale, scale);

                ctx.beginPath();
                ctx.arc(0, 0, bmp.r + 8, 0, Math.PI * 2);
                ctx.fillStyle = bmp.pulse > 0.1 ? bmp.glow : "rgba(255, 255, 255, 0.07)";
                ctx.fill();

                ctx.fillStyle = "#ffd166";
                ctx.fillRect(-7, -bmp.r - 6, 14, 7);

                ctx.beginPath();
                ctx.arc(0, 0, bmp.r, 0, Math.PI * 2);
                ctx.fillStyle = bmp.color;
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = "#ffffff";
                ctx.stroke();

                ctx.font = "18px system-ui, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(bmp.icon, 0, 1);
                ctx.restore();
            }

            // Batteurs
            for (const f of this.#flippers) {
                const tipX = f.pivotX + Math.cos(f.angle) * f.len;
                const tipY = f.pivotY + Math.sin(f.angle) * f.len;
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(f.pivotX, f.pivotY);
                ctx.lineTo(tipX, tipY);
                ctx.lineWidth = 14;
                ctx.lineCap = "round";
                ctx.strokeStyle = "#ff2a5f";
                ctx.stroke();

                ctx.lineWidth = 6;
                ctx.strokeStyle = "#ffd166";
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(f.pivotX, f.pivotY, 6, 0, Math.PI * 2);
                ctx.fillStyle = "#ffffff";
                ctx.fill();
                ctx.restore();
            }

            // Traînée de la bille
            for (let i = 0; i < this.#ball.trail.length; i++) {
                const pt = this.#ball.trail[i];
                const ratio = (i + 1) / this.#ball.trail.length;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, BALL_R * ratio * 0.85, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 209, 102, ${ratio * 0.28})`;
                ctx.fill();
            }

            // Bille
            if (this.#gameState !== "GAMEOVER") {
                const bGrad = ctx.createRadialGradient(
                    this.#ball.x - 4, this.#ball.y - 4, 2,
                    this.#ball.x, this.#ball.y, BALL_R
                );
                bGrad.addColorStop(0, "#ffffff");
                bGrad.addColorStop(0.55, "#e2e8f0");
                bGrad.addColorStop(1, "#64748b");
                ctx.beginPath();
                ctx.arc(this.#ball.x, this.#ball.y, BALL_R, 0, Math.PI * 2);
                ctx.fillStyle = bGrad;
                ctx.fill();
            }

            // Étincelles
            for (const p of this.#particles) {
                ctx.globalAlpha = Math.max(0, p.life * 1.4);
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Popups de points
            ctx.font = "900 15px ui-monospace, monospace";
            ctx.textAlign = "center";
            for (const pop of this.#popups) {
                ctx.globalAlpha = Math.max(0, pop.life);
                ctx.fillStyle = pop.color;
                ctx.fillText(pop.text, pop.x, pop.y);
            }
            ctx.globalAlpha = 1;

            // Écran Game Over
            if (this.#gameState === "GAMEOVER") {
                ctx.fillStyle = "rgba(6, 8, 18, 0.82)";
                ctx.fillRect(TABLE_X, 16, TABLE_W, H - 32);

                ctx.textAlign = "center";
                ctx.fillStyle = "#ff2a5f";
                ctx.font = "900 42px system-ui, sans-serif";
                ctx.fillText("PLUS DE BILLES !", 625, 320);

                ctx.fillStyle = "#ffd166";
                ctx.font = "800 22px ui-monospace, monospace";
                ctx.fillText(`SCORE FINAL : ${this.#score}`, 625, 368);

                ctx.fillStyle = "#cbd5e1";
                ctx.font = "700 15px system-ui, sans-serif";
                ctx.fillText("Appuie sur Espace ou clique pour relancer", 625, 415);
            }

            ctx.restore();
        }

        #drawSleigh(ctx) {
            const bob = Math.sin(this.#clock * 3.5) * 6;
            ctx.save();
            ctx.translate(this.#sleigh.x, this.#sleigh.y + bob);
            ctx.scale(this.#sleigh.dir, 1);

            ctx.strokeStyle = "rgba(255, 209, 102, 0.35)";
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(-65, 6);
            ctx.lineTo(-20, 6);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = "#ffd166";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-18, 12);
            ctx.lineTo(18, 12);
            ctx.quadraticCurveTo(26, 12, 24, 5);
            ctx.stroke();

            ctx.fillStyle = "#ff2a5f";
            ctx.beginPath();
            ctx.roundRect(-16, -2, 32, 12, 4);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(-2, -7, 6, 0, Math.PI * 2);
            ctx.fillStyle = "#ffcdb2";
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-8, -9);
            ctx.lineTo(4, -9);
            ctx.lineTo(-4, -18);
            ctx.closePath();
            ctx.fillStyle = "#ff2a5f";
            ctx.fill();

            ctx.fillStyle = "#b45309";
            ctx.beginPath();
            ctx.ellipse(34, 4, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(41, -1, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(46, -1, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = "#ff2a5f";
            ctx.fill();

            ctx.restore();
        }

        #drawBackgroundTree(ctx) {
            ctx.save();
            ctx.translate(625, 345);

            ctx.fillStyle = "rgba(120, 53, 15, 0.45)";
            ctx.fillRect(-14, -15, 28, 30);

            const tiers = [
                { y: -15, w: 125, h: 75 },
                { y: -65, w: 100, h: 70 },
                { y: -115, w: 72, h: 65 }
            ];
            for (const tier of tiers) {
                ctx.beginPath();
                ctx.moveTo(0, tier.y - tier.h);
                ctx.lineTo(-tier.w, tier.y);
                ctx.lineTo(tier.w, tier.y);
                ctx.closePath();
                ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = "rgba(52, 211, 153, 0.24)";
                ctx.stroke();
            }

            const bulbColors = ["#ff2a5f", "#ffd166", "#00f5a0", "#38bdf8"];
            const bulbs = [
                [-45, -30], [45, -30], [0, -35],
                [-32, -80], [32, -80], [0, -85],
                [-18, -130], [18, -130]
            ];
            bulbs.forEach(([bx, by], idx) => {
                const on = Math.sin(this.#clock * 5 + idx) > 0;
                ctx.beginPath();
                ctx.arc(bx, by, on ? 5 : 3.5, 0, Math.PI * 2);
                ctx.fillStyle = bulbColors[idx % bulbColors.length];
                ctx.globalAlpha = on ? 0.85 : 0.25;
                ctx.fill();
            });
            ctx.globalAlpha = 1;
            ctx.restore();
        }

        #drawSpinner(ctx) {
            const sp = this.#spinner;
            ctx.save();
            ctx.translate(sp.x, sp.y);
            ctx.rotate(sp.angle);

            for (let i = 0; i < 2; i++) {
                ctx.rotate((i * Math.PI) / 2);
                ctx.beginPath();
                ctx.moveTo(-sp.armLen, 0);
                ctx.lineTo(sp.armLen, 0);
                ctx.lineWidth = 9;
                ctx.lineCap = "round";
                ctx.strokeStyle = "#ffffff";
                ctx.stroke();

                ctx.setLineDash([10, 10]);
                ctx.strokeStyle = "#ff2a5f";
                ctx.stroke();
                ctx.setLineDash([]);
            }

            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fillStyle = "#ffd166";
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#0f172a";
            ctx.stroke();

            ctx.restore();
        }

        #drawSidePanels(ctx) {
            // Panneau Gauche
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(32, 48, 286, H - 130, 26);
            ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#334155";
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.fillStyle = "#ff2a5f";
            ctx.font = "900 74px system-ui, sans-serif";
            ctx.fillText("404", 175, 138);

            ctx.fillStyle = "#ffd166";
            ctx.font = "800 14px system-ui, sans-serif";
            ctx.fillText("SECTEUR POLAIRE PERDU", 175, 175);

            ctx.fillStyle = "#090d1a";
            ctx.beginPath();
            ctx.roundRect(57, 215, 236, 92, 16);
            ctx.fill();
            ctx.strokeStyle = "#ffd166";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.fillStyle = "#94a3b8";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.fillText("SCORE FLOCONS", 175, 242);

            ctx.fillStyle = "#ffd166";
            ctx.font = "900 34px ui-monospace, monospace";
            ctx.fillText(String(this.#score).padStart(6, "0"), 175, 282);

            ctx.fillStyle = "#94a3b8";
            ctx.font = "800 12px system-ui, sans-serif";
            ctx.fillText(`RECORD : ${String(this.#bestScore).padStart(6, "0")}`, 175, 342);

            ctx.fillStyle = "#e2e8f0";
            ctx.font = "800 13px system-ui, sans-serif";
            ctx.fillText("BILLES RESTANTES", 175, 405);

            for (let i = 0; i < 3; i++) {
                const bx = 130 + i * 45;
                ctx.beginPath();
                ctx.arc(bx, 442, 13, 0, Math.PI * 2);
                ctx.fillStyle = i < this.#ballsLeft ? "#00f5a0" : "rgba(255, 255, 255, 0.1)";
                ctx.fill();
                ctx.lineWidth = 2;
                ctx.strokeStyle = i < this.#ballsLeft ? "#ffffff" : "#334155";
                ctx.stroke();
            }

            ctx.fillStyle = "#00f5a0";
            ctx.font = "900 28px ui-monospace, monospace";
            ctx.fillText(`MULTI x${this.#multi}`, 175, 525);
            ctx.restore();

            // Panneau Droite
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(962, 48, 286, H - 130, 26);
            ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#334155";
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.fillStyle = "#ffd166";
            ctx.font = "900 18px system-ui, sans-serif";
            ctx.fillText("ATELIER DU FLIPPER", 1105, 105);

            const legend = [
                { icon: "⭐", title: "Étoile du Sapin", pts: "500 PTS" },
                { icon: "🎁", title: "Cadeau Surprise", pts: "300 PTS" },
                { icon: "🎄", title: "Boules de Noël", pts: "250 PTS" },
                { icon: "🍪", title: "Pain d'Épices", pts: "+1 MULTI" },
                { icon: "🍬", title: "Moulin Rotatif", pts: "75 PTS" }
            ];

            legend.forEach((item, idx) => {
                const y = 165 + idx * 78;
                ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
                ctx.beginPath();
                ctx.roundRect(985, y - 24, 240, 56, 14);
                ctx.fill();

                ctx.font = "24px system-ui, sans-serif";
                ctx.textAlign = "left";
                ctx.fillText(item.icon, 1001, y + 8);

                ctx.fillStyle = "#f8fafc";
                ctx.font = "800 13px system-ui, sans-serif";
                ctx.fillText(item.title, 1039, y);

                ctx.fillStyle = "#00f5a0";
                ctx.font = "800 12px ui-monospace, monospace";
                ctx.fillText(item.pts, 1039, y + 18);
            });

            ctx.restore();
        }
    }

    customElements.define("krampus-pinball", KrampusPinball);
})();