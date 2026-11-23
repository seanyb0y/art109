function buildBoard(){
    boardItems = [];
    boardWidth = board.clientWidth;
    boardHeight = board.clientHeight;
    gridSpacing = Math.max(18, Math.min(28, Math.round(Math.min(boardWidth, boardHeight) / 32)));

    const margin = gridSpacing * 2;
    const corner = gridSpacing * 3;
    const frame = [
        {x: margin + corner, y: margin},
        {x: boardWidth - margin - corner, y: margin},
        {x: boardWidth - margin, y: margin + corner},
        {x: boardWidth - margin, y: boardHeight - margin - corner},
        {x: boardWidth - margin - corner, y: boardHeight - margin},
        {x: margin + corner, y: boardHeight - margin},
        {x: margin, y: boardHeight - margin - corner},
        {x: margin, y: margin + corner}
    ];
    addAnimatedPath([...frame, frame[0]], {
        stroke: "rgba(205, 31, 43, .65)",
        lineWidth: 2,
        opacity: .75
    });

    const traceCount = Math.min(220, Math.max(70, Math.floor(boardWidth * boardHeight / 8500)));

    for(let i = 0; i < traceCount; i++){
        const side = Math.floor(Math.random() * 4);
        const along = snap(
            randomBetween(margin, Math.max(margin, (side % 2 ? boardHeight : boardWidth) - margin)),
            gridSpacing
        );
        let x;
        let y;

        if(side === 0){
            x = along;
            y = margin;
        }
        else if(side === 1){
            x = boardWidth - margin;
            y = along;
        }
        else if(side === 2){
            x = along;
            y = boardHeight - margin;
        }
        else{
            x = margin;
            y = along;
        }

        drawTrace(x, y, gridSpacing);
    }

    const centerX = boardWidth / 2;
    const centerY = boardHeight / 2;
    const centerRadius = Math.max(44, Math.min(100, Math.min(boardWidth, boardHeight) * .13));
    const componentCount = Math.min(34, Math.max(8, Math.floor(boardWidth * boardHeight / 65000)));

    for(let i = 0; i < componentCount; i++){
        const x = randomBetween(margin + gridSpacing * 2, boardWidth - margin - gridSpacing * 2);
        const y = randomBetween(margin + gridSpacing * 2, boardHeight - margin - gridSpacing * 2);
        const distanceFromCenter = Math.hypot(x - centerX, y - centerY);

        if(distanceFromCenter > centerRadius * 1.8){
            drawComponent(x, y, randomBetween(gridSpacing * .45, gridSpacing * .9), false);
        }
    }

    drawComponent(centerX, centerY, centerRadius, true);
}

function drawBoard(time){
    context.clearRect(0, 0, boardWidth, boardHeight);
    drawGrid();

    for(const item of boardItems){
        drawProgress(item, getProgress(item, time));
    }
}

function animate(time){
    drawBoard(time);
    frameHandle = window.requestAnimationFrame(animate);
}

function updateMotionPreference(){
    if(motionPreference.matches){
        if(frameHandle !== null){
            window.cancelAnimationFrame(frameHandle);
            frameHandle = null;
        }
        drawBoard(performance.now());
    }
    else if(frameHandle === null){
        frameHandle = window.requestAnimationFrame(animate);
    }
}

function resizeBoard(){
    const pixelRatio = window.devicePixelRatio || 1;
    board.width = Math.round(board.clientWidth * pixelRatio);
    board.height = Math.round(board.clientHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    buildBoard();
    drawBoard(performance.now());

    if(!motionPreference.matches && frameHandle === null){
        frameHandle = window.requestAnimationFrame(animate);
    }
}

window.addEventListener("resize", resizeBoard);
motionPreference.addEventListener("change", updateMotionPreference);
resizeBoard();
