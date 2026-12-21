// DOM 요소
const lobbyView = document.getElementById('lobbyView');
const gameView = document.getElementById('gameView');
const gameTitle = document.getElementById('gameTitle');
const gameSubtitle = document.getElementById('gameSubtitle');
const timerBadge = document.getElementById('timerBadge');
const ffBadge = document.getElementById('ffBadge');
const resultsGrid = document.getElementById('resultsGrid');

const canvas = document.getElementById('timelineCanvas');
const ctx = canvas.getContext('2d');
const startOverlay = document.getElementById('startOverlay');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const ffBtn = document.getElementById('ffBtn');
const backBtn = document.getElementById('backBtn');

// 데이터 풀
const JOBS = [
    "왕", "여왕", "대통령", "국무총리", "도둑", "도적", "암살자", "용사", "마법사", "연금술사",
    "대장장이", "기사", "궁수", "사제", "해적", "선장", "탐험가", "고고학자", "우주비행사", "천문학자",
    "의사", "외과의사", "한의사", "수의사", "약사", "간호사", "변호사", "판사", "검사", "경찰관",
    "형사", "소방관", "군인", "특수부대원", "파일럿", "승무원", "기관사", "요리사", "파티시에", "바리스타",
    "소믈리에", "농부", "어부", "목수", "건축가", "인테리어 디자이너", "토목기사", "프로그래머", "화이트해커", "게임개발자",
    "AI 연구원", "데이터 과학자", "교사", "대학교수", "유치원 교사", "운동선수", "축구선수", "야구선수", "프로게이머", "격투기 선수",
    "가수", "아이돌", "배우", "영화감독", "작곡가", "피아니스트", "화가", "웹툰작가", "소설가", "시인",
    "기자", "아나운서", "유튜버", "스트리머", "사진작가", "패션디자이너", "모델", "메이크업 아티스트", "미용사", "조향사",
    "회계사", "세무사", "펀드매니저", "은행원", "부동산 중개인", "마케터", "CEO", "창업가", "외교관", "통역사",
    "사서", "큐레이터", "경호원", "탐정", "마술사", "서커스 단원", "점술가", "백수", "재벌 2세", "모험가"
];

const MBTIS = [
    "ISTJ", "ISFJ", "INFJ", "INTJ",
    "ISTP", "ISFP", "INFP", "INTP",
    "ESTP", "ESFP", "ENFP", "ENTP",
    "ESTJ", "ESFJ", "ENFJ", "ENTJ"
];

const SPORTS = [
    "씨름", "축구", "야구", "농구", "배구", "테니스", "배드민턴", "탁구",
    "복싱", "태권도", "유도", "레슬링", "주짓수", "검도", "펜싱", "양궁",
    "사격", "수영", "육상(100m)", "마라톤", "역도", "체조", "골프", "볼링",
    "당구", "팔씨름", "줄다리기", "피구", "족구", "아이스하키", "스키", "스노보드",
    "스케이트보드", "클라이밍", "사이클", "승마", "조정", "e스포츠", "체스", "바둑"
];

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
}

function getBaseSteps() {
    return [
        { label: "성별", gen: () => (Math.random() < 0.5 ? "남자" : "여자") },
        { label: "나이", gen: () => randInt(14, 100) + "세" },
        { label: "키", gen: () => randInt(100, 300) + "cm" },
        { label: "몸무게", gen: () => randInt(40, 110) + "kg" },
        { label: "직업", gen: () => pick(JOBS) }
    ];
}

const MODES = {
    life: {
        title: "1. 내 삶은?",
        subtitle: "수직선의 7개 관문을 30초 동안 통과하며 프로필을 결정합니다",
        steps: [
            ...getBaseSteps(),
            { label: "MBTI", gen: () => pick(MBTIS) },
            { label: "운 수치", gen: () => randInt(1, 100) + "점", highlight: true }
        ]
    },
    spouse: {
        title: "2. 나의 아내/남편은?",
        subtitle: "미래의 배우자 스펙과 실제 결혼 여부를 30초 동안 확인합니다",
        steps: [
            ...getBaseSteps(),
            { label: "MBTI", gen: () => pick(MBTIS) },
            { label: "운 수치", gen: () => randInt(1, 100) + "점" },
            { label: "결혼 여부", gen: () => (Math.random() < 0.5 ? "결혼함 (기혼)" : "안 함 (미혼)"), highlight: true }
        ]
    },
    lover: {
        title: "3. 나의 여친/남친은?",
        subtitle: "연인의 스펙과 전 애인 수, 현재 애인 수를 30초 동안 확인합니다",
        steps: [
            ...getBaseSteps(),
            { label: "MBTI", gen: () => pick(MBTIS) },
            { label: "운 수치", gen: () => randInt(1, 100) + "점" },
            { label: "전 애인 수", gen: () => randInt(0, 5) + "명", highlight: true },
            { label: "지금 애인 수", gen: () => randInt(0, 5) + "명", highlight: true }
        ]
    },
    rival: {
        title: "4. 나와 겨룰 상대는? (운동)",
        subtitle: "상대의 피지컬·직업과 대결할 운동 종목을 30초 동안 뽑습니다",
        steps: [
            ...getBaseSteps(),
            { label: "대결 종목", gen: () => pick(SPORTS), highlight: true }
        ]
    }
};

// 시간 기반 이동 설정 (기본 30초 = 30,000ms, 빨리감기 시 4배속)
const TOTAL_DURATION_MS = 30000;
const FAST_FORWARD_MULTIPLIER = 4;
const startX = 55;
const endX = 1085;
const lineY = 165;

let currentScreen = 'LOBBY'; // 'LOBBY' | 'GAME'
let currentModeKey = 'life';
let gameState = 'IDLE'; // 'IDLE' | 'RUNNING' | 'FINISHED'

let playerX = startX;
let virtualElapsedMs = 0;
let lastFrameTime = null;
let isFastForward = false;
let nodes = [];
let animationId = null;

function formatSeconds(sec) {
    const clamped = Math.max(0, Math.min(30, Math.floor(sec)));
    const m = String(Math.floor(clamped / 60)).padStart(2, '0');
    const s = String(clamped % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function updateTimerDisplay(elapsedMs) {
    const elapsedSec = elapsedMs / 1000;
    timerBadge.textContent = `${formatSeconds(elapsedSec)} / 00:30`;
}

function setFastForward(active) {
    isFastForward = active;
    if (active && gameState === 'RUNNING') {
        ffBadge.classList.add('active');
        ffBtn.classList.add('active');
    } else {
        ffBadge.classList.remove('active');
        ffBtn.classList.remove('active');
    }
}

function switchScreen(screen) {
    currentScreen = screen;
    setFastForward(false);
    if (screen === 'LOBBY') {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        gameView.classList.remove('active');
        lobbyView.classList.add('active');
    } else {
        lobbyView.classList.remove('active');
        gameView.classList.add('active');
    }
}

function selectMode(modeKey) {
    currentModeKey = modeKey;
    const mode = MODES[modeKey];
    gameTitle.textContent = mode.title;
    gameSubtitle.textContent = mode.subtitle;

    resultsGrid.innerHTML = '';
    mode.steps.forEach((step, idx) => {
        const card = document.createElement('div');
        card.className = 'stat-card' + (step.highlight ? ' highlight' : '');
        card.id = `card-${idx}`;

        const label = document.createElement('span');
        label.className = 'stat-label';
        label.textContent = `${idx + 1}. ${step.label}`;

        const val = document.createElement('strong');
        val.className = 'stat-value';
        val.id = `val-${idx}`;
        val.textContent = '-';

        card.appendChild(label);
        card.appendChild(val);
        resultsGrid.appendChild(card);
    });

    switchScreen('GAME');
    resetGame();
}

function setupNodes() {
    const steps = MODES[currentModeKey].steps;
    const count = steps.length;
    const firstNodeX = 145;
    const lastNodeX = 1015;
    const gap = count > 1 ? (lastNodeX - firstNodeX) / (count - 1) : 0;

    nodes = steps.map((step, i) => ({
        index: i,
        x: firstNodeX + gap * i,
        y: lineY,
        radius: count >= 9 ? 19 : 22,
        label: step.label,
        value: step.gen(),
        highlight: !!step.highlight,
        passed: false,
        pulse: 0
    }));
}

function resetGame() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    gameState = 'IDLE';
    playerX = startX;
    virtualElapsedMs = 0;
    lastFrameTime = null;
    setFastForward(false);
    updateTimerDisplay(0);
    setupNodes();

    nodes.forEach((_, i) => {
        const card = document.getElementById(`card-${i}`);
        const val = document.getElementById(`val-${i}`);
        if (card && val) {
            card.classList.remove('revealed');
            val.textContent = '-';
        }
    });

    startOverlay.classList.remove('hidden');
    draw();
}

function startGame() {
    if (currentScreen !== 'GAME' || gameState !== 'IDLE') return;
    gameState = 'RUNNING';
    virtualElapsedMs = 0;
    lastFrameTime = performance.now();
    startOverlay.classList.add('hidden');
    if (isFastForward) {
        ffBadge.classList.add('active');
        ffBtn.classList.add('active');
    }
    animationId = requestAnimationFrame(loop);
}

function revealNode(node) {
    node.passed = true;
    node.pulse = 1.0;
    const card = document.getElementById(`card-${node.index}`);
    const val = document.getElementById(`val-${node.index}`);
    if (card && val) {
        card.classList.add('revealed');
        val.textContent = node.value;
    }
}

function update(now) {
    const rawDtMs = lastFrameTime ? (now - lastFrameTime) : 16;
    lastFrameTime = now;
    const dtSec = rawDtMs / 1000;

    if (gameState === 'RUNNING') {
        const speedMultiplier = isFastForward ? FAST_FORWARD_MULTIPLIER : 1;
        virtualElapsedMs += rawDtMs * speedMultiplier;

        const progress = Math.min(1, virtualElapsedMs / TOTAL_DURATION_MS);
        playerX = startX + (endX - startX) * progress;
        updateTimerDisplay(virtualElapsedMs);

        nodes.forEach(node => {
            if (!node.passed && playerX >= node.x) {
                revealNode(node);
            }
        });

        if (progress >= 1) {
            playerX = endX;
            gameState = 'FINISHED';
            setFastForward(false);
            updateTimerDisplay(TOTAL_DURATION_MS);
        }
    }

    nodes.forEach(node => {
        if (node.pulse > 0) {
            node.pulse = Math.max(0, node.pulse - dtSec * 1.6);
        }
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. 배경 수직선
    ctx.beginPath();
    ctx.moveTo(startX, lineY);
    ctx.lineTo(endX, lineY);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. 진행 선
    ctx.beginPath();
    ctx.moveTo(startX, lineY);
    ctx.lineTo(playerX, lineY);
    ctx.strokeStyle = isFastForward && gameState === 'RUNNING' ? '#facc15' : '#38bdf8';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 3. 관문 동그라미 그리기
    const isDense = nodes.length >= 9;

    nodes.forEach(node => {
        if (node.pulse > 0) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius + (1 - node.pulse) * 24, 0, Math.PI * 2);
            ctx.strokeStyle = node.highlight
                ? `rgba(250, 204, 21, ${node.pulse})`
                : `rgba(56, 189, 248, ${node.pulse})`;
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        if (node.passed) {
            ctx.fillStyle = node.highlight ? '#b45309' : '#0284c7';
        } else {
            ctx.fillStyle = '#0f172a';
        }
        ctx.fill();

        ctx.lineWidth = 4;
        if (node.passed) {
            ctx.strokeStyle = node.highlight ? '#facc15' : '#38bdf8';
        } else {
            ctx.strokeStyle = node.highlight ? '#ca8a04' : '#94a3b8';
        }
        ctx.stroke();

        // 위쪽 항목 이름
        ctx.fillStyle = node.passed
            ? (node.highlight ? '#fde047' : '#7dd3fc')
            : '#94a3b8';
        ctx.font = isDense ? '600 12px sans-serif' : '600 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.label, node.x, node.y - 36);

        // 통과 후 아래쪽 값 표시
        if (node.passed) {
            ctx.fillStyle = node.highlight ? '#fef08a' : '#ffffff';
            ctx.font = isDense ? 'bold 14px sans-serif' : 'bold 15px sans-serif';
            ctx.fillText(node.value, node.x, node.y + 50);
        } else {
            ctx.fillStyle = '#475569';
            ctx.font = 'bold 14px sans-serif';
            ctx.fillText('?', node.x, node.y + 5);
        }
    });

    // 4. 내 원 (플레이어)
    ctx.save();
    ctx.beginPath();
    ctx.arc(playerX, lineY, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = isFastForward && gameState === 'RUNNING' ? 24 : 15;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
}

function loop(now) {
    update(now);
    draw();
    if (gameState === 'RUNNING' || nodes.some(n => n.pulse > 0)) {
        animationId = requestAnimationFrame(loop);
    }
}

// 로비 카드 클릭 이벤트
document.querySelectorAll('.mode-card').forEach(btn => {
    btn.addEventListener('click', () => {
        selectMode(btn.dataset.mode);
    });
});

// 게임 컨트롤 이벤트
startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);
backBtn.addEventListener('click', () => switchScreen('LOBBY'));

// 빨리감기 버튼 마우스/터치 홀드 지원
ffBtn.addEventListener('mousedown', () => setFastForward(true));
ffBtn.addEventListener('mouseup', () => setFastForward(false));
ffBtn.addEventListener('mouseleave', () => setFastForward(false));
ffBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    setFastForward(true);
});
ffBtn.addEventListener('touchend', () => setFastForward(false));

// 키보드 이벤트
window.addEventListener('keydown', (e) => {
    if (currentScreen !== 'GAME') return;

    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'IDLE') {
            startGame();
        }
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft') {
        e.preventDefault();
        setFastForward(true);
    } else if (e.key === 'r' || e.key === 'R' || e.key === 'ㄱ') {
        resetGame();
    } else if (e.key === 'Escape') {
        switchScreen('LOBBY');
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft') {
        setFastForward(false);
    }
});

window.addEventListener('blur', () => setFastForward(false));
