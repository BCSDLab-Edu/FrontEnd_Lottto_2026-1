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

    document.querySelectorAll('.num-btn').forEach(btn => {
        btn.classList.remove('selected');
    });


    const autoSelect = [];

    while (autoSelect.length < 6) {
        const num = Math.floor(Math.random() * 45) + 1;
        if (autoSelect.includes(num) == false) {
            autoSelect.push(num);
        }
    }   

    document.querySelectorAll('.num-btn').forEach(btn => {
        if (autoSelect.includes(Number(btn.textContent))) {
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