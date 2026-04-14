const boardEl = document.getElementById('board');
const outsideEl = document.getElementById('outsidePieceContainer');
const uploadInput = document.getElementById('imageUpload');
const finishBtn = document.getElementById('finishBtn');
const messageEl = document.getElementById('message');

// A placeholder image to start with
let currentImage = 'https://picsum.photos/id/1015/300/300'; 
let boardState = []; // Will hold values 0-8. 'null' represents the empty spot.
let outsidePieceValue = null;
let emptyIndex = null;
let isGameOver = false;

// Initialize the game
function initGame() {
    isGameOver = false;
    messageEl.innerText = '';
    finishBtn.disabled = false;
    
    // 1. Pick a random piece (0-8) to remove
    // outsidePieceValue = Math.floor(Math.random() * 9);
    outsidePieceValue = 8;
    
    // 2. Set up the initial solved board state, but replace the outside piece with 'null'
    boardState = [];
    for (let i = 0; i < 9; i++) {
        if (i === outsidePieceValue) {
            boardState.push(null);
            emptyIndex = i;
        } else {
            boardState.push(i);
        }
    }

    // 3. Render the outside piece
    renderOutsidePiece();

    // 4. Shuffle the board (by making valid moves so it remains solvable)
    shuffleBoard();
    
    // 5. Draw the board on the screen
    renderBoard();
}

// Render the piece sitting outside the board
function renderOutsidePiece() {
    outsideEl.innerHTML = '';
    const div = document.createElement('div');
    div.classList.add('tile');
    div.style.backgroundImage = `url(${currentImage})`;
    
    // Calculate which part of the image to show
    const row = Math.floor(outsidePieceValue / 3);
    const col = outsidePieceValue % 3;
    div.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
    
    outsideEl.appendChild(div);
}

// Render the 3x3 board
function renderBoard() {
    boardEl.innerHTML = '';
    boardState.forEach((pieceValue, index) => {
        const div = document.createElement('div');
        
        if (pieceValue === null) {
            div.classList.add('empty-slot');
        } else {
            div.classList.add('tile');
            div.style.backgroundImage = `url(${currentImage})`;
            
            // Calculate background position based on the ORIGINAL piece value
            const row = Math.floor(pieceValue / 3);
            const col = pieceValue % 3;
            div.style.backgroundPosition = `-${col * 100}px -${row * 100}px`;
            
            // Add click event to move
            div.addEventListener('click', () => handleTileClick(index));
        }
        boardEl.appendChild(div);
    });
}

// Handle clicking a tile
function handleTileClick(clickedIndex) {
    if (isGameOver) return;

    // Check if clicked tile is adjacent to the empty slot
    const validMoves = getValidMoves(emptyIndex);
    if (validMoves.includes(clickedIndex)) {
        // Swap them in the array
        boardState[emptyIndex] = boardState[clickedIndex];
        boardState[clickedIndex] = null;
        emptyIndex = clickedIndex; // Update empty index tracking
        
        renderBoard();
    }
}

// Find neighbors (up, down, left, right) for a given index in a 3x3 grid
function getValidMoves(index) {
    const moves = [];
    const row = Math.floor(index / 3);
    const col = index % 3;

    if (row > 0) moves.push(index - 3); // Up
    if (row < 2) moves.push(index + 3); // Down
    if (col > 0) moves.push(index - 1); // Left
    if (col < 2) moves.push(index + 1); // Right

    return moves;
}

// Shuffle by simulating 100 random valid clicks
function shuffleBoard() {
    for (let i = 0; i < 150; i++) {
        const validMoves = getValidMoves(emptyIndex);
        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        
        boardState[emptyIndex] = boardState[randomMove];
        boardState[randomMove] = null;
        emptyIndex = randomMove;
    }
}

// The "Finish" Button Logic
finishBtn.addEventListener('click', () => {
    if (isGameOver) return;
    isGameOver = true;
    finishBtn.disabled = true;

    // Plop the outside piece into the current empty slot
    boardState[emptyIndex] = outsidePieceValue;
    
    // Clear the outside container
    outsideEl.innerHTML = '';
    
    // Re-render board with the piece inserted
    renderBoard();

    // Check if the board is perfectly sorted [0, 1, 2, 3, 4, 5, 6, 7, 8]
    let isWin = true;
    for (let i = 0; i < 9; i++) {
        if (boardState[i] !== i) {
            isWin = false;
            break;
        }
    }

    if (isWin) {
        messageEl.innerText = "🎉 YOU WIN! Perfect match! 🎉";
        messageEl.style.color = "#4CAF50";
    } else {
        messageEl.innerText = "❌ Incorrect! The pieces are in the wrong spots.";
        messageEl.style.color = "#ff4444";
    }
});

// Handle custom image uploads
uploadInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentImage = event.target.result;
            document.querySelector("#hintImg").src = currentImage;
            initGame(); // Restart game with new image
        }
        reader.readAsDataURL(file);
        
    }
});

// Start the game initially
initGame();