(function () {
    const toggle = document.querySelector(".mobile-toggle");
    const mobileNav = document.querySelector(".mobile-nav");

    if (toggle && mobileNav) {
        toggle.addEventListener("click", function () {
            mobileNav.classList.toggle("open");
        });
    }

    const slider = document.querySelector("[data-hero-slider]");

    if (slider) {
        const slides = Array.from(slider.querySelectorAll(".hero-slide"));
        const dots = Array.from(slider.querySelectorAll(".hero-dot"));
        const prev = slider.querySelector("[data-hero-prev]");
        const next = slider.querySelector("[data-hero-next]");
        let index = 0;
        let timer = null;

        const show = function (target) {
            index = (target + slides.length) % slides.length;
            slides.forEach(function (slide, itemIndex) {
                slide.classList.toggle("active", itemIndex === index);
            });
            dots.forEach(function (dot, itemIndex) {
                dot.classList.toggle("active", itemIndex === index);
            });
        };

        const play = function () {
            window.clearInterval(timer);
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        };

        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
                play();
            });
        }

        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
                play();
            });
        }

        dots.forEach(function (dot, itemIndex) {
            dot.addEventListener("click", function () {
                show(itemIndex);
                play();
            });
        });

        if (slides.length > 1) {
            play();
        }
    }

    const lists = document.querySelectorAll("[data-filter-list]");

    lists.forEach(function (list) {
        const scope = list.closest(".section-wrap") || document;
        const input = scope.querySelector("[data-local-search]");
        const clear = scope.querySelector("[data-clear-search]");
        const buttons = Array.from(scope.querySelectorAll("[data-type-filter] button"));
        const empty = scope.querySelector("[data-empty-state]");
        const items = Array.from(list.querySelectorAll("[data-filter-item]"));
        let activeType = "all";

        const apply = function () {
            const keyword = input ? input.value.trim().toLowerCase() : "";
            let visible = 0;

            items.forEach(function (item) {
                const text = (item.getAttribute("data-keywords") || "").toLowerCase();
                const type = item.getAttribute("data-type") || "";
                const matchText = !keyword || text.indexOf(keyword) !== -1;
                const matchType = activeType === "all" || type.indexOf(activeType) !== -1;
                const shouldShow = matchText && matchType;
                item.style.display = shouldShow ? "" : "none";
                if (shouldShow) {
                    visible += 1;
                }
            });

            if (empty) {
                empty.classList.toggle("show", visible === 0);
            }
        };

        if (input) {
            const params = new URLSearchParams(window.location.search);
            const q = params.get("q");
            if (q) {
                input.value = q;
            }
            input.addEventListener("input", apply);
        }

        if (clear && input) {
            clear.addEventListener("click", function () {
                input.value = "";
                apply();
            });
        }

        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                activeType = button.getAttribute("data-type") || "all";
                buttons.forEach(function (item) {
                    item.classList.toggle("active", item === button);
                });
                apply();
            });
        });

        apply();
    });
})();

function initPlayer(src) {
    const video = document.querySelector(".js-video");
    const trigger = document.querySelector(".js-play-trigger");

    if (!video || !src) {
        return;
    }

    let prepared = false;
    let hlsInstance = null;

    const hideTrigger = function () {
        if (trigger) {
            trigger.classList.add("is-hidden");
        }
    };

    const begin = function () {
        const promise = video.play();
        if (promise && typeof promise.catch === "function") {
            promise.catch(function () {});
        }
    };

    const prepare = function () {
        if (prepared) {
            begin();
            return;
        }

        prepared = true;

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = src;
            video.addEventListener("loadedmetadata", begin, { once: true });
            begin();
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
            hlsInstance.loadSource(src);
            hlsInstance.attachMedia(video);
            hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, begin);
            return;
        }

        video.src = src;
        video.addEventListener("loadedmetadata", begin, { once: true });
        begin();
    };

    const start = function () {
        hideTrigger();
        prepare();
    };

    if (trigger) {
        trigger.addEventListener("click", start);
    }

    video.addEventListener("click", function () {
        if (!prepared) {
            start();
        }
    });

    video.addEventListener("play", hideTrigger);

    window.addEventListener("pagehide", function () {
        if (hlsInstance) {
            hlsInstance.destroy();
            hlsInstance = null;
        }
    });
}
