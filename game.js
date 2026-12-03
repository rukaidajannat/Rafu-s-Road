import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// =====================================
// RAFU'S ROAD 3.0
// Arcade 3D Driving Game
// =====================================

const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc9ed);
scene.fog = new THREE.Fog(0x8bc9ed, 65, 240);

const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, 0.1, 500
);

camera.position.set(0, 6, 13);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

$('game').insertBefore(
    renderer.domElement,
    $('game').firstChild
);

// =====================================
// LIGHTS
// =====================================

scene.add(
    new THREE.HemisphereLight(
        0xe5f7ff, 0x58633f, 2
    )
);

const sunlight = new THREE.DirectionalLight(
    0xffedca, 2.6
);

sunlight.position.set(-35, 55, 25);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.camera.left = -35;
sunlight.shadow.camera.right = 35;
sunlight.shadow.camera.top = 35;
sunlight.shadow.camera.bottom = -35;
scene.add(sunlight);

// =====================================
// MATERIALS
// =====================================

function mat(color, roughness = .65, metalness = 0) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });
}

const roadMat = mat(0x30343c);
const grassMat = mat(0x76a85d);
const lineMat = mat(0xf4f0d8);
const curbRed = mat(0xef5548);
const curbWhite = mat(0xf3f0df);

const curve = z =>
    Math.sin(z * .008) * 4 +
    Math.sin(z * .0025) * 5;

// =====================================
// WORLD
// =====================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 600),
    grassMat
);

ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -.25, -150);
ground.receiveShadow = true;
scene.add(ground);

// Distant mountains

for (let i = 0; i < 13; i++) {

    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(
            12 + Math.random() * 12,
            22 + Math.random() * 20,
            5
        ),
        mat(0x688e9d)
    );

    mountain.position.set(
        (i - 6) * 29,
        8,
        -145 - Math.random() * 35
    );

    mountain.rotation.y = Math.random();
    scene.add(mountain);
}

// Clouds

const clouds = [];

for (let i = 0; i < 12; i++) {

    const cloud = new THREE.Group();

    for (let j = 0; j < 4; j++) {

        const puff = new THREE.Mesh(
            new THREE.SphereGeometry(
                1.5 + Math.random() * 1.5,
                9, 7
            ),
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 1
            })
        );

        puff.position.set(
            j * 1.7,
            Math.random() * .6,
            Math.random()
        );

        cloud.add(puff);
    }

    cloud.position.set(
        (Math.random() - .5) * 150,
        27 + Math.random() * 18,
        -40 - Math.random() * 150
    );

    scene.add(cloud);
    clouds.push(cloud);
}

// =====================================
// ROAD SEGMENTS
// =====================================

const roadSegments = [];

for (let i = 0; i < 38; i++) {

    const z = 20 - i * 8;

    const group = new THREE.Group();

    const road = new THREE.Mesh(
        new THREE.BoxGeometry(15, .2, 8.2),
        roadMat
    );

    road.position.y = 0;
    road.receiveShadow = true;
    group.add(road);

    // Lane markings

    for (const x of [-2.5, 2.5]) {

        const dash = new THREE.Mesh(
            new THREE.BoxGeometry(.13, .04, 3.2),
            lineMat
        );

        dash.position.set(x, .13, 0);
        group.add(dash);
    }

    // Road edges

    for (const x of [-7.55, 7.55]) {

        const edge = new THREE.Mesh(
            new THREE.BoxGeometry(.22, .07, 8.2),
            curbWhite
        );

        edge.position.set(x, .13, 0);
        group.add(edge);
    }

    // Roadside curb stripes

    for (const side of [-1, 1]) {

        for (let j = 0; j < 4; j++) {

            const block = new THREE.Mesh(
                new THREE.BoxGeometry(
                    .32, .09, 1.8
                ),
                j % 2 ? curbRed : curbWhite
            );

            block.position.set(
                side * 7.75,
                .12,
                -3.1 + j * 2
            );

            group.add(block);
        }
    }

    group.position.set(curve(z), 0, z);

    scene.add(group);
    roadSegments.push(group);
}

// =====================================
// ROAD-SIDE ENVIRONMENT
// =====================================

const scenery = [];

function makeTree(x, z) {

    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(.16, .24, 1.7, 8),
        mat(0x795239)
    );

    trunk.position.y = .85;

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 3.2, 7),
        mat(0x247348)
    );

    leaves.position.y = 2.65;

    const upper = new THREE.Mesh(
        new THREE.ConeGeometry(.8, 2.5, 7),
        mat(0x3c9656)
    );

    upper.position.y = 3.5;

    group.add(trunk, leaves, upper);

    group.position.set(curve(z) + x, 0, z);

    scene.add(group);

    return group;
}

function makeRock(x, z) {

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            1 + Math.random() * 1.5, 0
        ),
        mat(0x87958e)
    );

    rock.position.set(curve(z) + x, .4, z);
    rock.scale.y = .65;
    scene.add(rock);

    return rock;
}

for (let i = 0; i < 42; i++) {

    const z = 20 - i * 8;

    scenery.push(
        makeTree(-11 - Math.random() * 2, z),
        makeTree(11 + Math.random() * 2, z - 3)
    );

    if (i % 4 === 0) {
        scenery.push(
            makeRock(-14, z - 4),
            makeRock(14, z - 5)
        );
    }
}

// =====================================
// SPORTS CAR MODEL
// =====================================

const wheelMat = mat(0x11151a, .9);
const rimMat = mat(0xc8d8e1, .3, .8);
const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ec5ec,
    roughness: .16,
    metalness: .2,
    transparent: true,
    opacity: .82
});

function makeCar(color = 0xffd329) {

    const car = new THREE.Group();

    const paint = new THREE.MeshPhysicalMaterial({
        color,
        roughness: .27,
        metalness: .35,
        clearcoat: 1,
        clearcoatRoughness: .15
    });

    // Main body

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, .65, 3.8),
        paint
    );

    body.position.y = .82;
    body.castShadow = true;
    car.add(body);

    // Hood

    const hood = new THREE.Mesh(
        new THREE.BoxGeometry(1.96, .23, 1.4),
        paint
    );

    hood.position.set(0, 1.1, -1.15);
    car.add(hood);

    // Cabin

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, .85, 1.75),
        glassMat
    );

    cabin.position.set(0, 1.49, .15);
    cabin.castShadow = true;
    car.add(cabin);

    // Roof

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.43, .13, 1.48),
        paint
    );

    roof.position.set(0, 1.94, .15);
    car.add(roof);

    // Front bumper

    const bumper = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, .2, .18),
        mat(0x171a20)
    );

    bumper.position.set(0, .48, -1.96);
    car.add(bumper);

    // Rear spoiler

    const spoiler = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, .12, .3),
        mat(0x20252c)
    );

    spoiler.position.set(0, 1.55, 1.72);
    car.add(spoiler);

    // Wheels

    const wheels = [];

    for (const x of [-1.03, 1.03]) {

        for (const z of [-1.25, 1.25]) {

            const wheel = new THREE.Group();

            const tire = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    .42, .42, .27, 20
                ),
                wheelMat
            );

            tire.rotation.z = Math.PI / 2;

            const rim = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    .23, .23, .29, 16
                ),
                rimMat
            );

            rim.rotation.z = Math.PI / 2;

            wheel.add(tire, rim);

            wheel.position.set(x, .46, z);

            car.add(wheel);
            wheels.push(wheel);
        }
    }

    // Headlights and tail lights

    for (const x of [-.7, .7]) {

        const head = new THREE.Mesh(
            new THREE.BoxGeometry(.43, .15, .09),
            new THREE.MeshBasicMaterial({
                color: 0xffffff
            })
        );

        head.position.set(x, .9, -1.95);
        car.add(head);

        const tail = new THREE.Mesh(
            new THREE.BoxGeometry(.4, .15, .09),
            new THREE.MeshBasicMaterial({
                color: 0xff1717
            })
        );

        tail.position.set(x, .88, 1.95);
        car.add(tail);
    }

    // Exhausts

    for (const x of [-.48, .48]) {

        const exhaust = new THREE.Mesh(
            new THREE.CylinderGeometry(
                .11, .13, .22, 12
            ),
            rimMat
        );

        exhaust.rotation.x = Math.PI / 2;
        exhaust.position.set(x, .5, 2.02);
        car.add(exhaust);
    }

    car.userData = { wheels, paint };

    return car;
}

// Player car

const player = makeCar(0xffd329);
scene.add(player);

let playerX = 0;

// =====================================
// TRAFFIC
// =====================================

const traffic = [];

const trafficColors = [
    0x3998ed,
    0xf35c48,
    0xeeeeee,
    0x47bb80,
    0xb477ed,
    0xffa42e
];

function resetTraffic(car, z) {

    const lanes = [-5, 0, 5];

    car.userData.lane =
        lanes[Math.floor(Math.random() * lanes.length)];

    car.position.set(
        curve(z) + car.userData.lane,
        0,
        z
    );
}

for (let i = 0; i < 8; i++) {

    const vehicle = makeCar(
        trafficColors[i % trafficColors.length]
    );

    const scale = .8 + Math.random() * .12;
    vehicle.scale.setScalar(scale);

    scene.add(vehicle);
    resetTraffic(vehicle, -40 - i * 28);

    traffic.push(vehicle);
}

// =====================================
// GOLD COINS
// =====================================

const coins = [];

const coinMat = new THREE.MeshStandardMaterial({
    color: 0xffd328,
    metalness: .8,
    roughness: .2,
    emissive: 0x805000,
    emissiveIntensity: .5
});

function createCoin() {

    const coin = new THREE.Group();

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(.48, .13, 12, 24),
        coinMat
    );

    const center = new THREE.Mesh(
        new THREE.CylinderGeometry(.27, .27, .12, 16),
        coinMat
    );

    center.rotation.x = Math.PI / 2;
    ring.rotation.y = Math.PI / 2;

    const light = new THREE.PointLight(
        0xffd329, 1.2, 4
    );

    coin.add(ring, center, light);

    scene.add(coin);

    return coin;
}

function resetCoin(coin, z) {

    const lanes = [-5, 0, 5];

    const lane =
        lanes[Math.floor(Math.random() * 3)];

    coin.position.set(
        curve(z) + lane,
        1.5,
        z
    );

    coin.visible = true;
}

for (let i = 0; i < 15; i++) {

    const coin = createCoin();

    resetCoin(coin, -35 - i * 17);

    coins.push(coin);
}

// =====================================
// CHECKPOINT GATES
// =====================================

const gates = [];

function createGate() {

    const gate = new THREE.Group();
    const gold = mat(0xd9ff55, .25, .5);

    const left = new THREE.Mesh(
        new THREE.BoxGeometry(.25, 5, .25),
        gold
    );

    const right = left.clone();

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(15.5, .3, .3),
        gold
    );

    left.position.set(-7.5, 2.5, 0);
    right.position.set(7.5, 2.5, 0);
    top.position.y = 5;

    gate.add(left, right, top);

    scene.add(gate);

    return gate;
}

for (let i = 0; i < 3; i++) {

    const gate = createGate();

    gate.position.z = -170 - i * 190;
    gate.position.x = curve(gate.position.z);

    gates.push(gate);
}

// =====================================
// PARTICLE EFFECTS
// =====================================

const particles = [];

function burst(position, color, amount = 20) {

    for (let i = 0; i < amount; i++) {

        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(.075, 7, 7),
            new THREE.MeshBasicMaterial({
                color,
                transparent: true
            })
        );

        particle.position.copy(position);

        particle.userData.velocity =
            new THREE.Vector3(
                (Math.random() - .5) * 5,
                Math.random() * 5,
                (Math.random() - .5) * 5
            );

        particle.userData.life = .8;

        scene.add(particle);
        particles.push(particle);
    }
}

// =====================================
// AUDIO
// =====================================

let audio = null;
let engine = null;
let engineGain = null;
let soundOn = true;

function initAudio() {

    if (!audio) {

        audio = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    if (audio.state === 'suspended') {
        audio.resume();
    }
}

function playSound(freq, duration = .15, type = 'sine') {

    if (!soundOn) return;

    initAudio();

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
        freq, audio.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(50, freq * .55),
        audio.currentTime + duration
    );

    gain.gain.setValueAtTime(.08, audio.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        .001,
        audio.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
}

function startEngine() {

    if (!soundOn || engine) return;

    initAudio();

    engine = audio.createOscillator();
    engineGain = audio.createGain();

    engine.type = 'sawtooth';
    engine.frequency.value = 80;
    engineGain.gain.value = .012;

    engine.connect(engineGain);
    engineGain.connect(audio.destination);

    engine.start();
}

function stopEngine() {

    if (engine) {
        engine.stop();
        engine = null;
        engineGain = null;
    }
}

// =====================================
// GAME VARIABLES
// =====================================

let score = 0;

let wallet = Number(
    localStorage.getItem('rafusRoadCoins') || 0
);

let best = Number(
    localStorage.getItem('rafusRoadBest') || 0
);

let speed = 0;
let nitro = 100;
let running = false;
let elapsed = 0;
let lastTime = 0;
let boost = false;

let cameraMode = 0;
// 0 = chase camera
// 1 = hood camera

let carColor = 0;

const colors = [
    0xffd329,
    0x34a9ff,
    0xff624e,
    0xb57bff,
    0x55dc9a
];

const keys = {};

// =====================================
// HUD
// =====================================

function updateHUD() {

    $('score').textContent =
        String(score).padStart(5, '0');

    $('coins').textContent = wallet;

    $('best').textContent =
        String(best).padStart(5, '0');

    $('speed').textContent =
        Math.round(speed);

    $('nitroText').textContent =
        Math.round(nitro) + '%';

    $('nitroBar').style.width =
        nitro + '%';

    $('checkpoint').textContent =
        'NEXT MILESTONE: ' +
        (Math.floor(score / 1000) + 1) * 1000;
}

updateHUD();

// =====================================
// TOAST
// =====================================

function toast(message) {

    const el = $('toast');

    el.textContent = message;
    el.classList.add('show');

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        el.classList.remove('show');
    }, 1400);
}

// =====================================
// START / END GAME
// =====================================

function startGame() {

    initAudio();

    score = 0;
    speed = 70;
    nitro = 100;
    elapsed = 0;
    playerX = 0;
    boost = false;

    player.position.set(curve(5), 0, 5);

    traffic.forEach((car, i) => {
        resetTraffic(car, -40 - i * 28);
    });

    coins.forEach((coin, i) => {
        resetCoin(coin, -35 - i * 17);
    });

    gates.forEach((gate, i) => {
        gate.position.z = -170 - i * 190;
        gate.position.x = curve(gate.position.z);
    });

    $('overlay').classList.add('hidden');

    startEngine();
    updateHUD();
}

function gameOver() {

    if (!running) return;

    running = false;
    boost = false;

    stopEngine();

    playSound(110, .5, 'sawtooth');

    if (score > best) {

        best = score;

        localStorage.setItem(
            'rafusRoadBest', best
        );
    }

    $('menuMessage').innerHTML =
        `RACE FINISHED!<br>Score: ${score} | Coins: ${wallet} | Best: ${best}`;

    $('startBtn').textContent = 'RACE AGAIN →';

    $('overlay').classList.remove('hidden');

    updateHUD();
}

$('startBtn').addEventListener('click', () => {
    running = true;
    startGame();
});

// =====================================
// CAMERA SWITCH
// =====================================

function switchCamera() {

    cameraMode = 1 - cameraMode;

    $('cameraBtn').textContent =
        cameraMode === 0 ? 'CHASE CAM' : 'HOOD CAM';

    toast(
        cameraMode === 0
            ? 'CHASE CAMERA'
            : 'HOOD CAMERA'
    );
}

$('cameraBtn').addEventListener(
    'click', switchCamera
);

// =====================================
// CAR COLOUR / SOUND
// =====================================

$('soundBtn').addEventListener('click', () => {

    soundOn = !soundOn;

    $('soundBtn').textContent =
        soundOn ? '♫ SOUND ON' : '♪ SOUND OFF';

    if (!soundOn) {
        stopEngine();
    } else if (running) {
        startEngine();
    }
});

// =====================================
// INPUT
// =====================================

function steer(direction) {

    if (!running) return;

    playerX = THREE.MathUtils.clamp(
        playerX + direction * 1.2,
        -5.2, 5.2
    );
}

window.addEventListener('keydown', e => {

    const key = e.key.toLowerCase();

    keys[key] = true;

    if (
        ['arrowleft', 'arrowright', ' '].includes(key)
    ) {
        e.preventDefault();
    }

    if (key === 'c') switchCamera();

    if (key === ' ') boost = true;
});

window.addEventListener('keyup', e => {

    const key = e.key.toLowerCase();

    keys[key] = false;

    if (key === ' ') boost = false;
});

$('leftBtn').addEventListener(
    'pointerdown', () => steer(-1)
);

$('rightBtn').addEventListener(
    'pointerdown', () => steer(1)
);

$('mobileNitro').addEventListener(
    'pointerdown', () => boost = true
);

[
    'pointerup',
    'pointerleave',
    'pointercancel'
].forEach(event => {

    $('mobileNitro').addEventListener(
        event, () => boost = false
    );
});

// =====================================
// MAIN GAME UPDATE
// =====================================

function update(dt) {

    elapsed += dt;

    // Nitro

    const usingNitro = boost && nitro > 0;

    if (usingNitro) {
        nitro = Math.max(0, nitro - dt * 25);
    } else {
        nitro = Math.min(100, nitro + dt * 8);
    }

    const targetSpeed = usingNitro ? 165 : 105;

    speed = THREE.MathUtils.lerp(
        speed,
        targetSpeed,
        Math.min(1, dt * 2)
    );

    const movement =
        speed / 3.6 * dt *
        (usingNitro ? 3.1 : 2.1);

    // Keyboard steering

    if (keys.arrowleft || keys.a) {
        playerX -= dt * 6;
    }

    if (keys.arrowright || keys.d) {
        playerX += dt * 6;
    }

    playerX = THREE.MathUtils.clamp(
        playerX, -5.2, 5.2
    );

    // Player car

    const roadX = curve(5);

    player.position.x = THREE.MathUtils.lerp(
        player.position.x,
        roadX + playerX,
        Math.min(1, dt * 9)
    );

    player.rotation.z = THREE.MathUtils.lerp(
        player.rotation.z,
        -playerX * .035,
        Math.min(1, dt * 8)
    );

    player.rotation.y = THREE.MathUtils.lerp(
        player.rotation.y,
        -playerX * .025,
        Math.min(1, dt * 7)
    );

    player.userData.wheels.forEach(wheel => {
        wheel.rotation.x -= movement * 2;
    });

    // Engine pitch

    if (engine && audio) {
        engine.frequency.setTargetAtTime(
            70 + speed,
            audio.currentTime,
            .08
        );
    }

    // Road

    roadSegments.forEach(segment => {

        segment.position.z += movement;

        if (segment.position.z > 28) {
            segment.position.z -= 304;
        }

        segment.position.x = curve(segment.position.z);
    });

    // Scenery

    scenery.forEach(object => {

        object.position.z += movement * 1.6;

        if (object.position.z > 28) {
            object.position.z -= 330;
        }

        const offsetX = object.userData.side ||
            (object.position.x < curve(object.position.z) ? -12 : 12);

        object.position.x = curve(object.position.z) + offsetX;
    });

    // Traffic

    traffic.forEach(car => {

        car.position.z += movement * .82;

        car.position.x =
            curve(car.position.z) + car.userData.lane;

        car.userData.wheels.forEach(wheel => {
            wheel.rotation.x -= movement;
        });

        if (car.position.z > 12) {

            resetTraffic(
                car,
                -170 - Math.random() * 100
            );

            score += 150;
        }

        // Collision detection

        if (
            Math.abs(car.position.z - 5) < 2.7 &&
            Math.abs(car.position.x - player.position.x) < 2
        ) {
            gameOver();
        }
    });

    // Coins

    coins.forEach(coin => {

        coin.position.z += movement;
        coin.rotation.y += dt * 3;
        coin.position.y =
            1.5 + Math.sin(elapsed * 4 + coin.position.z) * .15;

        if (coin.position.z > 10) {

            resetCoin(
                coin,
                -155 - Math.random() * 100
            );
        }

        if (
            Math.abs(coin.position.z - 5) < 2.3 &&
            Math.abs(coin.position.x - player.position.x) < 1.7
        ) {

            wallet++;
            score += 250;

            localStorage.setItem(
                'rafusRoadCoins', wallet
            );

            playSound(850, .16);

            burst(coin.position, 0xffd328, 18);

            toast('+1 COIN  +250 POINTS');

            resetCoin(
                coin,
                -150 - Math.random() * 100
            );
        }
    });

    // Checkpoints

    gates.forEach(gate => {

        gate.position.z += movement;
        gate.position.x = curve(gate.position.z);

        if (
            gate.position.z > 5 &&
            gate.position.z < 5 + movement + .5
        ) {

            score += 500;
            nitro = Math.min(100, nitro + 30);

            playSound(540, .35, 'triangle');

            burst(
                gate.position,
                0xd8ff55,
                35
            );

            toast('MILESTONE REACHED! +500');

            gate.position.z -= 500;
        }
    });

    // Clouds

    clouds.forEach(cloud => {

        cloud.position.x += dt * .7;

        if (cloud.position.x > 100) {
            cloud.position.x = -100;
        }
    });

    // Nitro exhaust particles

    if (usingNitro && Math.random() < .85) {

        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(.12, 7, 7),
            new THREE.MeshBasicMaterial({
                color: Math.random() > .5
                    ? 0x43dfff
                    : 0xffae37
            })
        );

        particle.position.set(
            player.position.x + (Math.random() - .5) * .6,
            .5,
            7
        );

        particle.userData.velocity =
            new THREE.Vector3(
                (Math.random() - .5),
                .3 + Math.random(),
                3
            );

        particle.userData.life = .4;

        scene.add(particle);
        particles.push(particle);
    }

    // Update all particles

    for (let i = particles.length - 1; i >= 0; i--) {

        const p = particles[i];

        p.position.addScaledVector(
            p.userData.velocity, dt
        );

        p.userData.life -= dt;
        p.scale.multiplyScalar(.97);

        if (p.userData.life <= 0) {

            scene.remove(p);
            p.geometry.dispose();
            p.material.dispose();

            particles.splice(i, 1);
        }
    }

    // Score

    score += Math.floor(
        dt * (usingNitro ? 30 : 15)
    );

    // =================================
    // CAMERA SYSTEM
    // =================================

    const roadCurve = curve(5);

    let targetPosition;
    let lookTarget;

    if (cameraMode === 0) {

        // Third-person chase camera

        targetPosition = new THREE.Vector3(
            player.position.x * .55,
            7.2,
            16.5
        );

        lookTarget = new THREE.Vector3(
            player.position.x,
            1,
            -17
        );

    } else {

        // Hood camera

        targetPosition = new THREE.Vector3(
            player.position.x,
            2.05,
            2.5
        );

        lookTarget = new THREE.Vector3(
            player.position.x,
            1.5,
            -45
        );
    }

    camera.position.lerp(
        targetPosition,
        Math.min(1, dt * 4)
    );

    camera.lookAt(lookTarget);

    camera.fov = THREE.MathUtils.lerp(
        camera.fov,
        usingNitro ? 73 : 65,
        Math.min(1, dt * 3)
    );

    camera.updateProjectionMatrix();

    updateHUD();
}

// =====================================
// RENDER LOOP
// =====================================

function animate(time) {

    requestAnimationFrame(animate);

    const dt = Math.min(
        (time - lastTime) / 1000 || 0,
        .04
    );

    lastTime = time;

    if (running) {
        update(dt);
    }

    renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// =====================================
// RESIZE
// =====================================

window.addEventListener('resize', () => {

    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        innerWidth, innerHeight
    );

    renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.7)
    );
});