let ticketCount = 0;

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


const generate = document.querySelector('.generate-btn');


generate.addEventListener('click', () => {

    const win = [];

    while (win.length < 7) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (win.includes(num) == false) {
            win.push(num);
        }
    }   
    const spans = document.querySelectorAll('.numbers-display span:not(.plus)');

    spans.forEach((span, index) => {
        span.textContent = win[index];
    });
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

