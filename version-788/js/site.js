(function () {
  var menuButton = document.querySelector(".menu-toggle");
  var mobileNav = document.querySelector(".mobile-nav");

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("is-open");
      document.body.classList.toggle("menu-open", open);
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
  var currentSlide = 0;
  var timer = null;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle("active", slideIndex === currentSlide);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle("active", dotIndex === currentSlide);
    });
  }

  function startCarousel() {
    if (slides.length < 2) {
      return;
    }

    timer = window.setInterval(function () {
      showSlide(currentSlide + 1);
    }, 5200);
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      if (timer) {
        window.clearInterval(timer);
      }
      showSlide(index);
      startCarousel();
    });
  });

  showSlide(0);
  startCarousel();

  var filterInput = document.querySelector(".filter-input");
  var filterRegion = document.querySelector(".filter-region");
  var filterType = document.querySelector(".filter-type");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card"));

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function applyFilters() {
    if (!cards.length) {
      return;
    }

    var keyword = normalize(filterInput ? filterInput.value : "");
    var region = normalize(filterRegion ? filterRegion.value : "");
    var type = normalize(filterType ? filterType.value : "");

    cards.forEach(function (card) {
      var haystack = normalize([
        card.getAttribute("data-title"),
        card.getAttribute("data-region"),
        card.getAttribute("data-type"),
        card.getAttribute("data-year"),
        card.getAttribute("data-genre"),
        card.textContent
      ].join(" "));
      var matchKeyword = !keyword || haystack.indexOf(keyword) !== -1;
      var matchRegion = !region || normalize(card.getAttribute("data-region")).indexOf(region) !== -1;
      var matchType = !type || normalize(card.getAttribute("data-type")).indexOf(type) !== -1;
      card.style.display = matchKeyword && matchRegion && matchType ? "" : "none";
    });
  }

  if (filterInput || filterRegion || filterType) {
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get("q");
    if (initialQuery && filterInput) {
      filterInput.value = initialQuery;
    }

    [filterInput, filterRegion, filterType].forEach(function (control) {
      if (control) {
        control.addEventListener("input", applyFilters);
        control.addEventListener("change", applyFilters);
      }
    });
    applyFilters();
  }
})();

function setupPlayer(sourceUrl) {
  var video = document.getElementById("movieVideo");
  var overlay = document.getElementById("playOverlay");
  var started = false;
  var hlsInstance = null;

  if (!video || !sourceUrl) {
    return;
  }

  function requestPlay() {
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {});
    }
  }

  function attachSource() {
    if (started) {
      return;
    }

    started = true;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = sourceUrl;
    } else if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, requestPlay);
      hlsInstance.loadSource(sourceUrl);
      hlsInstance.attachMedia(video);
    } else {
      video.src = sourceUrl;
    }
  }

  function begin() {
    attachSource();
    if (overlay) {
      overlay.classList.add("is-hidden");
    }
    requestPlay();
  }

  if (overlay) {
    overlay.addEventListener("click", begin);
  }

  video.addEventListener("click", function () {
    if (!started) {
      begin();
    }
  });

  window.addEventListener("beforeunload", function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
}
