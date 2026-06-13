(function () {
    var navToggle = document.querySelector("[data-nav-toggle]");
    var navPanel = document.querySelector("[data-nav-panel]");

    if (navToggle && navPanel) {
        navToggle.addEventListener("click", function () {
            navPanel.classList.toggle("is-open");
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    var previous = document.querySelector("[data-hero-prev]");
    var next = document.querySelector("[data-hero-next]");
    var current = 0;
    var timer = null;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }

        current = (index + slides.length) % slides.length;

        slides.forEach(function (slide, slideIndex) {
            slide.classList.toggle("is-active", slideIndex === current);
        });

        dots.forEach(function (dot, dotIndex) {
            dot.classList.toggle("is-active", dotIndex === current);
        });
    }

    function startHeroTimer() {
        if (timer || slides.length < 2) {
            return;
        }

        timer = window.setInterval(function () {
            showSlide(current + 1);
        }, 5200);
    }

    function restartHeroTimer() {
        if (timer) {
            window.clearInterval(timer);
            timer = null;
        }
        startHeroTimer();
    }

    if (previous) {
        previous.addEventListener("click", function () {
            showSlide(current - 1);
            restartHeroTimer();
        });
    }

    if (next) {
        next.addEventListener("click", function () {
            showSlide(current + 1);
            restartHeroTimer();
        });
    }

    dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
            showSlide(Number(dot.getAttribute("data-hero-dot")) || 0);
            restartHeroTimer();
        });
    });

    startHeroTimer();

    var searchInputs = Array.prototype.slice.call(document.querySelectorAll("[data-search-input]"));
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var activeFilter = "all";

    function filterCards() {
        var searchValue = searchInputs.length ? searchInputs[0].value.trim().toLowerCase() : "";
        var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card, .ranking-item"));

        cards.forEach(function (card) {
            var searchable = [
                card.getAttribute("data-title") || "",
                card.getAttribute("data-meta") || ""
            ].join(" ").toLowerCase();
            var category = card.getAttribute("data-category") || "";
            var matchesSearch = !searchValue || searchable.indexOf(searchValue) !== -1;
            var matchesFilter = activeFilter === "all" || category === activeFilter;

            card.classList.toggle("is-hidden-card", !(matchesSearch && matchesFilter));
        });
    }

    searchInputs.forEach(function (input) {
        input.addEventListener("input", filterCards);
    });

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeFilter = button.getAttribute("data-filter") || "all";

            filterButtons.forEach(function (item) {
                item.classList.toggle("is-active", item === button);
            });

            filterCards();
        });
    });

    var params = new URLSearchParams(window.location.search);
    var query = params.get("q");
    if (query && searchInputs.length) {
        searchInputs[0].value = query;
        filterCards();
    }
})();

function initPlayer(streamUrl) {
    var video = document.getElementById("moviePlayer");
    var button = document.getElementById("startPlayback");
    var hlsInstance = null;
    var isReady = false;

    if (!video || !button || !streamUrl) {
        return;
    }

    function prepare() {
        if (isReady) {
            return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = streamUrl;
            isReady = true;
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            hlsInstance = new window.Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hlsInstance.loadSource(streamUrl);
            hlsInstance.attachMedia(video);
            isReady = true;
        }
    }

    function play() {
        prepare();
        button.classList.add("is-hidden");
        var playback = video.play();

        if (playback && typeof playback.catch === "function") {
            playback.catch(function () {
                button.classList.remove("is-hidden");
            });
        }
    }

    button.addEventListener("click", play);
    video.addEventListener("click", function () {
        if (video.paused) {
            play();
        }
    });
    video.addEventListener("play", function () {
        button.classList.add("is-hidden");
    });
    video.addEventListener("pause", function () {
        button.classList.remove("is-hidden");
    });
    window.addEventListener("beforeunload", function () {
        if (hlsInstance) {
            hlsInstance.destroy();
        }
    });
}
