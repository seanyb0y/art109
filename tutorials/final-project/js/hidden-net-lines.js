function addLine(startX, startY, endX, endY, stroke, lineWidth, glow){
    addAnimatedPath(
        [{x: startX, y: startY}, {x: endX, y: endY}],
        {stroke, lineWidth, glow}
    );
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

