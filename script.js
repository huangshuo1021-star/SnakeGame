// 游戏状态
let gameState = {
    snake: [{x: 10, y: 10}],
    direction: {x: 0, y: 0},
    food: {},
    score: 0,
    highScore: localStorage.getItem('snakeHighScore') || 0,
    gameRunning: false,
    gamePaused: false,
    gameSpeed: 150
};

// 游戏配置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// DOM元素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const playAgainBtn = document.getElementById('playAgainBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// 初始化高分显示
highScoreElement.textContent = gameState.highScore;

// 速度显示更新函数
function updateSpeedDisplay() {
    const speed = parseInt(speedSlider.value);
    speedValue.textContent = speed;
    
    // 根据速度值改变颜色（新的速度范围：5-500，5最快，500最慢）
    if (speed <= 50) {
        speedValue.style.color = '#c53030'; // 深红色 - 超快速
    } else if (speed <= 100) {
        speedValue.style.color = '#f56565'; // 红色 - 快速
    } else if (speed <= 200) {
        speedValue.style.color = '#ed8936'; // 橙色 - 中快速
    } else if (speed <= 350) {
        speedValue.style.color = '#d69e2e'; // 黄色 - 中速
    } else {
        speedValue.style.color = '#38a169'; // 绿色 - 慢速
    }
}

// 初始化速度显示
updateSpeedDisplay();

// 生成食物
function generateFood() {
    gameState.food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // 确保食物不会生成在蛇身上
    for (let segment of gameState.snake) {
        if (segment.x === gameState.food.x && segment.y === gameState.food.y) {
            generateFood();
            break;
        }
    }
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    ctx.fillStyle = '#48bb78';
    for (let i = 0; i < gameState.snake.length; i++) {
        const segment = gameState.snake[i];
        if (i === 0) {
            // 蛇头用不同颜色
            ctx.fillStyle = '#38a169';
        } else {
            ctx.fillStyle = '#48bb78';
        }
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    }
    
    // 绘制食物
    ctx.fillStyle = '#f56565';
    ctx.fillRect(gameState.food.x * gridSize, gameState.food.y * gridSize, gridSize - 2, gridSize - 2);
}

// 移动蛇
function moveSnake() {
    if (!gameState.gameRunning || gameState.gamePaused) return;
    
    const head = {x: gameState.snake[0].x + gameState.direction.x, y: gameState.snake[0].y + gameState.direction.y};
    
    // 检查边界碰撞
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // 检查自身碰撞
    for (let segment of gameState.snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    gameState.snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        gameState.score += 10;
        scoreElement.textContent = gameState.score;
        generateFood();
        
        // 增加游戏速度（只在自动速度模式下，且不低于最快速度5）
        if (gameState.score % 50 === 0 && gameState.gameSpeed > 50 && !speedSlider.disabled) {
            gameState.gameSpeed -= 15;
            if (gameState.gameSpeed < 5) gameState.gameSpeed = 5; // 确保不低于5
            speedSlider.value = gameState.gameSpeed;
            updateSpeedDisplay();
        }
    } else {
        gameState.snake.pop();
    }
    
    draw();
}

// 游戏结束
function gameOver() {
    gameState.gameRunning = false;
    
    // 更新最高分
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        highScoreElement.textContent = gameState.highScore;
    }
    
    finalScoreElement.textContent = gameState.score;
    gameOverDiv.style.display = 'block';
}

// 开始游戏
function startGame() {
    if (gameState.gameRunning) return;
    
    gameState.snake = [{x: 10, y: 10}];
    gameState.direction = {x: 0, y: 0};
    gameState.score = 0;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.gameSpeed = parseInt(speedSlider.value); // 使用滑块设置的速度
    
    scoreElement.textContent = gameState.score;
    gameOverDiv.style.display = 'none';
    
    generateFood();
    draw();
    gameLoop();
}

// 暂停游戏
function pauseGame() {
    if (!gameState.gameRunning) return;
    
    gameState.gamePaused = !gameState.gamePaused;
    pauseBtn.textContent = gameState.gamePaused ? '继续' : '暂停';
    
    if (!gameState.gamePaused) {
        gameLoop();
    }
}

// 重新开始游戏
function restartGame() {
    gameState.gameRunning = false;
    gameState.gamePaused = false;
    setTimeout(startGame, 100);
}

// 游戏循环
let gameInterval;
function gameLoop() {
    clearInterval(gameInterval);
    if (gameState.gameRunning && !gameState.gamePaused) {
        gameInterval = setInterval(() => {
            moveSnake();
        }, gameState.gameSpeed);
    }
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (!gameState.gameRunning || gameState.gamePaused) return;
    
    switch(e.key) {
        case 'ArrowUp':
            if (gameState.direction.y === 0) {
                gameState.direction = {x: 0, y: -1};
            }
            break;
        case 'ArrowDown':
            if (gameState.direction.y === 0) {
                gameState.direction = {x: 0, y: 1};
            }
            break;
        case 'ArrowLeft':
            if (gameState.direction.x === 0) {
                gameState.direction = {x: -1, y: 0};
            }
            break;
        case 'ArrowRight':
            if (gameState.direction.x === 0) {
                gameState.direction = {x: 1, y: 0};
            }
            break;
        case ' ':
            e.preventDefault();
            pauseGame();
            break;
    }
});

// 速度滑块事件监听
speedSlider.addEventListener('input', () => {
    updateSpeedDisplay();
    if (gameState.gameRunning && !gameState.gamePaused) {
        gameState.gameSpeed = parseInt(speedSlider.value);
        // 重新开始游戏循环以应用新速度
        gameLoop();
    }
});

// 事件监听器
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);
playAgainBtn.addEventListener('click', () => {
    gameOverDiv.style.display = 'none';
    startGame();
});

// 游戏状态管理：游戏运行时禁用速度滑块
function updateSpeedSliderState() {
    if (gameState.gameRunning && !gameState.gamePaused) {
        speedSlider.disabled = false;
    } else {
        speedSlider.disabled = false; // 保持启用状态，允许随时调整
    }
}

// 修改游戏循环函数，添加速度状态更新
let originalGameLoop = gameLoop;
gameLoop = function() {
    updateSpeedSliderState();
    originalGameLoop();
};

// 初始化游戏画面
draw();