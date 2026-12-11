// konstante za cigle: broj cigli, širina cigle, visina cigle, boje cigli po redu
const TOTAL_BRICKS = 50;
const BRICK_WIDTH = 70;
const BRICK_HEIGHT = 30;
const BRICK_COLORS = [
    "rgb(153, 51, 0)",
    "rgb(255, 0, 0)",
    "rgb(255, 153, 204)",
    "rgb(0, 255, 0)",
    "rgb(255, 255, 153)"
];

// konstante za palicu: širina palice, visina palice, brzina palice
const PADDLE_WIDTH = 150;
const PADDLE_HEIGHT = 15;
const PADDLE_SPEED = 7;

// konstante za lopticu: veličina (širina i visina) loptice, početna brzina loptice
const BALL_SIZE = 15;
const BALL_SPEED = 5;

// dohvaćanje canvas elementa i njegovih dimenzija
const c = document.getElementById("gameCanvas");
const canvas_width = c.width;
const canvas_height = c.height;

// dohvaćanje canvas context elementa
const ctx = c.getContext("2d");

// definicija polja cigli
let bricks = [];

// definicija palice s koordinatama
let paddle = {
    x: 0,
    y: 0
};

// definicija loptice s koordinatama i brzinama
let ball = {
    x: 0,
    y: 0,
    speed: 0,
    dx: 0,
    dy: 0
};

// definicija trenutnog i maksimalnog broja bodova
let score = 0;
let highScore = Number(localStorage.getItem("breakoutHighScore")) || 0;

// definicija stanja za tipke za upravljanje palicom
let keys = {
    left: false,
    right: false
};

// definicija varijable stanja igre
let gameState = "ready";

// inicijalizacija cigli, palice, loptice, broja bodova, stanja igre
function initializeGame() {
    bricks = [];

    for(let i = 0; i < 5; i++) {
        for(let j = 0; j < 10; j++) {
            bricks.push({
                x: 20 + j * (BRICK_WIDTH + 30),
                y: 60 + i * (BRICK_HEIGHT + 15),
                color: BRICK_COLORS[i],
                destroyed: false
            });
        }
    }

    paddle.x = (canvas_width - PADDLE_WIDTH) / 2;
    paddle.y = canvas_height - PADDLE_HEIGHT - 20;

    ball.x = (canvas_width - BALL_SIZE) / 2;
    ball.y = paddle.y - BALL_SIZE;
    ball.speed = BALL_SPEED;
    ball.dx = 0;
    ball.dy = 0;

    score = 0;

    gameState = "ready";
}

// iscrtavanje neuništenih cigli sa svjetlijim gornjim i lijevim rubom i tamnijim donjim i desnim rubom
function drawBricks() {
    for(let brick of bricks) {
        if(brick.destroyed) {
            continue;
        }
    
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
    
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, 3);
        ctx.fillRect(brick.x, brick.y, 3, BRICK_HEIGHT);
    
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(brick.x, brick.y + BRICK_HEIGHT - 3, BRICK_WIDTH, 3);
        ctx.fillRect(brick.x + BRICK_WIDTH - 3, brick.y, 3, BRICK_HEIGHT);
    }
}

// iscrtavanje palice sa svjetlijim gornjim i lijevim rubom i tamnijim donjim i desnim rubom
function drawPaddle() {
    ctx.fillStyle = "lightgrey";
    ctx.fillRect(paddle.x, paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fillRect(paddle.x, paddle.y, PADDLE_WIDTH, 3);
    ctx.fillRect(paddle.x, paddle.y, 3, PADDLE_HEIGHT);

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(paddle.x, paddle.y + PADDLE_HEIGHT - 3, PADDLE_WIDTH, 3);
    ctx.fillRect(paddle.x + PADDLE_WIDTH - 3, paddle.y, 3, PADDLE_WIDTH);
}

// iscrtavanje loptice sa svjetlijim gornjim i lijevim rubom i tamnijim donjim i desnim rubom
function drawBall() {
    ctx.fillStyle = "lightgrey";
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);

    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.fillRect(ball.x, ball.y, BALL_SIZE, 3);
    ctx.fillRect(ball.x, ball.y, 3, BALL_SIZE);

    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(ball.x, ball.y + BALL_SIZE - 3, BALL_SIZE, 3);
    ctx.fillRect(ball.x + BALL_SIZE - 3, ball.y, 3, BALL_SIZE);
}

// iscrtavanje trenutnih i maksimalnih broja bodova
function drawScore() {
    ctx.fillStyle = "white";
    ctx.textBaseline = "top";
    ctx.font = "bold 20px Helvetica";
    
    ctx.textAlign = "left";
    ctx.fillText("SCORE: " + score, 20, 20);

    ctx.textAlign = "right";
    ctx.fillText("HIGH SCORE: " + highScore, canvas_width - 100, 20);
}

// pokretanje igre promjenom stanja i određivanjem smjera i brzine loptice
function startGame() {
    gameState = "play";

    const direction = Math.random() < 0.5 ? -1: 1;

    ball.dx = direction * ball.speed / Math.sqrt(2);
    ball.dy = -ball.speed / Math.sqrt(2);
}

// slušanje pritisaka tipki
document.addEventListener("keydown", (event) => {
    // sprečavanje pretpostavljenog ponašanja tipki poput scrolla
    if(event.code === "Space" || event.code === "ArrowLeft" || event.code === "ArrowRight") {
        event.preventDefault();
    }

    if(event.code === "Space") {
        if(gameState === "ready") {
            startGame();
        }
        else {
            initializeGame();
        }
    }
    else if(event.code === "ArrowLeft") {
        keys.left = true;
    }
    else if(event.code === "ArrowRight") {
        keys.right = true;
    }
});

// slušanje otpuštanje tipki
document.addEventListener("keyup", (event) => {
    if(event.code === "ArrowLeft") {
        keys.left = false;
    }
    else if(event.code === "ArrowRight") {
        keys.right = false;
    }
});

// pomicanje palice
function movePaddle() {
    if(keys.left) {
        paddle.x -= PADDLE_SPEED;
    }
    if(keys.right) {
        paddle.x += PADDLE_SPEED;
    }

    paddle.x = Math.min(Math.max(0, paddle.x), canvas_width - PADDLE_WIDTH);
}

// pomicanje loptice
function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // provjera kolizije s rubovima canvas elementa
    if(ball.x <= 0) {
        ball.x = 0;
        ball.dx = Math.abs(ball.dx);
    }

    if(ball.x + BALL_SIZE >= canvas_width) {
        ball.x = canvas_width - BALL_SIZE;
        ball.dx = -Math.abs(ball.dx);
    }

    if(ball.y <= 0) {
        ball.y = 0;
        ball.dy = Math.abs(ball.dy);
    }

    if(ball.y > canvas_height) {
        gameState = "over";
    }

    if(gameState === "play") {
        // provjera kolizije s palicom
        if(ball.y - ball.dy + BALL_SIZE <= paddle.y + PADDLE_HEIGHT / 2 && ball.y + BALL_SIZE >= paddle.y && ball.x + BALL_SIZE > paddle.x && ball.x + BALL_SIZE < paddle.x + PADDLE_WIDTH) {
            const hitPosition = (ball.x + BALL_SIZE / 2 - (paddle.x + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2);
            const angle = hitPosition * Math.PI / 3;

            ball.dx = ball.speed * Math.sin(angle);
            ball.dy = -ball.speed * Math.cos(angle);
        }

        // provjera kolizije s ciglama
        for(let brick of bricks) {
            if(brick.destroyed) {
                continue;
            }

            if(ball.x + BALL_SIZE > brick.x && ball.x < brick.x + BRICK_WIDTH && ball.y + BALL_SIZE > brick.y && ball.y < brick.y + BRICK_HEIGHT) {
                const leftHit = ball.x - ball.dx + BALL_SIZE <= brick.x;
                const rightHit = ball.x - ball.dx >= brick.x + BRICK_WIDTH;
                const topHit = ball.y - ball.dy + BALL_SIZE <= brick.y;
                const bottomHit = ball.y - ball.dy >= brick.y + BRICK_HEIGHT;

                // promjena brzine u slučaju kolizije s kutom cigle
                if((leftHit || rightHit) && (topHit || bottomHit)) {
                    const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
                    ball.speed = Math.min(ball.speed * 1.1, 8);

                    ball.dx = -ball.dx / currentSpeed * ball.speed;
                    ball.dy = -ball.dy / currentSpeed * ball.speed;
                }
                // promjena smjera u slučaju kolizije sa stranom cigle
                else if(leftHit || rightHit) {
                    ball.dx = -ball.dx;
                }
                else if(topHit || bottomHit) {
                    ball.dy = -ball.dy;
                }

                brick.destroyed = true;
                score++;

                if(score > highScore) {
                    highScore = score;

                    localStorage.setItem("breakoutHighScore", highScore);
                }

                if(score === TOTAL_BRICKS) {
                    gameState = "win";
                }

                break;
            }
        }
    }
}

// petlja igre
function gameLoop() {
    ctx.clearRect(0, 0, canvas_width, canvas_height);  

    // ispis početnog ekrana
    if(gameState === "ready") {
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font = "bold 36px Helvetica";
        ctx.fillText("BREAKOUT", canvas_width / 2, canvas_height / 2);

        ctx.font = "bold italic 18px Helvetica";
        ctx.fillText("Press SPACE to begin", canvas_width / 2, canvas_height / 2 + 28);

        initializeGame();
    }
    // logika igre
    else if(gameState === "play") {
        movePaddle();
        moveBall();
    }
    // ispis završnog ekrana
    else {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "yellow";
        ctx.font = "bold 40px Helvetica";
        
        if(gameState === "over") {
            ctx.fillText("GAME OVER", canvas_width / 2, canvas_height / 2);
        }
        else if(gameState === "win") {
            ctx.fillText("YOU WIN!", canvas_width / 2, canvas_height / 2);
        }

        ctx.fillStyle = "white";
        ctx.font = "bold 18px Helvetica";
        ctx.fillText("Score: " + score, canvas_width / 2, canvas_height / 2 + 28);

        ctx.font = "bold italic 18px Helvetica";
        ctx.fillText("Press SPACE to play again", canvas_width / 2, canvas_height / 2 + 52);
    }

    drawBricks();
    drawPaddle();
    drawBall();
    drawScore();

    requestAnimationFrame(gameLoop);
}

gameLoop();