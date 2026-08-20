/* ==========================================================
   AIM TRAINER V2
========================================================== */


/* ==========================================================
   SETTINGS
========================================================== */

const GAME_DURATION = 30;

const TARGET_SIZE = 58;


/* ==========================================================
   DOM
========================================================== */

const gameArea =
    document.getElementById(
        "game-area"
    );

const target =
    document.getElementById(
        "target"
    );

const startScreen =
    document.getElementById(
        "start-screen"
    );

const startButton =
    document.getElementById(
        "start-button"
    );

const restartButton =
    document.getElementById(
        "restart-button"
    );

const playAgain =
    document.getElementById(
        "play-again"
    );

const resultOverlay =
    document.getElementById(
        "result-overlay"
    );


/* ==========================================================
   TOP STATS
========================================================== */

const scoreElement =
    document.getElementById(
        "score"
    );

const hitsElement =
    document.getElementById(
        "hits"
    );

const missesElement =
    document.getElementById(
        "misses"
    );

const accuracyElement =
    document.getElementById(
        "accuracy"
    );

const reactionElement =
    document.getElementById(
        "reaction"
    );

const comboElement =
    document.getElementById(
        "combo"
    );

const timeElement =
    document.getElementById(
        "time"
    );

const targetCountElement =
    document.getElementById(
        "target-count"
    );


/* ==========================================================
   BEST SCORES
========================================================== */

const bestScoreElement =
    document.getElementById(
        "best-score"
    );

const bestReactionElement =
    document.getElementById(
        "best-reaction"
    );


/* ==========================================================
   STATUS
========================================================== */

const statusDot =
    document.getElementById(
        "status-dot"
    );

const statusText =
    document.getElementById(
        "status-text"
    );


/* ==========================================================
   RESULT
========================================================== */

const resultTitle =
    document.getElementById(
        "result-title"
    );

const resultMessage =
    document.getElementById(
        "result-message"
    );

const resultScore =
    document.getElementById(
        "result-score"
    );

const resultHits =
    document.getElementById(
        "result-hits"
    );

const resultMisses =
    document.getElementById(
        "result-misses"
    );

const resultAccuracy =
    document.getElementById(
        "result-accuracy"
    );

const resultReaction =
    document.getElementById(
        "result-reaction"
    );

const resultTargets =
    document.getElementById(
        "result-targets"
    );


/* ==========================================================
   GAME STATE
========================================================== */

let score = 0;

let hits = 0;

let misses = 0;

let combo = 0;

let targetCount = 0;

let timeLeft =
    GAME_DURATION;

let gameRunning = false;

let timer = null;

let targetSpawnTime = 0;

let reactionTimes = [];

let currentTargetActive = false;


/* ==========================================================
   LOCAL STORAGE
========================================================== */

let bestScore =
    Number(
        localStorage.getItem(
            "aimTrainerBestScore"
        )
    ) || 0;


let bestReaction =
    Number(
        localStorage.getItem(
            "aimTrainerBestReaction"
        )
    ) || 0;


/* ==========================================================
   START
========================================================== */

function startGame() {

    resetGame();

    gameRunning = true;

    startScreen.classList.add(
        "hidden"
    );


    statusText.textContent =
        "LIVE";


    statusDot.style.background =
        "#ff5364";


    statusDot.style.boxShadow =
        "0 0 10px rgba(255,83,100,.8)";


    timer =
        setInterval(
            updateTimer,
            1000
        );


    spawnTarget();

}


/* ==========================================================
   RESET
========================================================== */

function resetGame() {

    clearInterval(
        timer
    );


    score = 0;

    hits = 0;

    misses = 0;

    combo = 0;

    targetCount = 0;

    timeLeft =
        GAME_DURATION;

    gameRunning = false;

    targetSpawnTime = 0;

    reactionTimes = [];

    currentTargetActive = false;


    target.classList.add(
        "hidden"
    );


    target.classList.remove(
        "hit"
    );


    scoreElement.textContent =
        "0";


    hitsElement.textContent =
        "0";


    missesElement.textContent =
        "0";


    accuracyElement.textContent =
        "100%";


    reactionElement.textContent =
        "-- ms";


    comboElement.textContent =
        "×0";


    timeElement.textContent =
        GAME_DURATION;


    targetCountElement.textContent =
        "0";


    statusText.textContent =
        "READY";


    statusDot.style.background =
        "#45dc91";


    statusDot.style.boxShadow =
        "0 0 10px rgba(69,220,145,.8)";

}


/* ==========================================================
   TIMER
========================================================== */

function updateTimer() {

    if (!gameRunning) {

        return;

    }


    timeLeft--;


    timeElement.textContent =
        timeLeft;


    if (
        timeLeft <= 0
    ) {

        endGame();

    }

}


/* ==========================================================
   SPAWN TARGET
========================================================== */

function spawnTarget() {

    if (!gameRunning) {

        return;

    }


    currentTargetActive =
        true;


    target.classList.remove(
        "hidden"
    );


    target.classList.remove(
        "hit"
    );


    const areaWidth =
        gameArea.clientWidth;


    const areaHeight =
        gameArea.clientHeight;


    /*
     * Keep the entire target
     * inside the game area.
     */

    const halfTarget =
        TARGET_SIZE / 2;


    const minX =
        halfTarget + 5;


    const maxX =
        areaWidth -
        halfTarget -
        5;


    const minY =
        halfTarget + 5;


    const maxY =
        areaHeight -
        halfTarget -
        5;


    const x =
        Math.random() *
        (
            maxX -
            minX
        ) +
        minX;


    const y =
        Math.random() *
        (
            maxY -
            minY
        ) +
        minY;


    target.style.left =
        `${x}px`;


    target.style.top =
        `${y}px`;


    targetCount++;


    targetCountElement.textContent =
        targetCount;


    targetSpawnTime =
        performance.now();

}


/* ==========================================================
   HIT TARGET
========================================================== */

function hitTarget(event) {

    event.stopPropagation();


    if (
        !gameRunning ||
        !currentTargetActive
    ) {

        return;

    }


    currentTargetActive =
        false;


    /*
     * Calculate reaction time.
     */

    const reactionTime =
        Math.max(
            1,
            Math.round(
                performance.now() -
                targetSpawnTime
            )
        );


    reactionTimes.push(
        reactionTime
    );


    hits++;


    combo++;


    /*
     * Dynamic scoring.
     *
     * Base:
     * 100 points
     *
     * Speed bonus:
     * Faster = more points
     *
     * Combo bonus:
     * Consecutive hits
     */

    const speedBonus =
        calculateSpeedBonus(
            reactionTime
        );


    const comboBonus =
        Math.min(
            combo * 5,
            100
        );


    const points =
        100 +
        speedBonus +
        comboBonus;


    score += points;


    /*
     * Animation.
     */

    target.classList.add(
        "hit"
    );


    updateStats();


    /*
     * Spawn next target.
     */

    setTimeout(
        () => {

            if (
                gameRunning
            ) {

                spawnTarget();

            }

        },
        120
    );

}


/* ==========================================================
   SPEED BONUS
========================================================== */

function calculateSpeedBonus(
    reactionTime
) {

    /*
     * 100ms or less:
     * 100 bonus
     *
     * 1000ms or more:
     * 0 bonus
     */

    const minTime = 100;

    const maxTime = 1000;


    if (
        reactionTime <= minTime
    ) {

        return 100;

    }


    if (
        reactionTime >= maxTime
    ) {

        return 0;

    }


    const ratio =
        (
            maxTime -
            reactionTime
        ) /
        (
            maxTime -
            minTime
        );


    return Math.round(
        ratio * 100
    );

}


/* ==========================================================
   MISS
========================================================== */

function registerMiss(event) {

    if (
        !gameRunning
    ) {

        return;

    }


    /*
     * Clicking the target
     * is NOT a miss.
     */

    if (
        event.target === target
    ) {

        return;

    }


    misses++;


    combo = 0;


    createMissEffect(
        event
    );


    updateStats();

}


/* ==========================================================
   MISS EFFECT
========================================================== */

function createMissEffect(
    event
) {

    const miss =
        document.createElement(
            "div"
        );


    miss.className =
        "miss-effect";


    miss.textContent =
        "MISS";


    const rect =
        gameArea.getBoundingClientRect();


    miss.style.left =
        `${event.clientX - rect.left}px`;


    miss.style.top =
        `${event.clientY - rect.top}px`;


    gameArea.appendChild(
        miss
    );


    setTimeout(
        () => {

            miss.remove();

        },
        500
    );

}


/* ==========================================================
   CALCULATE ACCURACY
========================================================== */

function calculateAccuracy() {

    const totalAttempts =
        hits +
        misses;


    if (
        totalAttempts === 0
    ) {

        return 100;

    }


    return Math.round(
        (
            hits /
            totalAttempts
        ) *
        100
    );

}


/* ==========================================================
   AVERAGE REACTION
========================================================== */

function calculateAverageReaction() {

    if (
        reactionTimes.length === 0
    ) {

        return 0;

    }


    const total =
        reactionTimes.reduce(
            (
                sum,
                value
            ) =>
                sum + value,
            0
        );


    return Math.round(
        total /
        reactionTimes.length
    );

}


/* ==========================================================
   UPDATE STATS
========================================================== */

function updateStats() {

    const accuracy =
        calculateAccuracy();


    const averageReaction =
        calculateAverageReaction();


    scoreElement.textContent =
        score;


    hitsElement.textContent =
        hits;


    missesElement.textContent =
        misses;


    accuracyElement.textContent =
        `${accuracy}%`;


    reactionElement.textContent =
        averageReaction > 0
            ? `${averageReaction} ms`
            : "-- ms";


    comboElement.textContent =
        `×${combo}`;

}


/* ==========================================================
   PERFORMANCE RATING
========================================================== */

function getPerformanceRating(
    accuracy,
    averageReaction
) {

    /*
     * No hits.
     */

    if (
        hits === 0
    ) {

        return {

            title:
                "🔴 NO HITS",

            message:
                "You need to start hitting targets first."

        };

    }


    /*
     * INSANE
     */

    if (
        accuracy >= 95 &&
        averageReaction <= 250
    ) {

        return {

            title:
                "🔥 INSANE AIM",

            message:
                "Exceptional accuracy and reaction speed."

        };

    }


    /*
     * ELITE
     */

    if (
        accuracy >= 90 &&
        averageReaction <= 350
    ) {

        return {

            title:
                "⚡ ELITE",

            message:
                "Excellent aim with very fast reactions."

        };

    }


    /*
     * EXCELLENT
     */

    if (
        accuracy >= 85 &&
        averageReaction <= 500
    ) {

        return {

            title:
                "🎯 EXCELLENT",

            message:
                "Very accurate and consistently fast."

        };

    }


    /*
     * GREAT
     */

    if (
        accuracy >= 75 &&
        averageReaction <= 700
    ) {

        return {

            title:
                "🟢 GREAT AIM",

            message:
                "Strong accuracy and solid reaction speed."

        };

    }


    /*
     * GOOD
     */

    if (
        accuracy >= 60 &&
        averageReaction <= 900
    ) {

        return {

            title:
                "👍 GOOD",

            message:
                "Good performance. Keep improving your speed."

        };

    }


    /*
     * DECENT
     */

    if (
        accuracy >= 45 &&
        averageReaction <= 1200
    ) {

        return {

            title:
                "🟡 DECENT",

            message:
                "You're getting there. Focus on accuracy."

        };

    }


    /*
     * NEEDS PRACTICE
     */

    if (
        accuracy >= 30
    ) {

        return {

            title:
                "🟠 NEEDS PRACTICE",

            message:
                "Try to reduce misses and improve your reaction time."

        };

    }


    /*
     * BAD RESULT
     */

    return {

        title:
            "🔴 KEEP PRACTICING",

        message:
            "Focus on accuracy before trying to go faster."

    };

}


/* ==========================================================
   END GAME
========================================================== */

function endGame() {

    if (
        !gameRunning
    ) {

        return;

    }


    gameRunning =
        false;


    currentTargetActive =
        false;


    clearInterval(
        timer
    );


    target.classList.add(
        "hidden"
    );


    /*
     * Final statistics.
     */

    const accuracy =
        calculateAccuracy();


    const averageReaction =
        calculateAverageReaction();


    /*
     * Rating.
     */

    const rating =
        getPerformanceRating(
            accuracy,
            averageReaction
        );


    /*
     * Best score.
     */

    if (
        score >
        bestScore
    ) {

        bestScore =
            score;


        localStorage.setItem(
            "aimTrainerBestScore",
            bestScore
        );

    }


    /*
     * Best reaction.
     *
     * Lower is better.
     */

    if (
        averageReaction > 0 &&
        (
            bestReaction === 0 ||
            averageReaction <
            bestReaction
        )
    ) {

        bestReaction =
            averageReaction;


        localStorage.setItem(
            "aimTrainerBestReaction",
            bestReaction
        );

    }


    updateBestScores();


    /*
     * Status.
     */

    statusText.textContent =
        "FINISHED";


    statusDot.style.background =
        "#45dc91";


    statusDot.style.boxShadow =
        "0 0 10px rgba(69,220,145,.8)";


    /*
     * Result title.
     */

    resultTitle.textContent =
        rating.title;


    resultMessage.textContent =
        rating.message;


    /*
     * Result stats.
     */

    resultScore.textContent =
        score;


    resultHits.textContent =
        hits;


    resultMisses.textContent =
        misses;


    resultAccuracy.textContent =
        `${accuracy}%`;


    resultReaction.textContent =
        averageReaction > 0
            ? `${averageReaction} ms`
            : "-- ms";


    resultTargets.textContent =
        targetCount;


    /*
     * Show result.
     */

    resultOverlay.classList.remove(
        "hidden"
    );

}


/* ==========================================================
   BEST SCORES
========================================================== */

function updateBestScores() {

    bestScoreElement.textContent =
        bestScore;


    bestReactionElement.textContent =
        bestReaction > 0
            ? `${bestReaction} ms`
            : "-- ms";

}


/* ==========================================================
   START BUTTON
========================================================== */

startButton.addEventListener(
    "click",
    () => {

        startGame();

    }
);


/* ==========================================================
   RESTART BUTTON
========================================================== */

restartButton.addEventListener(
    "click",
    () => {

        resultOverlay.classList.add(
            "hidden"
        );


        startScreen.classList.remove(
            "hidden"
        );


        resetGame();

    }
);


/* ==========================================================
   PLAY AGAIN
========================================================== */

playAgain.addEventListener(
    "click",
    () => {

        resultOverlay.classList.add(
            "hidden"
        );


        startGame();

    }
);


/* ==========================================================
   GAME AREA
========================================================== */

gameArea.addEventListener(
    "click",
    registerMiss
);


/* ==========================================================
   TARGET
========================================================== */

target.addEventListener(
    "click",
    hitTarget
);


/* ==========================================================
   INITIALIZE
========================================================== */

updateBestScores();

resetGame();