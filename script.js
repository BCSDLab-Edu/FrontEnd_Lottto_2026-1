// ───── 상태 변수 ─────
let ticketCount = 1;       // 구매할 로또 장 수
let manualSelect = [];     // 사용자가 직접 선택한 번호 목록 
let winNumbers = [];       // 당첨 번호 7개 
let lottoList = [];        // 구매한 로또 목록 { numbers, count } 



// ───── 구매 수량 / 금액 렌더 ─────
// ticketCount가 바뀔 때마다 호출해서 화면을 최신 상태로 갱신
function render() {
    document.querySelector('.qty-value').textContent = ticketCount;
    document.querySelector('.buy-btn').textContent =
        `로또 ${ticketCount}개 구매 — ₩${ticketCount * 1000}`;
}
render(); 

document.querySelector('#qty-plus').addEventListener('click', () => {
    ticketCount++;
    render();
});

document.querySelector('#qty-minus').addEventListener('click', () => {
    if (ticketCount === 0) return; // 0 아래로는 내려가지 않도록 함
    ticketCount--;
    render();
});

// ───── 1~45 버튼 생성 ─────
// HTML에 버튼을 하나하나 쓰는 대신 JS로 반복 생성
const gridContainer = document.getElementById('numberGrid');
for (let i = 1; i <= 45; i++) {
    const btn = document.createElement('button');
    btn.classList.add('num-btn');
    btn.textContent = i;
    gridContainer.appendChild(btn);
}

// ───── 수동 번호 선택 ─────
document.querySelectorAll('.num-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.classList.contains('selected')) {
            // 이미 선택된 버튼 → 해제
            btn.classList.remove('selected');
            // filter로 해당 번호만 배열에서 제거
            manualSelect = manualSelect.filter(num => num !== Number(btn.textContent));
        } else {
            // 6개 미만일 때만 추가 (최대 6개 제한)
            if (manualSelect.length < 6) {
                btn.classList.add('selected');
                manualSelect.push(Number(btn.textContent));
            }
        }
    });
});

// ───── 자동 생성 ─────
document.querySelector('.auto-btn').addEventListener('click', () => {
    // 기존 선택 초기화 (UI + 배열 둘 다)
    document.querySelectorAll('.num-btn').forEach(btn => btn.classList.remove('selected'));
    manualSelect = [];

    // 중복 없이 6개가 될 때까지 반복 (while + includes 조합)
    while (manualSelect.length < 6) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!manualSelect.includes(num)) manualSelect.push(num);
    }

    // 생성된 번호에 해당하는 버튼에 selected 클래스 추가
    document.querySelectorAll('.num-btn').forEach(btn => {
        if (manualSelect.includes(Number(btn.textContent))) {
            btn.classList.add('selected');
        }
    });
});

// ───── 초기화 ─────
document.querySelector('.reset-btn').addEventListener('click', () => {
    document.querySelectorAll('.num-btn').forEach(btn => btn.classList.remove('selected'));
    manualSelect = []; 
});

// ───── 당첨 번호 생성 ─────
document.querySelector('.generate-btn').addEventListener('click', () => {
    winNumbers = [];

    // 로또 규칙: 1~45 중 중복 없이 7개 (6개 + 보너스 1개)
    while (winNumbers.length < 7) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!winNumbers.includes(num)) winNumbers.push(num);
    }

    // .plus 클래스(+기호)를 제외한 span에만 번호 표시
    document.querySelectorAll('.numbers-display span:not(.plus)').forEach((span, i) => {
        span.textContent = winNumbers[i];
    });

    //문구 변경
    document.querySelector('.winning-sub').textContent = '이번 주 당첨 번호입니다.';


    updateCheckBtn(); // 당첨번호가 생겼으니 버튼 활성화 여부 재확인
});

// ───── 내 로또 렌더 ─────
function renderMyLotto() {
    // 장 수 합계: reduce로 count를 누산
    const totalCount = lottoList.reduce((sum, lotto) => sum + lotto.count, 0);
    document.querySelector('.lotto-count').textContent = `${totalCount}개`;

    // 로또가 없으면 빈 상태 메시지 표시
    const emptyState = document.querySelector('.empty-state');
    emptyState.style.display = lottoList.length === 0 ? 'block' : 'none';

    // 기존 목록 제거 후 새로 그리기 
    document.querySelector('.lotto-list')?.remove();

    const list = document.createElement('div');
    list.classList.add('lotto-list');

    lottoList.forEach((lotto, index) => {
        const item = document.createElement('div');
        item.classList.add('lotto-item');
        item.innerHTML = `
            <div>
                <p class="lotto-item-title">로또 #${index + 1} · ${lotto.count}장</p>
                <p class="lotto-item-numbers">${lotto.numbers.join(' • ')}</p>
            </div>
            <span>›</span>
        `;
        list.appendChild(item);
    });

    
    emptyState.insertAdjacentElement('afterend', list);
    updateCheckBtn();
}

// ───── 구매 버튼 ─────
document.querySelector('.buy-btn').addEventListener('click', () => {
    if (manualSelect.length !== 6) {
        alert('번호 6개를 선택해주세요!');
        return;
    }

    
    lottoList.push({ numbers: [...manualSelect], count: ticketCount });

    // 구매 후 선택 초기화
    manualSelect = [];
    document.querySelectorAll('.num-btn').forEach(btn => btn.classList.remove('selected'));

    renderMyLotto();
});

// ───── 당첨 판정 ─────
const prizeTable = {
    1: 2_000_000_000, // 1등: 20억
    2: 500_000_000,   // 2등: 5억
    3: 10_000_000,    // 3등: 1000만
    4: 500_000,       // 4등: 50만
    5: 5_000,         // 5등: 5000원
    0: 0              // 낙첨
};

function getRank(myNumbers, winNumbers) {
    const normal = winNumbers.slice(0, 6); // 앞 6개가 일반 번호
    const bonus = winNumbers[6];           // 마지막이 보너스 번호

    // filter로 일치하는 번호 개수 세기
    const matchCount = myNumbers.filter(n => normal.includes(n)).length;
    const bonusMatch = myNumbers.includes(bonus);

    // 2등 조건: 5개 일치 + 보너스 일치 (순서 중요 — 5개 먼저 체크)
    if (matchCount === 6) return 1;
    if (matchCount === 5 && bonusMatch) return 2;
    if (matchCount === 5) return 3;
    if (matchCount === 4) return 4;
    if (matchCount === 3) return 5;
    return 0;
}


function calcResult() {
    const rankCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 0: 0 };

    lottoList.forEach(lotto => {
        const rank = getRank(lotto.numbers, winNumbers);
        rankCount[rank] += lotto.count; // 같은 번호를 여러 장 구매한 경우 count만큼 더함
    });

    // 각 순위별 당첨금 합산
    let total = 0;
    for (const rank in rankCount) {
        total += prizeTable[rank] * rankCount[rank];
    }

    return { rankCount, total };
}

// ───── 당첨 결과 버튼 활성화 ─────
// 로또도 있고 당첨번호도 있을 때만 버튼 활성화
function updateCheckBtn() {
    const checkBtn = document.querySelector('.check-btn');
    const active = lottoList.length > 0 && winNumbers.length > 0;
    checkBtn.disabled = !active;
    checkBtn.style.cursor = active ? 'pointer' : 'not-allowed';
}

// ───── 모달 ─────
const matchLabels = {
    1: '숫자 6개',
    2: '숫자 5개 + 보너스',
    3: '숫자 5개',
    4: '숫자 4개',
    5: '숫자 3개'
};

function openModal() {
    const { rankCount, total } = calcResult();
    const tbody = document.getElementById('resultTableBody');
    tbody.innerHTML = ''; // 이전 결과 지우고 새로 그리기

    [1, 2, 3, 4, 5].forEach(rank => {
        const count = rankCount[rank];
        const prize = prizeTable[rank] * count;
        const tr = document.createElement('tr');
        if (count > 0) tr.classList.add('hit');
        tr.innerHTML = `
            <td>${rank}등</td>
            <td>${matchLabels[rank]}</td>
            <td>${count}</td>
            <td>₩ ${prize.toLocaleString()}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('totalPrize').textContent = `₩ ${total.toLocaleString()}`;
    document.getElementById('resultModal').classList.add('active');
}

function closeModal() {
    document.getElementById('resultModal').classList.remove('active');
}

document.querySelector('.check-btn').addEventListener('click', openModal);
document.querySelector('.modal-close-btn').addEventListener('click', closeModal);
document.querySelector('.modal-confirm-btn').addEventListener('click', closeModal);

