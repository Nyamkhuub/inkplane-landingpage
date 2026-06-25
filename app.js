/* ==========================================================================
   InkPlanes Landing Page Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Theme Management
    const themeToggleBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme');
        let newTheme = 'light';
        
        if (theme === 'light') {
            newTheme = 'dark';
        }
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // ==========================================================================
    // Interactive Mini-Game (10x10 Grid Radar Sweep)
    // ==========================================================================
    const gridElement = document.getElementById('interactive-grid');
    const feedbackElement = document.getElementById('game-feedback');
    const shotsLeftElement = document.getElementById('shots-left');
    const restartBtn = document.getElementById('btn-restart');
    const statusIndicator = document.querySelector('.status-indicator');

    const GRID_SIZE = 10;
    let shotsLeft = 3;
    let gameOver = false;
    let planeCoordinates = []; // List of {x, y, role} 'head' or 'body'
    let shotsFired = new Set(); // Stores "x,y" strings

    // Initialize Game
    initGame();

    restartBtn.addEventListener('click', () => {
        initGame();
    });

    function initGame() {
        shotsLeft = 3;
        gameOver = false;
        planeCoordinates = [];
        shotsFired.clear();
        
        shotsLeftElement.textContent = shotsLeft;
        feedbackElement.textContent = "Click a coordinate on the grid to fire...";
        feedbackElement.style.color = "var(--text-primary)";
        
        statusIndicator.className = "status-indicator active";

        // Generate Grid UI
        gridElement.innerHTML = '';
        for (let r = 1; r <= GRID_SIZE; r++) {
            for (let c = 1; c <= GRID_SIZE; c++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', () => handleCellClick(c, r, cell));
                gridElement.appendChild(cell);
            }
        }

        // Generate valid hidden plane
        generateHiddenPlane();
    }

    // Generate random valid plane geometry
    function generateHiddenPlane() {
        const orientations = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
        let isValid = false;
        
        while (!isValid) {
            // Pick random head coordinate
            const hx = Math.floor(Math.random() * GRID_SIZE) + 1;
            const hy = Math.floor(Math.random() * GRID_SIZE) + 1;
            const orientation = orientations[Math.floor(Math.random() * orientations.length)];
            
            const tempCoords = computePlaneCoords(hx, hy, orientation);
            
            // Validate if all cells fit inside 10x10 grid boundaries
            const fits = tempCoords.every(coord => 
                coord.x >= 1 && coord.x <= GRID_SIZE && 
                coord.y >= 1 && coord.y <= GRID_SIZE
            );
            
            if (fits) {
                planeCoordinates = tempCoords;
                isValid = true;
            }
        }
    }

    // Compute relative plane offsets based on orientation
    // A plane consists of 8 cells: 1 Head, 3 Wings, 1 Fuselage (tail connector), 3 Tail cells
    function computePlaneCoords(hx, hy, orientation) {
        let coords = [];
        
        // Add Head (always role: head)
        coords.push({ x: hx, y: hy, role: 'head' });

        if (orientation === 'UP') {
            // Head is at the top
            // Wings: (hx-1, hy+1), (hx, hy+1), (hx+1, hy+1)
            coords.push({ x: hx - 1, y: hy + 1, role: 'body' });
            coords.push({ x: hx,     y: hy + 1, role: 'body' });
            coords.push({ x: hx + 1, y: hy + 1, role: 'body' });
            
            // Fuselage: (hx, hy+2)
            coords.push({ x: hx,     y: hy + 2, role: 'body' });
            
            // Tail: (hx-1, hy+3), (hx, hy+3), (hx+1, hy+3)
            coords.push({ x: hx - 1, y: hy + 3, role: 'body' });
            coords.push({ x: hx,     y: hy + 3, role: 'body' });
            coords.push({ x: hx + 1, y: hy + 3, role: 'body' });
            
        } else if (orientation === 'DOWN') {
            // Head is at the bottom
            // Wings: (hx-1, hy-1), (hx, hy-1), (hx+1, hy-1)
            coords.push({ x: hx - 1, y: hy - 1, role: 'body' });
            coords.push({ x: hx,     y: hy - 1, role: 'body' });
            coords.push({ x: hx + 1, y: hy - 1, role: 'body' });
            
            // Fuselage: (hx, hy-2)
            coords.push({ x: hx,     y: hy - 2, role: 'body' });
            
            // Tail: (hx-1, hy-3), (hx, hy-3), (hx+1, hy-3)
            coords.push({ x: hx - 1, y: hy - 3, role: 'body' });
            coords.push({ x: hx,     y: hy - 3, role: 'body' });
            coords.push({ x: hx + 1, y: hy - 3, role: 'body' });
            
        } else if (orientation === 'LEFT') {
            // Head is at the left
            // Wings: (hx+1, hy-1), (hx+1, hy), (hx+1, hy+1)
            coords.push({ x: hx + 1, y: hy - 1, role: 'body' });
            coords.push({ x: hx + 1, y: hy,     role: 'body' });
            coords.push({ x: hx + 1, y: hy + 1, role: 'body' });
            
            // Fuselage: (hx+2, hy)
            coords.push({ x: hx + 2, y: hy,     role: 'body' });
            
            // Tail: (hx+3, hy-1), (hx+3, hy), (hx+3, hy+1)
            coords.push({ x: hx + 3, y: hy - 1, role: 'body' });
            coords.push({ x: hx + 3, y: hy,     role: 'body' });
            coords.push({ x: hx + 3, y: hy + 1, role: 'body' });
            
        } else if (orientation === 'RIGHT') {
            // Head is at the right
            // Wings: (hx-1, hy-1), (hx-1, hy), (hx-1, hy+1)
            coords.push({ x: hx - 1, y: hy - 1, role: 'body' });
            coords.push({ x: hx - 1, y: hy,     role: 'body' });
            coords.push({ x: hx - 1, y: hy + 1, role: 'body' });
            
            // Fuselage: (hx-2, hy)
            coords.push({ x: hx - 2, y: hy,     role: 'body' });
            
            // Tail: (hx-3, hy-1), (hx-3, hy), (hx-3, hy+1)
            coords.push({ x: hx - 3, y: hy - 1, role: 'body' });
            coords.push({ x: hx - 3, y: hy,     role: 'body' });
            coords.push({ x: hx - 3, y: hy + 1, role: 'body' });
        }
        
        return coords;
    }

    // Handles clicking a cell on the grid
    function handleCellClick(x, y, cellElement) {
        if (gameOver) return;
        
        const coordKey = `${x},${y}`;
        if (shotsFired.has(coordKey)) return; // Already shot here
        
        shotsFired.add(coordKey);
        shotsLeft--;
        shotsLeftElement.textContent = shotsLeft;
        
        cellElement.classList.add('shot');

        // Check hit status
        const hitPart = planeCoordinates.find(coord => coord.x === x && coord.y === y);
        
        if (hitPart) {
            if (hitPart.role === 'head') {
                // Fatal Hit - Destroyed!
                cellElement.classList.add('fatal-hit');
                triggerVictory();
            } else {
                // Body Hit
                cellElement.classList.add('hit');
                feedbackElement.textContent = `Body Hit at (${x}, ${y})!`;
                feedbackElement.style.color = "var(--color-blue-ink)";
                
                if (shotsLeft === 0) {
                    triggerLoss();
                }
            }
        } else {
            // Miss
            cellElement.classList.add('miss');
            feedbackElement.textContent = `Miss at (${x}, ${y})!`;
            feedbackElement.style.color = "var(--text-secondary)";
            
            if (shotsLeft === 0) {
                triggerLoss();
            }
        }
    }

    // Won game: hit head
    function triggerVictory() {
        gameOver = true;
        feedbackElement.textContent = "FATAL HIT! Plane destroyed! You Win! 🎉";
        feedbackElement.style.color = "var(--color-red-ink)";
        statusIndicator.className = "status-indicator victory";
        
        // Reveal rest of plane body in nice styling
        revealPlane(true);
    }

    // Lost game: ran out of shots without hitting head
    function triggerLoss() {
        gameOver = true;
        feedbackElement.textContent = "Out of shots! Plane escaped. Try again!";
        feedbackElement.style.color = "var(--text-secondary)";
        statusIndicator.className = "status-indicator";
        
        // Reveal full plane to show where it was
        revealPlane(false);
    }

    // Reveal all coordinates of the plane
    function revealPlane(isWin) {
        planeCoordinates.forEach(coord => {
            const cell = gridElement.querySelector(`[data-col="${coord.x}"][data-row="${coord.y}"]`);
            if (cell) {
                if (coord.role === 'head') {
                    if (!cell.classList.contains('shot')) {
                        cell.classList.add('shot', 'fatal-hit');
                    }
                } else {
                    if (!cell.classList.contains('shot')) {
                        cell.classList.add('revealed-body');
                    }
                }
            }
        });
    }
});
