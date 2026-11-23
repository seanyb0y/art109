
function drawDataFragments(){

    const now = performance.now();

    if(now >= nextDataFragmentAt){

        const text = pick(fragmentMessages);
        let size = rand(12, 16);
        const maxTextWidth =
            Math.max(1, canvas.width - 24);

        ctx.font = `${size}px monospace`;

        const fullTextWidth =
            ctx.measureText(text).width;

        if(fullTextWidth > maxTextWidth){
            size *= maxTextWidth / fullTextWidth;
        }

        ctx.font = `${size}px monospace`;

        const textWidth =
            ctx.measureText(text).width;

        const typingDuration =
            text.length * rand(65, 95);
        const holdDuration =
            rand(450, 750);
        const eraseDuration =
            text.length * rand(45, 70);

        dataFragments.push({
            text,
            x: rand(12, Math.max(12, canvas.width - textWidth - 12)),
            y: rand(50, Math.max(51, canvas.height - 16)),
            createdAt: now,
            typingDuration,
            holdDuration,
            eraseDuration,
            duration:
                typingDuration +
                holdDuration +
                eraseDuration +
                160,
            drift: rand(-12, 12),
            size,
            color: pick(["#00ff88", "#54ffd2", "#a4ff68"])
        });

        if(dataFragments.length > 24){
            dataFragments.shift();
        }

        nextDataFragmentAt =
            now + rand(900, 1800);
    }

    for(let i=dataFragments.length-1;i>=0;i--){

        if(
            now - dataFragments[i].createdAt >=
            dataFragments[i].duration
        ){
            dataFragments.splice(i, 1);
        }
    }

    ctx.save();

    dataFragments.forEach(fragment => {

        const age =
            now - fragment.createdAt;

        const textLength = fragment.text.length;
        const holdStartsAt =
            fragment.typingDuration;
        const eraseStartsAt =
            holdStartsAt + fragment.holdDuration;
        let visibleCharacters;

        if(age < holdStartsAt){
            visibleCharacters =
                Math.floor(
                    age / fragment.typingDuration *
                    textLength
                );
        }
        else if(age < eraseStartsAt){
            visibleCharacters = textLength;
        }
        else{
            const eraseProgress =
                Math.min(
                    1,
                    (age - eraseStartsAt) /
                    fragment.eraseDuration
                );

            visibleCharacters =
                Math.ceil(
                    textLength * (1 - eraseProgress)
                );
        }

        const showCursor =
            age < holdStartsAt ||
            age >= eraseStartsAt;
        const displayText =
            fragment.text.slice(0, visibleCharacters) +
            (showCursor ? "_" : "");

        if(!displayText){
            return;
        }

        const fadeIn = age / 120;
        const fadeOut =
            (fragment.duration - age) / 100;

        ctx.globalAlpha =
            Math.max(
                0,
                Math.min(1, fadeIn, fadeOut)
            );
        ctx.fillStyle = fragment.color;
        ctx.font = `${fragment.size}px monospace`;
        ctx.shadowColor = fragment.color;
        ctx.shadowBlur = 6;
        ctx.fillText(
            displayText,
            fragment.x + fragment.drift * age / fragment.duration,
            fragment.y - age * 0.012
        );
    });

    ctx.restore();
}



function draw(){

    drawBinaryBackground();

    ctx.fillStyle = "#000";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.drawImage(binaryBackground, 0, 0);

    drawCorporations(distantPolygons);

    distantStructures.forEach(
        drawStructure
    );

    drawCorporations();

    shuffle(
        structures
    ).forEach(
        drawStructure
    );

    drawDataFragments();
}

window.addEventListener(
    "wheel",
    e => {

        camera.x +=
            e.deltaY * 2;

        camera.x =
            Math.max(
                0,

                Math.min(
                    CITY_WIDTH -
                    canvas.width,

                    camera.x
                )
            );
    }
);

function animate(){

    update();
    draw();

    requestAnimationFrame(
        animate
    );
}

animate();
