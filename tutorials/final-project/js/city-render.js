// UPDATE
//////////////////////////////////////////////////

function update(){

    allCorporations.forEach(c => {

        c.build += 0.002;

        if(c.build > 1){
            c.build = 1;
        }
    });

    allStructures.forEach(s => {

        if(s.state === "build"){

            s.buildProgress += 0.04;

            if(
                s.buildProgress >=
                s.blueprint.length
            ){

                s.state =
                    "live";
            }
        }

        else if(
            s.state === "live"
        ){

            s.timer++;

            if(
                s.timer >
                s.lifetime
            ){

                s.state =
                    "destroy";
            }
        }

        else if(
            s.state === "destroy"
        ){

            s.destroyProgress += 0.05;

            if(
                s.destroyProgress >=
                s.blueprint.length
            ){

                Object.assign(
                    s,
                    createStructure(
                        s.x,
                        s.isDistant
                    )
                );
            }
        }
    });
}


function drawCorporations(items = corporations){

    items.forEach(c => {

        const x =
            c.x -
            camera.x;

        if(
            x < -2500 ||
            x > canvas.width + 2500
        ){
            return;
        }

        const buildProgress =
            c.geometry.length *
            c.build;
        const visible =
            Math.floor(buildProgress);

        ctx.save();

        ctx.translate(
            x,
            c.y
        );

        ctx.rotate(
            c.rotation
        );

        if(c.isDistant){
            const scale =
                isDeeper ? 0.8 : 0.45;

            ctx.scale(scale, scale);
            ctx.strokeStyle =
                "rgba(110,0,0,.5)";
            ctx.lineWidth = 1;
        }
        else{
            if(isDeeper){
                ctx.scale(1.15, 1.15);
            }

            ctx.strokeStyle =
                "rgba(255,0,0,1)";
        }

        for(let i=0;i<visible;i++){

            const seg =
                c.geometry[i];

            const glitch =
                Math.sin(
                    performance.now()
                    *0.0005 +
                    i
                ) * 15;

            ctx.beginPath();

            ctx.moveTo(
                seg.x1 + glitch,
                seg.y1
            );

            ctx.lineTo(
                seg.x2 - glitch,
                seg.y2
            );

            ctx.stroke();

            ctx.lineWidth = 4;
        }

        if(visible < c.geometry.length){
            const seg =
                c.geometry[visible];
            const progress =
                buildProgress - visible;
            const glitch =
                Math.sin(
                    performance.now()
                    *0.0005 +
                    visible
                ) * 15;
            const startX =
                seg.x1 + glitch;
            const endX =
                seg.x2 - glitch;

            ctx.beginPath();

            ctx.moveTo(
                startX,
                seg.y1
            );

            ctx.lineTo(
                startX +
                    (endX - startX) * progress,
                seg.y1 +
                    (seg.y2 - seg.y1) * progress
            );

            ctx.stroke();
        }

        ctx.restore();
    });
}

//////////////////////////////////////////////////
// DRAW STRUCTURES
//////////////////////////////////////////////////

function drawStructure(s){

    const worldX =
        s.x -
        camera.x;
    const transformed =
        s.isDistant ||
        isDeeper;
    const isDestroying =
        s.state === "destroy";

    const visible =
        isDestroying
        ? s.blueprint.length -
          Math.floor(
            s.destroyProgress
          )
        : Math.floor(
            s.buildProgress
          );
    const fullyVisible =
        isDestroying
            ? Math.max(0, visible - 1)
            : visible;

    if(transformed){
        ctx.save();
        ctx.translate(worldX, s.y);
        const scale =
            s.isDistant
                ? (isDeeper ? 0.8 : 0.45)
                : 1.15;

        ctx.scale(scale, scale);
    }

    if(s.isDistant){
        ctx.strokeStyle =
            "rgba(0,90,50,.6)";
    }
    else{
        ctx.strokeStyle =
            "rgba(0,255,136,.9)";
    }

    for(
        let i=0;
        i<fullyVisible;
        i++
    ){

        const seg =
            s.blueprint[i];

        ctx.beginPath();

        ctx.moveTo(
            (transformed ? 0 : worldX) +
            seg.x1,

            (transformed ? 0 : s.y) +
            seg.y1
        );

        ctx.lineTo(
            (transformed ? 0 : worldX) +
            seg.x2,

            (transformed ? 0 : s.y) +
            seg.y2
        );

        ctx.stroke();
    }

    if(isDestroying && visible > 0){
        const seg =
            s.blueprint[visible - 1];
        const progress =
            1 -
            (
                s.destroyProgress -
                Math.floor(s.destroyProgress)
            );
        const x =
            transformed ? 0 : worldX;
        const y =
            transformed ? 0 : s.y;
        const endX =
            seg.x1 +
            (seg.x2 - seg.x1) * progress;
        const endY =
            seg.y1 +
            (seg.y2 - seg.y1) * progress;

        ctx.beginPath();

        ctx.moveTo(
            x + seg.x1,
            y + seg.y1
        );

        ctx.lineTo(
            x + endX,
            y + endY
        );

        ctx.stroke();

        ctx.fillStyle =
            s.isDistant ? "#315846" : "#fff";

        ctx.beginPath();

        ctx.arc(
            x + endX,
            y + endY,
            2,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    if(
        s.state === "build" &&
        visible < s.blueprint.length
    ){
        const seg =
            s.blueprint[visible];
        const progress =
            s.buildProgress - visible;
        const x =
            transformed ? 0 : worldX;
        const y =
            transformed ? 0 : s.y;

        ctx.beginPath();

        ctx.moveTo(
            x + seg.x1,
            y + seg.y1
        );

        ctx.lineTo(
            x + seg.x1 +
                (seg.x2 - seg.x1) * progress,
            y + seg.y1 +
                (seg.y2 - seg.y1) * progress
        );

        ctx.stroke();
    }

    if(
        s.state === "build"
    ){

        const idx =
            Math.floor(
                s.buildProgress
            );

        const seg =
            s.blueprint[idx];

        if(seg){

            const t =
                s.buildProgress -
                idx;

            const px =
                seg.x1 +
                (seg.x2-seg.x1)*t;

            const py =
                seg.y1 +
                (seg.y2-seg.y1)*t;

            ctx.fillStyle =
                s.isDistant ? "#315846" : "#fff";

            ctx.beginPath();

            ctx.arc(
                (transformed ? 0 : worldX) + px,
                (transformed ? 0 : s.y) + py,
                2,
                0,
                Math.PI * 2
            );

            ctx.fill();
        }
    }

    if(transformed){
        ctx.restore();
    }
}

// text inputs -------------------------------------------------
