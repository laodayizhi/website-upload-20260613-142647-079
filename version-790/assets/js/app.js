(function () {
  function initMobileMenu() {
    const button = document.querySelector('[data-mobile-menu-button]');
    const menu = document.querySelector('[data-mobile-menu]');

    if (!button || !menu) {
      return;
    }

    button.addEventListener('click', function () {
      menu.classList.toggle('is-open');
    });
  }

  function initHeroCarousel() {
    const carousel = document.querySelector('[data-hero-carousel]');

    if (!carousel) {
      return;
    }

    const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
    const thumbs = Array.from(carousel.querySelectorAll('[data-hero-thumb]'));
    const prev = carousel.querySelector('[data-hero-prev]');
    const next = carousel.querySelector('[data-hero-next]');
    let activeIndex = 0;
    let timer = null;

    function setActive(index) {
      if (!slides.length) {
        return;
      }

      activeIndex = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === activeIndex);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === activeIndex);
      });

      thumbs.forEach(function (thumb, thumbIndex) {
        thumb.classList.toggle('is-active', thumbIndex === activeIndex);
      });
    }

    function restart() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        setActive(activeIndex + 1);
      }, 5200);
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        setActive(dotIndex);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        setActive(activeIndex - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        setActive(activeIndex + 1);
        restart();
      });
    }

    setActive(0);
    restart();
  }

  function uniqueSorted(values, numeric) {
    const list = Array.from(new Set(values.filter(Boolean)));

    if (numeric) {
      return list.sort(function (a, b) {
        return Number(b) - Number(a);
      });
    }

    return list.sort(function (a, b) {
      return a.localeCompare(b, 'zh-Hans-CN');
    });
  }

  function initSearchAndFilters() {
    const cards = Array.from(document.querySelectorAll('[data-movie-card]'));
    const input = document.querySelector('[data-search-input]');
    const typeFilter = document.querySelector('[data-type-filter]');
    const yearFilter = document.querySelector('[data-year-filter]');
    const result = document.querySelector('[data-filter-result]');

    if (!cards.length || (!input && !typeFilter && !yearFilter)) {
      return;
    }

    if (typeFilter) {
      uniqueSorted(cards.map(function (card) {
        return card.dataset.type;
      }), false).forEach(function (type) {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
      });
    }

    if (yearFilter) {
      uniqueSorted(cards.map(function (card) {
        return card.dataset.year;
      }), true).forEach(function (year) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
      });
    }

    function applyFilters() {
      const keyword = input ? input.value.trim().toLowerCase() : '';
      const selectedType = typeFilter ? typeFilter.value : '';
      const selectedYear = yearFilter ? yearFilter.value : '';
      let visible = 0;

      cards.forEach(function (card) {
        const matchesKeyword = !keyword || (card.dataset.search || '').includes(keyword);
        const matchesType = !selectedType || card.dataset.type === selectedType;
        const matchesYear = !selectedYear || card.dataset.year === selectedYear;
        const shouldShow = matchesKeyword && matchesType && matchesYear;

        card.hidden = !shouldShow;

        if (shouldShow) {
          visible += 1;
        }
      });

      if (result) {
        result.textContent = visible ? '当前显示 ' + visible + ' 部影片' : '没有找到匹配影片';
      }
    }

    [input, typeFilter, yearFilter].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilters);
        control.addEventListener('change', applyFilters);
      }
    });

    applyFilters();
  }

  function initPlayers() {
    const players = Array.from(document.querySelectorAll('[data-player]'));

    players.forEach(function (wrapper) {
      const video = wrapper.querySelector('video');
      const button = wrapper.querySelector('[data-play-button]');

      if (!video || !button) {
        return;
      }

      let hlsInstance = null;

      function useFallbackMp4() {
        const mp4Url = video.dataset.mp4;

        if (mp4Url && video.getAttribute('src') !== mp4Url) {
          video.src = mp4Url;
          video.load();
        }
      }

      function attachSource() {
        if (video.dataset.ready === 'true') {
          return;
        }

        const hlsUrl = video.dataset.hls;

        if (window.Hls && window.Hls.isSupported() && hlsUrl) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: false,
            backBufferLength: 90
          });

          hlsInstance.loadSource(hlsUrl);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.ERROR, function (_, data) {
            if (data && data.fatal) {
              hlsInstance.destroy();
              hlsInstance = null;
              useFallbackMp4();
            }
          });
        } else if (hlsUrl && video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = hlsUrl;
        } else {
          useFallbackMp4();
        }

        video.dataset.ready = 'true';
      }

      function requestPlay() {
        attachSource();
        wrapper.classList.add('is-playing');

        const playPromise = video.play();

        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            useFallbackMp4();
            video.play().catch(function () {
              wrapper.classList.remove('is-playing');
            });
          });
        }
      }

      button.addEventListener('click', requestPlay);

      video.addEventListener('play', function () {
        wrapper.classList.add('is-playing');
      });

      video.addEventListener('pause', function () {
        if (video.currentTime === 0 || video.ended) {
          wrapper.classList.remove('is-playing');
        }
      });

      video.addEventListener('ended', function () {
        wrapper.classList.remove('is-playing');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initHeroCarousel();
    initSearchAndFilters();
    initPlayers();
  });
})();
