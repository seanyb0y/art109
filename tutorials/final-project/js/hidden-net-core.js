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
