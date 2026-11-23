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

