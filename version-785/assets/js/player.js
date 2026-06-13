function initializePlayer(videoId, buttonId, sourceUrl) {
    var video = document.getElementById(videoId);
    var button = document.getElementById(buttonId);
    var attached = false;
    var hlsInstance = null;

    if (!video || !button || !sourceUrl) {
        return;
    }

    function attach() {
        if (attached) {
            return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = sourceUrl;
            attached = true;
            video.load();
            return;
        }

        if (typeof Hls !== "undefined" && Hls.isSupported()) {
            hlsInstance = new Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hlsInstance.loadSource(sourceUrl);
            hlsInstance.attachMedia(video);
            attached = true;
            return;
        }

        video.src = sourceUrl;
        attached = true;
        video.load();
    }

    function play() {
        attach();
        button.classList.add("is-hidden");
        video.controls = true;
        var promise = video.play();

        if (promise && typeof promise.catch === "function") {
            promise.catch(function() {
                button.classList.remove("is-hidden");
            });
        }
    }

    button.addEventListener("click", play);

    video.addEventListener("click", function() {
        if (video.paused) {
            play();
        }
    });

    video.addEventListener("play", function() {
        button.classList.add("is-hidden");
    });

    video.addEventListener("ended", function() {
        button.classList.remove("is-hidden");
    });

    window.addEventListener("beforeunload", function() {
        if (hlsInstance) {
            hlsInstance.destroy();
        }
    });
}
