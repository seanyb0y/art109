const board = document.getElementById("circuit-board");
const context = board.getContext("2d");

if(!context){
    throw new Error("Unable to create the hidden net circuit-board canvas.");
}

const colors = ["#71121b", "#9d1722", "#cc202c", "#f13b45"];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let boardItems = [];
let frameHandle = null;
let boardWidth = 0;
let boardHeight = 0;
let gridSpacing = 24;

function randomBetween(min, max){
    return min + Math.random() * (max - min);
}

function snap(value, spacing){
    return Math.round(value / spacing) * spacing;
}

function addAnimatedPath(points, options){
    let length = 0;

    for(let i = 1; i < points.length; i++){
        length += Math.hypot(
            points[i].x - points[i - 1].x,
            points[i].y - points[i - 1].y
        );
    }

    if(length === 0){
        return;
    }

    const drawDuration = randomBetween(1.1, 2.4);
    const holdDuration = randomBetween(.35, 1.5);
    const eraseDuration = randomBetween(.9, 2);
    const gapDuration = randomBetween(.1, 1.2);

    boardItems.push({
        points,
        length,
        drawDuration,
        holdDuration,
        eraseDuration,
        gapDuration,
        offset: randomBetween(0, drawDuration + holdDuration + eraseDuration + gapDuration),
        fill: options.fill || null,
        fillOpacity: options.fillOpacity || 0,
        stroke: options.stroke || colors[Math.floor(Math.random() * colors.length)],
        lineWidth: options.lineWidth || 1,
        opacity: options.opacity === undefined ? .8 : options.opacity,
        glow: options.glow || 0
    });
}

function addPolygon(x, y, radius, sides, rotation, fill, stroke, lineWidth, fillOpacity){
    const vertices = [];

    for(let i = 0; i < sides; i++){
        const angle = rotation + (Math.PI * 2 * i) / sides;
        vertices.push({
            x: x + Math.cos(angle) * radius,
            y: y + Math.sin(angle) * radius
        });
    }

    addAnimatedPath([...vertices, vertices[0]], {
        fill,
        fillOpacity,
        stroke,
        lineWidth
    });
}

function addLine(startX, startY, endX, endY, stroke, lineWidth, glow){
    addAnimatedPath(
        [{x: startX, y: startY}, {x: endX, y: endY}],
        {stroke, lineWidth, glow}
    );
}

function drawGrid(){
    context.beginPath();

    for(let x = 0; x <= boardWidth; x += gridSpacing){
        context.moveTo(x, 0);
        context.lineTo(x, boardHeight);
    }

    for(let y = 0; y <= boardHeight; y += gridSpacing){
        context.moveTo(0, y);
        context.lineTo(boardWidth, y);
    }

    context.strokeStyle = "rgba(151, 20, 31, .17)";
    context.lineWidth = 1;
    context.stroke();
}

function drawProgress(item, progress){
    if(progress <= 0){
        return;
    }

    if(item.fill){
        const fillProgress = Math.max(0, Math.min(1, (progress - .45) / .55));
        if(fillProgress > 0){
            context.beginPath();
            context.moveTo(item.points[0].x, item.points[0].y);
            for(let i = 1; i < item.points.length - 1; i++){
                context.lineTo(item.points[i].x, item.points[i].y);
            }
            context.closePath();
            context.fillStyle = item.fill;
            context.globalAlpha = item.fillOpacity * fillProgress;
            context.fill();
            context.globalAlpha = 1;
        }
    }

    let remaining = item.length * progress;
    context.beginPath();
    context.moveTo(item.points[0].x, item.points[0].y);

    for(let i = 1; i < item.points.length; i++){
        const start = item.points[i - 1];
        const end = item.points[i];
        const segmentLength = Math.hypot(end.x - start.x, end.y - start.y);
        const drawnLength = Math.min(remaining, segmentLength);

        if(segmentLength > 0 && drawnLength > 0){
            const fraction = drawnLength / segmentLength;
            context.lineTo(
                start.x + (end.x - start.x) * fraction,
                start.y + (end.y - start.y) * fraction
            );
        }

        remaining -= drawnLength;
        if(remaining <= 0){
            break;
        }
    }

    context.strokeStyle = item.stroke;
    context.globalAlpha = item.opacity;
    context.lineWidth = item.lineWidth;
    context.lineJoin = "bevel";
    context.lineCap = "square";
    context.shadowColor = "#ff1f2d";
    context.shadowBlur = item.glow;
    context.stroke();
    context.globalAlpha = 1;
    context.shadowBlur = 0;
}

function getProgress(item, time){
    if(motionPreference.matches){
        return 1;
    }

    const cycle =
        item.drawDuration +
        item.holdDuration +
        item.eraseDuration +
        item.gapDuration;
    let phase = (time / 1000 + item.offset) % cycle;

    if(phase < item.drawDuration){
        return phase / item.drawDuration;
    }

    phase -= item.drawDuration;
    if(phase < item.holdDuration){
        return 1;
    }

    phase -= item.holdDuration;
    if(phase < item.eraseDuration){
        return 1 - phase / item.eraseDuration;
    }

    return 0;
}

function drawTrace(startX, startY, spacing){
    const directions = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
    ];
    const margin = spacing;
    const points = [{x: startX, y: startY}];
    let x = startX;
    let y = startY;
    let previousDirection = null;
    const segmentCount = 4 + Math.floor(Math.random() * 7);

    for(let i = 0; i < segmentCount; i++){
        let direction = directions[Math.floor(Math.random() * directions.length)];

        if(previousDirection &&
            direction[0] === -previousDirection[0] &&
            direction[1] === -previousDirection[1]){
            direction = directions[(directions.indexOf(direction) + 1) % directions.length];
        }

        const distance = spacing * (1 + Math.floor(Math.random() * 4));
        x = Math.max(margin, Math.min(boardWidth - margin, x + direction[0] * distance));
        y = Math.max(margin, Math.min(boardHeight - margin, y + direction[1] * distance));
        points.push({x, y});
        previousDirection = direction;
    }

    const bright = Math.random() < .18;
    addAnimatedPath(points, {
        stroke: colors[Math.floor(Math.random() * colors.length)],
        lineWidth: bright ? 2 : 1,
        opacity: bright ? .95 : .7,
        glow: bright ? 8 : 2
    });

    if(bright){
        const end = points[points.length - 1];
        addPolygon(end.x, end.y, Math.max(2, spacing * .12), 4, Math.PI / 4, "#ff454d", "#ff8c91", 1, .6);
    }
}

function drawComponent(x, y, radius, central){
    const sides = central ? 8 : 6;
    const rotation = central ? Math.PI / 8 : Math.PI / 6;
    const fill = central ? "rgba(23, 3, 6, .96)" : "rgba(23, 3, 6, .85)";

    addPolygon(
        x,
        y,
        radius,
        sides,
        rotation,
        fill,
        central ? "#f13b45" : "#b51f2b",
        central ? 2.5 : 1.5,
        .9
    );
    addPolygon(
        x,
        y,
        radius * .68,
        sides,
        rotation,
        "rgba(50, 5, 10, .8)",
        central ? "#bf2833" : "#71121b",
        1,
        .8
    );

    const pinCount = central ? 12 : 4;
    for(let i = 0; i < pinCount; i++){
        const angle = (Math.PI * 2 * i) / pinCount;
        const inner = radius * 1.02;
        const outer = radius + (central ? 16 : 9);
        addLine(
            x + Math.cos(angle) * inner,
            y + Math.sin(angle) * inner,
            x + Math.cos(angle) * outer,
            y + Math.sin(angle) * outer,
            central ? "#ef343f" : "#9d1722",
            central ? 2 : 1.5,
            central ? 2 : 0
        );
    }

    if(central){
        addPolygon(x, y, radius * .25, 4, Math.PI / 4, "#f13b45", "#ff8c91", 1, 1);
        addPolygon(x, y, radius * .42, 20, 0, null, "#ff454d", 1, 0);
    }
    else{
        addLine(
            x - radius * .35,
            y,
            x + radius * .35,
            y,
            "#d52b36",
            1,
            0
        );
    }
}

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
