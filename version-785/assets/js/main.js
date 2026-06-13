(function() {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    ready(function() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var mobileNav = document.querySelector("[data-mobile-nav]");

        if (toggle && mobileNav) {
            toggle.addEventListener("click", function() {
                mobileNav.classList.toggle("is-open");
            });
        }

        document.querySelectorAll("[data-hero-carousel]").forEach(function(carousel) {
            var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
            var dots = Array.prototype.slice.call(carousel.querySelectorAll("[data-hero-dot]"));
            var current = 0;

            function show(index) {
                current = (index + slides.length) % slides.length;
                slides.forEach(function(slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === current);
                });
                dots.forEach(function(dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === current);
                });
            }

            dots.forEach(function(dot) {
                dot.addEventListener("click", function() {
                    show(parseInt(dot.getAttribute("data-hero-dot"), 10));
                });
            });

            if (slides.length > 1) {
                setInterval(function() {
                    show(current + 1);
                }, 5200);
            }
        });

        document.querySelectorAll("[data-filter-scope]").forEach(function(scope) {
            var search = scope.querySelector("[data-search-input]");
            var selects = Array.prototype.slice.call(scope.querySelectorAll("[data-filter-select]"));
            var clear = scope.querySelector("[data-filter-clear]");
            var grid = scope.parentElement.querySelector("[data-card-grid]") || document.querySelector("[data-card-grid]");

            if (!grid) {
                return;
            }

            var cards = Array.prototype.slice.call(grid.querySelectorAll(".movie-card"));

            function normalize(value) {
                return (value || "").toString().trim().toLowerCase();
            }

            function apply() {
                var query = normalize(search ? search.value : "");
                var filters = {};

                selects.forEach(function(select) {
                    filters[select.getAttribute("data-filter-select")] = normalize(select.value);
                });

                cards.forEach(function(card) {
                    var haystack = normalize([
                        card.getAttribute("data-title"),
                        card.getAttribute("data-region"),
                        card.getAttribute("data-type"),
                        card.getAttribute("data-year"),
                        card.getAttribute("data-genre"),
                        card.getAttribute("data-tags")
                    ].join(" "));

                    var matched = !query || haystack.indexOf(query) !== -1;

                    Object.keys(filters).forEach(function(key) {
                        if (filters[key]) {
                            matched = matched && normalize(card.getAttribute("data-" + key)) === filters[key];
                        }
                    });

                    card.classList.toggle("is-hidden", !matched);
                });
            }

            if (search) {
                search.addEventListener("input", apply);
            }

            selects.forEach(function(select) {
                select.addEventListener("change", apply);
            });

            if (clear) {
                clear.addEventListener("click", function() {
                    if (search) {
                        search.value = "";
                    }
                    selects.forEach(function(select) {
                        select.value = "";
                    });
                    apply();
                });
            }
        });
    });
})();
