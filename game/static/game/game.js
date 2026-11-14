const titleScreen = document.getElementById('title-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');

const startButton = document.getElementById('start-button');
const retryButton = document.getElementById('retry-button');
const titleButton = document.getElementById('title-button');

const tripDisplay = document.getElementById('trip-display');
const floorDisplay = document.getElementById('floor-display');
const weightDisplay = document.getElementById('weight-display');
const scoreDisplay = document.getElementById('score-display');
const timeDisplay = document.getElementById('time-display');
const waitingPassengers =
    document.getElementById('waiting-passengers');
const boardButton = document.getElementById('board-button');
const passengersInside =
    document.getElementById('passengers-inside');
const closeButton = document.getElementById('close-button');
const floorMessage =
    document.getElementById('floor-message');
const nextTripButton =
    document.getElementById('next-trip-button');
const resultRank =
    document.getElementById('result-rank');

const resultTitle =
    document.getElementById('result-title');

const resultPassengers =
    document.getElementById('result-passengers');

const resultComplaints =
    document.getElementById('result-complaints');

const resultWaiting =
    document.getElementById('result-waiting');

const resultWaitingPenalty =
    document.getElementById('result-waiting-penalty');

const resultScore =
    document.getElementById('result-score');

const titleBestScore =
    document.getElementById('title-best-score');

const resultBestScore =
    document.getElementById('result-best-score');

const resultButton =
    document.getElementById('result-button');

const elevatorArea =
    document.getElementById('elevator-area');

const waitingArea =
    document.getElementById('waiting-area');

const waitingTitle =
    document.getElementById('waiting-title');

const weightOverAlert =
    document.getElementById('weight-over-alert');

const elevatorCabin =
    document.getElementById('elevator-cabin');

let currentTrip = 1;
let currentFloor = 10;
let currentWeight = 0;
let score = 0;
let timeLeft = 10;
let elevatorPassengers = [];
let totalTransported = 0;
let floorTimer = null;
let complaintCount = 0;
let tripComplaintCount = 0;
let isDoorMoving = false;
const doorAnimationDuration = 650;
let bestScore =
    Number(localStorage.getItem('elevatorBestScore')) || 0;

titleBestScore.textContent =
    `${bestScore}点`;

const newPassengerCounts = {
    1: 14,
    2: 12,
    3: 10,
    4: 8,
    5: 6
};


let floorPassengers = {
    10: [],
    9: [],
    8: [],
    7: [],
    6: [],
    5: [],
    4: [],
    3: [],
    2: []
};

function createPassenger() {
    const random = Math.random();

    let type;
    let weight;
    let icon;

    // 重量タイプ
    if (random < 0.20) {
        type = 'child';
        weight = 40;
        icon = '🧒';

    } else if (random < 0.40) {
        type = 'normal';
        weight = 60;
        icon = '👤';

    } else if (random < 0.60) {
        type = 'bag';
        weight = 70;
        icon = '👤💼';

    } else if (random < 0.80) {
        type = 'shopping';
        weight = 80;
        icon = '👤🛍️';

    } else {
        type = 'suitcase';
        weight = 100;
        icon = '👤🧳';
    }

    // クレームまでの残り便数
    const complaintRandom = Math.random();

    let patience;

    if (complaintRandom < 0.25) {
        patience = 1;

    } else if (complaintRandom < 0.75) {
        patience = 2;

    } else {
        patience = 3;
    }

    return {
        type: type,
        weight: weight,
        icon: icon,
        patience: patience
    };
}

function addNewPassengers(count) {
    let addedCount = 0;

    while (addedCount < count) {
        // 2F〜10Fをランダムに選ぶ
        const floor =
            Math.floor(Math.random() * 9) + 2;

        // その階にすでに3人いたら別の階を選び直す
        if (floorPassengers[floor].length >= 3) {
            continue;
        }

        const passenger = createPassenger();

        floorPassengers[floor].push(passenger);

        addedCount += 1;
    }
}

function renderWaitingPassengers() {
    // 一度表示を空にする
    waitingPassengers.innerHTML = '';

    // 現在の階の乗客を取得
    const passengers = floorPassengers[currentFloor];

    // 誰もいない場合
    if (passengers.length === 0) {
        waitingPassengers.innerHTML =
            '<p>この階でお待ちのお客様はいません。</p>';

        return;
    }

    // 列の順番どおり表示
    passengers.forEach((passenger, index) => {
        const passengerElement =
            document.createElement('div');

        passengerElement.classList.add('passenger');

        passengerElement.innerHTML = `
            <p>列 ${index + 1}</p>

            <p class="passenger-icon">
                ${passenger.icon}
            </p>

            <p>
                ${passenger.weight}kg
            </p>

            <p>
                クレームまで あと${passenger.patience}便
            </p>
        `;

        waitingPassengers.appendChild(passengerElement);
    });
}

function renderElevatorPassengers() {
    passengersInside.innerHTML = '';

    if (elevatorPassengers.length === 0) {
        passengersInside.innerHTML =
            '<p>現在、乗車中のお客様はいません。</p>';

        return;
    }

    elevatorPassengers.forEach((passenger) => {
        const passengerElement =
            document.createElement('div');

        passengerElement.classList.add('passenger');

        passengerElement.innerHTML = `
            <p class="passenger-icon">
                ${passenger.icon}
            </p>

            <p>
                ${passenger.weight}kg
            </p>
        `;

        passengersInside.appendChild(passengerElement);
    });
}

function boardPassenger() {
    const passengers =
        floorPassengers[currentFloor];

    // この階に誰もいない
    if (passengers.length === 0) {
        return;
    }

    // 列の先頭客
    const passenger = passengers[0];

    // 600kgを超える場合
    if (currentWeight + passenger.weight > 600) {
        handleWeightOver();
        return;
    }

    // 現在は重量オーバー処理をまだ行わない
    // 次のSTEPで追加する

    // 待ち列から先頭客を削除
    passengers.shift();

    // エレベーターへ乗車
    elevatorPassengers.push(passenger);

    // 積載重量を追加
    currentWeight += passenger.weight;

    // 重量表示更新
    weightDisplay.textContent =
        `積載重量：${currentWeight} / 600kg`;

    // 待ち列と乗車中表示を更新
    renderWaitingPassengers();
    renderElevatorPassengers();
}

function stopFloorTimer() {
    if (floorTimer) {
        clearInterval(floorTimer);
        floorTimer = null;
    }
}


function setGameButtonsDisabled(disabled) {
    boardButton.disabled = disabled;
    closeButton.disabled = disabled;
}


function openElevatorDoors() {
    isDoorMoving = true;

    setGameButtonsDisabled(true);

    floorMessage.textContent =
        '扉が開きます。';

    // 少し待ってからドアを開く
    setTimeout(() => {
        elevatorCabin.classList.add('doors-open');

        // ドアが開き切ってから操作とタイマーを開始
        setTimeout(() => {
            isDoorMoving = false;

            setGameButtonsDisabled(false);

            floorMessage.textContent = '';

            startFloorTimer();
        }, doorAnimationDuration);

    }, 150);
}


function closeElevatorDoorsAndMove() {
    // 閉じる処理中の連打を防止
    if (isDoorMoving) {
        return;
    }

    isDoorMoving = true;

    stopFloorTimer();
    setGameButtonsDisabled(true);

    floorMessage.textContent =
        '扉を閉めています。';

    // doors-openを外すと中央へ閉じる
    elevatorCabin.classList.remove('doors-open');

    // 閉じ切ってから次の階へ移動
    setTimeout(() => {
        floorMessage.textContent = '';

        moveToNextFloor();

    }, doorAnimationDuration);
}


function moveToNextFloor() {
    // 扉を閉めた時点で、
    // この階の残客を見送り扱いにする
    processWaitingPassengers(currentFloor);

    // 2Fから出発した場合は1Fへ到着
    if (currentFloor <= 2) {
        currentFloor = 1;

        arriveAtFirstFloor();

        return;
    }

    // 1つ下の階へ移動
    currentFloor -= 1;

    floorDisplay.textContent =
        `${currentFloor}F`;

    renderWaitingPassengers();

    // 次の階でドアを開く
    openElevatorDoors();
}

function arriveAtFirstFloor() {
    stopFloorTimer();

    isDoorMoving = false;

    setGameButtonsDisabled(true);

    floorDisplay.textContent = '1F';

    // 1Fでは乗車中・待ち客エリアを隠す
    elevatorArea.style.display = 'none';
    waitingArea.style.display = 'block';
    waitingTitle.style.display = 'none';

    // 1Fではタイマーを隠す
    timeDisplay.style.display = 'none';

    // 以下は現在の処理をそのまま続ける

    // 今回の便で運んだ人数
    const transportedCount = elevatorPassengers.length;

    // 1人100点
    const passengerScore = transportedCount * 100;

    // 今回の便のクレームペナルティ
    const complaintPenalty =
        tripComplaintCount * 200;

    // 積載率ボーナス
    let loadBonus = 0;
    let loadRank = '';

    if (currentWeight === 600) {
        loadBonus = 300;
        loadRank = 'PERFECT';

    } else if (currentWeight >= 550) {
        loadBonus = 200;
        loadRank = 'GREAT';

    } else if (currentWeight >= 500) {
        loadBonus = 100;
        loadRank = 'GOOD';
    }

    // 得点加算
    const tripScore = Math.max(
        0,
        passengerScore + loadBonus - complaintPenalty
    );

    score += tripScore;

    // 合計輸送人数
    totalTransported += transportedCount;

    // 表示更新
    scoreDisplay.textContent =
        `SCORE：${score}`;

    waitingPassengers.innerHTML = `
        <p>1Fに到着しました。</p>

        <p>
            ${transportedCount}人のお客様が、
            1Fでお降りになりました。
        </p>

        <p>
            基本点：+${passengerScore}点
        </p>

        ${
            loadBonus > 0
                ? `<p>${loadRank}：+${loadBonus}点</p>`
                : ''
        }

        <p>
            クレーム：${tripComplaintCount}件
            ${
                complaintPenalty > 0
                    ? ` / -${complaintPenalty}点`
                    : ''
            }
        </p>

        <p>
            第${currentTrip}便の獲得点：${tripScore}点
        </p>
    `;

    // 全員降車
    elevatorPassengers = [];

    renderElevatorPassengers();

    // 積載重量をリセット
    currentWeight = 0;

    weightDisplay.textContent =
        '積載重量：0 / 600kg';

    // 通常操作を止める
    boardButton.style.display = 'none';
    closeButton.style.display = 'none';

    // 第5便なら最終結果ボタンを表示
    if (currentTrip >= 5) {
        nextTripButton.style.display = 'none';

        resultButton.style.display = 'block';

        return;
    }

    // 第1〜4便なら「次の便へ」
    nextTripButton.style.display = 'block';
}

function startNextTrip() {
    // 次の便へ
    currentTrip += 1;

    // 今は5便目終了後の処理は後で実装する
    if (currentTrip > 5) {
        return;
    }

    // 10Fへ戻る
    currentFloor = 10;
    tripComplaintCount = 0;

    elevatorArea.style.display = 'block';
    waitingArea.style.display = 'block';
    waitingTitle.style.display = 'block';

    // タイマーを再表示
    timeDisplay.style.display = 'block';

    // エレベーターを空にする
    elevatorPassengers = [];
    currentWeight = 0;

    // この便の新規客を追加
    const newPassengerCount =
        newPassengerCounts[currentTrip];

    if (newPassengerCount > 0) {
        addNewPassengers(newPassengerCount);
    }

    // 各表示を更新
    tripDisplay.textContent =
        `第${currentTrip}便 / 全5便`;

    floorDisplay.textContent =
        `${currentFloor}F`;

    weightDisplay.textContent =
        '積載重量：0 / 600kg';

    timeLeft = 10;

    timeDisplay.textContent =
        `残り${timeLeft}秒`;

    scoreDisplay.textContent =
        `SCORE：${score}`;

    renderWaitingPassengers();
    renderElevatorPassengers();

    // 新しい便はドアが閉じた状態から開始
    elevatorCabin.classList.remove('doors-open');

    isDoorMoving = false;
    setGameButtonsDisabled(true);

    // 10Fでドアを開ける
    openElevatorDoors();
}

function getFinalRank(finalScore) {
    if (finalScore >= 4500) {
        return {
            rank: 'S+',
            title: '伝説のエレベーターガール'
        };

    } else if (finalScore >= 4000) {
        return {
            rank: 'S',
            title: '百貨店の顔'
        };

    } else if (finalScore >= 3200) {
        return {
            rank: 'A',
            title: '一流アテンダント'
        };

    } else if (finalScore >= 2400) {
        return {
            rank: 'B',
            title: '安定のご案内'
        };

    } else if (finalScore >= 1500) {
        return {
            rank: 'C',
            title: 'まだまだ研修中'
        };

    } else {
        return {
            rank: 'D',
            title: '次の便でお願いします…'
        };
    }
}

function finishGame() {
    let waitingCount = 0;

    // 2F〜10Fに残っているお客様を数える
    for (let floor = 2; floor <= 10; floor++) {
        waitingCount += floorPassengers[floor].length;
    }

    // 残客1人につき -100点
    const waitingPenalty = waitingCount * 100;

    score = Math.max(0, score - waitingPenalty);

    updateBestScore(score);

    resultBestScore.textContent = bestScore;

    // 最終ランクを判定
    const finalRank = getFinalRank(score);

    // リザルト画面へ
    gameScreen.style.display = 'none';
    resultScreen.style.display = 'block';

    // ランク
    resultRank.textContent =
        `RANK ${finalRank.rank}`;

    resultTitle.textContent =
        finalRank.title;

    // 詳細
    resultPassengers.textContent =
        totalTransported;

    resultComplaints.textContent =
        complaintCount;

    resultWaiting.textContent =
        waitingCount;

    resultWaitingPenalty.textContent =
        waitingPenalty;

    resultScore.textContent =
        score;
}

function updateBestScore(finalScore) {
    if (finalScore > bestScore) {
        bestScore = finalScore;

        localStorage.setItem(
            'elevatorBestScore',
            bestScore.toString()
        );

        titleBestScore.textContent =
            `${bestScore}点`;
    }
}

function handleWeightOver() {
    // 二重実行防止
    if (isDoorMoving) {
        return;
    }

    isDoorMoving = true;

    stopFloorTimer();
    setGameButtonsDisabled(true);

    // 専用警告を表示
    weightOverAlert.classList.add('show');

    // 現在階から2Fまでの待ち客を
    // 全員見送り扱いにする
    for (
        let floor = currentFloor;
        floor >= 2;
        floor--
    ) {
        processWaitingPassengers(floor);
    }

    // 警告表示後にドアを閉じる
    setTimeout(() => {
        weightOverAlert.classList.remove('show');

        floorMessage.textContent =
            '1Fへ直行します。';

        elevatorCabin.classList.remove('doors-open');

        // 閉じ切ってから1Fへ移動
        setTimeout(() => {
            floorMessage.textContent = '';

            currentFloor = 1;

            isDoorMoving = false;

            arriveAtFirstFloor();

        }, doorAnimationDuration);

    }, 1500);
}

function processWaitingPassengers(floor) {
    const passengers = floorPassengers[floor];

    if (passengers.length === 0) {
        return;
    }

    const remainingPassengers = [];

    passengers.forEach((passenger) => {
        // クレームまでの残り便数を1減らす
        passenger.patience -= 1;

        console.log(
            `${floor}F ${passenger.icon}：あと${passenger.patience}便`
        );

        if (passenger.patience <= 0) {
            // クレーム発生
            complaintCount += 1;
            tripComplaintCount += 1;

            console.log(
                `クレーム発生！ ${passenger.icon}`
            );

            // クレーム客は列から離脱するので、
            // remainingPassengersには追加しない
        } else {
            // まだクレームになっていない客は列に残す
            remainingPassengers.push(passenger);
        }
    });

    // クレームになっていない客だけを次便へ残す
    floorPassengers[floor] = remainingPassengers;
}

function startFloorTimer() {
    // 前のタイマーが残っていたら停止
    if (floorTimer) {
        clearInterval(floorTimer);
        floorTimer = null;
    }

    floorMessage.textContent = '';

    // 各階10秒
    timeLeft = 10;

    timeDisplay.textContent =
        `残り${timeLeft}秒`;

    floorTimer = setInterval(() => {
        timeLeft -= 1;

        timeDisplay.textContent =
            `残り${timeLeft}秒`;

        // 時間切れ
        if (timeLeft <= 0) {
            stopFloorTimer();

            timeDisplay.textContent =
                '時間切れ！';

            floorMessage.textContent =
                '扉が自動で閉まります。';

            setGameButtonsDisabled(true);

            setTimeout(() => {
                isDoorMoving = false;

                closeElevatorDoorsAndMove();
            }, 700);
        }
    }, 1000);
}

function startGame() {
    if (floorTimer) {
        clearInterval(floorTimer);
        floorTimer = null;
    }
    titleScreen.style.display = 'none';
    resultScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    elevatorArea.style.display = 'block';
    waitingArea.style.display = 'block';
    waitingTitle.style.display = 'block';

    nextTripButton.style.display = 'none';
    resultButton.style.display = 'none';

    boardButton.style.display = 'block';
    closeButton.style.display = 'block';

    timeDisplay.style.display = 'block';

    // ゲームの初期状態
    currentTrip = 1;
    currentFloor = 10;
    currentWeight = 0;
    score = 0;
    timeLeft = 10;
    elevatorPassengers = [];
    totalTransported = 0;
    complaintCount = 0;
    tripComplaintCount = 0;

    // 各階の乗客をリセット
    for (let floor = 2; floor <= 10; floor++) {
        floorPassengers[floor] = [];
    }

    // 第1便の新規客8人を配置
    addNewPassengers(
        newPassengerCounts[currentTrip]
    );


    renderWaitingPassengers();
    renderElevatorPassengers();

    // 最初はドアを閉じた状態にする
    elevatorCabin.classList.remove('doors-open');

    isDoorMoving = false;
    setGameButtonsDisabled(true);

    // 10Fでドアを開く
    openElevatorDoors();

    // 画面表示
    tripDisplay.textContent = `第${currentTrip}便 / 全5便`;
    floorDisplay.textContent = `${currentFloor}F`;
    weightDisplay.textContent =
        `積載重量：${currentWeight} / 600kg`;
    scoreDisplay.textContent = `SCORE：${score}`;
    timeDisplay.textContent = `残り${timeLeft}秒`;
}


function backToTitle() {
    gameScreen.style.display = 'none';
    resultScreen.style.display = 'none';
    titleScreen.style.display = 'block';
}


startButton.addEventListener('click', startGame);
retryButton.addEventListener('click', startGame);
titleButton.addEventListener('click', backToTitle);
boardButton.addEventListener(
    'click',
    boardPassenger
);
closeButton.addEventListener(
    'click',
    closeElevatorDoorsAndMove
);
nextTripButton.addEventListener('click', () => {
    nextTripButton.style.display = 'none';

    boardButton.style.display = 'block';
    closeButton.style.display = 'block';

    startNextTrip();
});
resultButton.addEventListener('click', () => {
    resultButton.style.display = 'none';

    finishGame();
});
