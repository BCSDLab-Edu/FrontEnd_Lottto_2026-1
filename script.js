let ticketCount = 1;

function render() {
    document.querySelector('.qty-value').textContent = ticketCount;
    
    document.querySelector('.buy-btn').textContent = 
        `로또 ${ticketCount}개 구매 — ₩${ticketCount * 1000}`;
}
render();

const qtyPlus = document.querySelector('#qty-plus');
const qtyMinus = document.querySelector('#qty-minus');

    // 2단계: 그 요소에 이벤트 붙이기
qtyPlus.addEventListener('click', () => {
    ticketCount++;
    render();
});

qtyMinus.addEventListener('click', () => {

    if (ticketCount === 0 ){
        return;
    }

    ticketCount--;
    render();
});



//당첨 번호 생성하기

let winNumbers = [];
const generate = document.querySelector('.generate-btn');

generate.addEventListener('click', () => {
    winNumbers = []; // 기존 배열 초기화

    while (winNumbers.length < 7) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!winNumbers.includes(num)) {
            winNumbers.push(num);
        }
    }

    const spans = document.querySelectorAll('.numbers-display span:not(.plus)');
    spans.forEach((span, index) => {
        span.textContent = winNumbers[index];
    });

    updateCheckBtn();

});




// 버튼 제작 

const gridContainer = document.getElementById('numberGrid');
    for (let i = 1; i <= 45; i++) {
        const btn = document.createElement('button');
        btn.classList.add('num-btn');
        btn.textContent = i;
        gridContainer.appendChild(btn);
    }


//자동 생성
const auto = document.querySelector('.auto-btn');


auto.addEventListener('click', () => {

    // 기존 selected 초기화
    document.querySelectorAll('.num-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    manualSelect = []; // 배열도 초기화

    while (manualSelect.length < 6) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (!manualSelect.includes(num)) {
            manualSelect.push(num);
        }
    }

    document.querySelectorAll('.num-btn').forEach(btn => {
        if (manualSelect.includes(Number(btn.textContent))) {
            btn.classList.add('selected');
        }
    });
});

// 리셋 버튼

const reset = document.querySelector('.reset-btn');


reset.addEventListener('click', () => {

    document.querySelectorAll('.num-btn').forEach(btn => {
        btn.classList.remove('selected');
    });


});


//손수 선택


let manualSelect = [];

document.querySelectorAll('.num-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            manualSelect = manualSelect.filter(num => num !== Number(btn.textContent));
            
        } else {
            if (manualSelect.length < 6) {
                btn.classList.add('selected');
                manualSelect.push(Number(btn.textContent));
            }
        }
    });
});




let lottoList = []; 


function renderMyLotto() {
    const totalCount = lottoList.reduce((sum, lotto) => sum + lotto.count, 0);
    document.querySelector('.lotto-count').textContent = `${totalCount}개`;

    const container = document.querySelector('.my-lotto');
    
    // 개수 업데이트
    document.querySelector('.lotto-count').textContent = `${lottoList.length}개`;
    
    // empty-state 숨기기/보이기
    const emptyState = document.querySelector('.empty-state');
    emptyState.style.display = lottoList.length === 0 ? 'block' : 'none';
    
    // 로또 카드 목록 렌더링 (기존 목록 지우고 다시 그리기)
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


    // check-btn 바로 앞에 삽입
    const checkBtn = document.querySelector('.check-btn');
    container.insertBefore(list, checkBtn);

    updateCheckBtn();
}


document.querySelector('.buy-btn').addEventListener('click', () => {
    if (manualSelect.length !== 6) {
        alert('번호 6개를 선택해주세요!');
        return;
    }
    
    lottoList.push({
        numbers: [...manualSelect],
        count: ticketCount
    });    
    // 초기화
    manualSelect = [];
    document.querySelectorAll('.num-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    renderMyLotto();
});




//당첨순위판정로직
// 당첨 번호 (win 배열에서 앞 6개 = 일반, 마지막 = 보너스)
// win[0]~win[5] = 일반번호, win[6] = 보너스

function getRank(myNumbers, winNumbers) {
    const normal = winNumbers.slice(0, 6);
    const bonus = winNumbers[6];
    
    const matchCount = myNumbers.filter(n => normal.includes(n)).length;
    const bonusMatch = myNumbers.includes(bonus);
    
    if (matchCount === 6) return 1;
    if (matchCount === 5 && bonusMatch) return 2;
    if (matchCount === 5) return 3;
    if (matchCount === 4) return 4;
    if (matchCount === 3) return 5;
    return 0;
}

const prizeTable = {
    1: 2_000_000_000,
    2: 500_000_000,
    3: 10_000_000,
    4: 500_000,
    5: 5_000,
    0: 0
};

function calcResult() {
    // 순위별 당첨 수 초기화
    const rankCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 0: 0 };

    lottoList.forEach(lotto => {
        const rank = getRank(lotto.numbers, winNumbers);
        rankCount[rank] += lotto.count; // count 장 수만큼 더하기
    });

    // 순위별 당첨금 합산
    let total = 0;
    for (const rank in rankCount) {
        total += prizeTable[rank] * rankCount[rank];
    }

    return { rankCount, total };
}


//로또 당첨 번호 활성화 

function updateCheckBtn() {
    const checkBtn = document.querySelector('.check-btn');
    if (lottoList.length > 0 && winNumbers.length > 0) {
        checkBtn.disabled = false;
        checkBtn.style.cursor = 'pointer';
    } else {
        checkBtn.disabled = true;
    }
}


document.querySelector('.check-btn').addEventListener('click', () => {
    console.log(calcResult()); // 일단 테스트
});