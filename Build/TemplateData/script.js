(function () {
    "use strict";

    const canvas = document.querySelector("#unity-canvas");

    const loadingScreen = document.querySelector("#loading-screen");
    const movingPiece = document.querySelector("#moving-piece");

    const loadingLabel = document.querySelector("#loading-label");
    const loadingProgress = document.querySelector("#loading-progress");
    const progressFill = document.querySelector("#loading-progress-fill");
    const loadingError = document.querySelector("#loading-error");


    // ------------------------------------
    // LOADING FUNCTIONS
    // ------------------------------------

    function updateProgress(progress) {

        const percentage = Math.round(progress * 100);

        progressFill.style.width = percentage + "%";

        loadingProgress.setAttribute(
            "aria-valuenow",
            percentage
        );

        loadingLabel.textContent = "Cargando... " + percentage + "%";
    }


    function finishLoading() {

        // Obtener la posición actual de la pieza.
        const currentTransform = getComputedStyle(movingPiece).transform;

        // Detener la animación repetitiva.
        movingPiece.getAnimations().forEach(animation => {
            animation.cancel();
        });

        // Respetar las preferencias de movimiento del usuario.
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        // Animar la pieza hasta su posición definitiva.
        const placementAnimation = movingPiece.animate(
            [
                {
                    transform: currentTransform === "none"
                        ? "translateX(0)"
                        : currentTransform
                },
                {
                    transform: "translateX(0)"
                }
            ],
            {
                duration: reducedMotion ? 1 : 700,
                easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                fill: "forwards"
            }
        );

        placementAnimation.finished.then(() => {

            loadingLabel.textContent = "¡Puzle completado!";

            // Ocultar pantalla de carga.
            loadingScreen.classList.add("is-hidden");

            // Eliminarla cuando termine la transición.
            const removeScreen = () => {
                if (loadingScreen.isConnected) {
                    loadingScreen.remove();
                }
            };

            loadingScreen.addEventListener(
                "transitionend",
                (event) => {
                    if (event.propertyName === "opacity") {
                        removeScreen();
                    }
                },
                { once: true }
            );

            // Protección por si no se dispara transitionend.
            setTimeout(removeScreen, 500);

        }).catch(() => {
            loadingScreen.classList.add("is-hidden");
            setTimeout(() => loadingScreen.remove(), 500);
        });
    }


    function showError(message) {

        console.error("Unity loading error:", message);

        loadingLabel.textContent = "No se pudo cargar el juego.";

        loadingError.textContent = String(message);
        loadingError.hidden = false;

        loadingProgress.hidden = true;

        movingPiece.style.animationPlayState = "paused";
    }


    // ------------------------------------
    // CANVAS CONFIGURATION
    // ------------------------------------

    canvas.width = 960;
    canvas.height = 600;

    canvas.style.background = "#231F20";

    // ------------------------------------
    // CANVAS RESIZE
    // ------------------------------------

    function resizeCanvas() {
        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";
    }

    // Initial size
    resizeCanvas();

    // Update when window changes size
    window.addEventListener("resize", resizeCanvas);

    // ------------------------------------
    // MOBILE CONFIGURATION
    // ------------------------------------

    const isMobile = /iPhone|iPad|iPod|Android/i.test(
        navigator.userAgent
    );

    if (isMobile) {

        document.body.classList.add("mobile");

        const meta = document.querySelector('meta[name="viewport"]');

        meta.content =
            "width=device-width, height=device-height, initial-scale=1.0, user-scalable=no, shrink-to-fit=yes";

        canvas.style.width = "100%";
        canvas.style.height = "100%";
    }


    // ------------------------------------
    // LOAD UNITY
    // ------------------------------------

    const loaderScript = document.createElement("script");

    loaderScript.src = "Build/Build.loader.js";

    loaderScript.onload = function () {

        const config = {

            arguments: [],
            matchWebGLToCanvasSize: true,
            dataUrl: "Build/Build.data.br",
            frameworkUrl: "Build/Build.framework.js.br",


            codeUrl: "Build/Build.wasm.br",


            streamingAssetsUrl: "StreamingAssets",

            companyName: "Abotacion",
            productName: "Puzzle",
            productVersion: "0.1.0"
        };

        document.title = "Unity Web Player | " + config.productName;


        // Initialize Unity and track loading progress.
        createUnityInstance(
            canvas,
            config,
            (progress) => {
                updateProgress(progress);
            }

        ).then((unityInstance) => {

            window.unityInstance = unityInstance;

            resizeCanvas();

            updateProgress(1);

            // Complete the puzzle when Unity finishes loading.
            finishLoading();

        }).catch((message) => {

            showError(message);

        });
    };


    loaderScript.onerror = function () {
        showError("No se pudo cargar el archivo de Unity.");
    };


    document.body.appendChild(loaderScript);

})();
