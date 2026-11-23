//////////////////////////////////////////////////
// STRUCTURE GENERATORS
//////////////////////////////////////////////////

const structureTypes = [
    "grid",
    "signal",
    "constellation",
    "branch",
    "glyph",
    "mesh"
];

function generateGrid(w,h){

    const lines = [];

    for(let x=0;x<w;x+=20){

        lines.push({
            x1:x,
            y1:0,
            x2:x,
            y2:h
        });
    }

    for(let y=0;y<h;y+=20){

        lines.push({
            x1:0,
            y1:y,
            x2:w,
            y2:y
        });
    }

    return shuffle(lines);
}

function generateSignal(w,h){

    const lines = [];

    let currentX = w/2;

    for(let y=h;y>0;y-=20){

        const nextX =
            currentX +
            rand(-50,50);

        lines.push({
            x1:currentX,
            y1:y,
            x2:nextX,
            y2:y-20
        });

        currentX = nextX;
    }

    return shuffle(lines);
}

function generateConstellation(w,h){

    const lines = [];
    const pts = [];

    for(let i=0;i<30;i++){

        pts.push({

            x:rand(0,w),
            y:rand(0,h)
        });
    }

    for(let i=0;i<pts.length-1;i++){

        lines.push({

            x1:pts[i].x,
            y1:pts[i].y,

            x2:pts[i+1].x,
            y2:pts[i+1].y
        });
    }

    return shuffle(lines);
}

function generateGlyph(w,h){

    const lines = [];

    for(let i=0;i<50;i++){

        const x =
            rand(0,w);

        const y =
            rand(0,h);

        const len =
            rand(20,100);

        const a =
            rand(
                0,
                Math.PI*2
            );

        lines.push({

            x1:x,
            y1:y,

            x2:x +
                Math.cos(a)*len,

            y2:y +
                Math.sin(a)*len
        });
    }

    return shuffle(lines);
}

function generateMesh(w,h){

    const lines = [];
    const pts = [];

    for(let i=0;i<25;i++){

        pts.push({

            x:rand(0,w),
            y:rand(0,h)
        });
    }

    for(let i=0;i<40;i++){

        const a =
            pick(pts);

        const b =
            pick(pts);

        lines.push({

            x1:a.x,
            y1:a.y,

            x2:b.x,
            y2:b.y
        });
    }

    return shuffle(lines);
}

function generateBranch(w,h){

    const lines = [];

    function recurse(
        x,
        y,
        len,
        angle,
        depth
    ){

        if(depth <= 0){
            return;
        }

        const nx =
            x +
            Math.cos(angle)*len;

        const ny =
            y +
            Math.sin(angle)*len;

        lines.push({

            x1:x,
            y1:y,

            x2:nx,
            y2:ny
        });

        recurse(
            nx,
            ny,
            len*.75,
            angle+.6,
            depth-1
        );

        recurse(
            nx,
            ny,
            len*.75,
            angle-.6,
            depth-1
        );
    }

    recurse(
        w/2,
        h/2,
        120,
        rand(0,Math.PI*2),
        5
    );

    return shuffle(lines);
}

function generatePolygon() {

    const segments = [];
    const points = [];

    const count =
        Math.floor(rand(6, 12));

    const radius =
        rand(300, 1000);

    for(let i = 0; i < count; i++){

        const angle =
            (Math.PI * 2 / count) * i;

        const r =
            radius * rand(0.6, 1.2);

        points.push({

            x: Math.cos(angle) * r,
            y: Math.sin(angle) * r
        });
    }

    for(let i = 0; i < points.length; i++){

        const a = points[i];

        const b =
            points[
                (i + 1) % points.length
            ];

        segments.push({

            x1: a.x,
            y1: a.y,

            x2: b.x,
            y2: b.y
        });
    }

    return shuffle(segments);
}

function generateCircuit(){

    const segs = [];

    let x = 0;
    let y = 0;

    for(let i=0;i<60;i++){

        const horizontal =
            Math.random() > .5;

        const dist =
            rand(
                50,
                250
            );

        const nx =
            horizontal ?
            x+dist : x;

        const ny =
            horizontal ?
            y : y+dist;

        segs.push({

            x1:x,
            y1:y,

            x2:nx,
            y2:ny
        });

        x = nx;
        y = ny;
    }

    return shuffle(segs);
}

function generateTerritory(){

    const segments = [];
    const points = [];

    const count =
        Math.floor(rand(8, 18));

    const radius =
        rand(300, 800);

    for(let i = 0; i < count; i++){

        const angle =
            (Math.PI * 2 / count) * i;

        const r =
            radius *
            rand(0.5, 1.3);

        points.push({

            x: Math.cos(angle) * r,
            y: Math.sin(angle) * r
        });
    }

    for(let i = 0; i < points.length; i++){

        const a = points[i];
        const b =
            points[
                (i + 1) % points.length
            ];

        segments.push({

            x1: a.x,
            y1: a.y,

            x2: b.x,
            y2: b.y
        });
    }

    return shuffle(segments);
}

function generateNetwork(){

    const segs = [];

    const points = [];

    for(let i=0;i<40;i++){

        points.push({

            x:rand(
                -500,
                500
            ),

            y:rand(
                -500,
                500
            )
        });
    }

    for(let i=0;i<60;i++){

        const a =
            pick(points);

        const b =
            pick(points);

        segs.push({

            x1:a.x,
            y1:a.y,

            x2:b.x,
            y2:b.y
        });
    }

    return shuffle(segs);
}

function generateFortress(){

    const segs = [];

    const size =
        rand(
            300,
            800
        );

    for(let i=0;i<8;i++){

        const s =
            size*(1-i*0.12);

        segs.push({
            x1:-s,
            y1:-s,
            x2:s,
            y2:-s
        });

        segs.push({
            x1:s,
            y1:-s,
            x2:s,
            y2:s
        });

        segs.push({
            x1:s,
            y1:s,
            x2:-s,
            y2:s
        });

        segs.push({
            x1:-s,
            y1:s,
            x2:-s,
            y2:-s
        });
    }

    return shuffle(segs);
}

function createStructure(x, isDistant = false){

    const width =
        rand(150,350);

    const height =
        rand(150,500);

    const type =
        pick(
            structureTypes
        );

    let blueprint = [];

    switch(type){

        case "grid":
            blueprint =
                generateGrid(
                    width,
                    height
                );
            break;

        case "signal":
            blueprint =
                generateSignal(
                    width,
                    height
                );
            break;

        case "constellation":
            blueprint =
                generateConstellation(
                    width,
                    height
                );
            break;

        case "glyph":
            blueprint =
                generateGlyph(
                    width,
                    height
                );
            break;

        case "mesh":
            blueprint =
                generateMesh(
                    width,
                    height
                );
            break;

        case "branch":
            blueprint =
                generateBranch(
                    width,
                    height
                );
            break;
    }

    return {

        x,

        y:
            rand(
                isDistant ? -100 : -200,
                canvas.height
            ),

        isDistant,
        blueprint,

        buildProgress:0,
        destroyProgress:0,

        timer:0,

        lifetime:
            rand(
                400,
                1200
            ),

        state:"build"
    };
}

function createCorporation(x, isDistant = false){

    const type = isDistant
        ? "polygon"
        : pick([
            "territory",
            "circuit",
            "polygon",
            "fortress",
            "network"
        ]);

    let geometry = [];

    switch(type){

        case "territory":
            geometry =
                generateTerritory();
            break;

        case "circuit":
            geometry =
                generateCircuit();
            break;

        case "polygon":
            geometry =
                generatePolygon();
            break;

        case "fortress":
            geometry =
                generateFortress();
            break;

        case "network":
            geometry =
                generateNetwork();
            break;
    }

    return {

        x,

        y: rand(
            isDistant ? -150 : -300,
            canvas.height + 300
        ),

        isDistant,
        geometry,

        build:0,

        type,

        rotation:
            rand(
                0,
                Math.PI*2
            )
    };
}

let p = 0;

while(p < CITY_WIDTH && !isDeepest){

    structures.push(
        createStructure(p)
    );

    p += isDeeper
        ? rand(400,700)
        : rand(30,90);
}

for(let i=0;i<(isDeepest ? 0 : (isDeeper ? 8 : 100));i++){

    corporations.push(

        createCorporation(

            rand(
                0,
                CITY_WIDTH
            )
        )
    );
}

let distantX = 0;

while(distantX < CITY_WIDTH && !isDeepest){

    distantStructures.push(
        createStructure(distantX, true)
    );

    distantX += isDeeper
        ? rand(400,700)
        : rand(50,100);
}

for(let i=0;i<(isDeepest ? 0 : (isDeeper ? 14 : 200));i++){

    distantPolygons.push(
        createCorporation(
            rand(0, CITY_WIDTH),
            true
        )
    );
}

const allStructures = [
    ...structures,
    ...distantStructures
];
const allCorporations = [
    ...corporations,
    ...distantPolygons
];

//////////////////////////////////////////////////
