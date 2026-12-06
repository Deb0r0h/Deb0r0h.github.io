////////////////////////////////////////// bar ////////////////////////////////////////

$(function () {
    var skills = document.getElementById('skills');
    if (!skills) return;

    function animateProgressBars() {
        $('.progress-bar').each(function () {
            $(this).animate({ width: $(this).attr('aria-valuenow') + '%' }, 1000);
        });
    }

    if (!('IntersectionObserver' in window)) {
        animateProgressBars();
        return;
    }

    var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
            animateProgressBars();
            observer.disconnect();
        }
    });
    observer.observe(skills);
});

//////////////////////////////////////////// navbar //////////////////////////////////////

(function ($) {
    'use strict';

    var $header = $('.header_area');
    if (!$header.length) return;

    var nav_offset_top = $('header').height() + 50;
    // solo le sezioni che hanno una voce nel menu
    var $sections = $('section[id]').filter(function () {
        return $('.nav-item a[href="#' + this.id + '"]').length > 0;
    });
    var ticking = false;

    function setActive(id) {
        $('.nav-item').removeClass('active');
        $('.nav-item a[href="#' + id + '"]').closest('.nav-item').addClass('active');
    }

    function update() {
        ticking = false;
        var scroll = $(window).scrollTop();
        $header.toggleClass('navbar_fixed', scroll >= nav_offset_top);

        // A fondo pagina l'ultima sezione (Contact) può non raggiungere mai
        // la cima della finestra: in quel caso la attiviamo esplicitamente.
        if (scroll + window.innerHeight >= document.documentElement.scrollHeight - 5) {
            setActive('contatto');
            return;
        }

        $sections.each(function () {
            var top = $(this).offset().top - nav_offset_top;
            if (scroll >= top && scroll < top + $(this).outerHeight()) {
                setActive(this.id);
            }
        });
    }

    $(window).on('scroll', function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    });
})(jQuery);

////////////////////////////////////////// timeline ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    var resume = document.querySelector('.resume');
    if (!resume || !('IntersectionObserver' in window)) return;

    resume.classList.add('timeline-anim');

    // Si anima entrando nello schermo in entrambe le direzioni di scroll:
    // la voce compare quando ne è visibile almeno il 20% e si resetta solo
    // quando esce del tutto (così non sfarfalla sul bordo).
    var observer = new IntersectionObserver(function (entries) {
        var delay = 0;
        entries.forEach(function (entry) {
            var item = entry.target;
            if (entry.intersectionRatio >= 0.2) {
                if (item.classList.contains('in-view') || item._timelineTimer) return;
                // ritardo progressivo se più voci entrano insieme
                item._timelineTimer = setTimeout(function () {
                    item._timelineTimer = null;
                    item.classList.add('in-view');
                }, delay);
                delay += 150;
            } else if (!entry.isIntersecting) {
                clearTimeout(item._timelineTimer);
                item._timelineTimer = null;
                item.classList.remove('in-view');
            }
        });
    }, { threshold: [0, 0.2] });

    resume.querySelectorAll('.resume-item').forEach(function (item) {
        observer.observe(item);
    });
});

////////////////////////////////////////// typing ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    if (typeof Typed === 'undefined') return;
    new Typed('#typed-engineering', {
        strings: ['Engineer'],
        typeSpeed: 80,
        backSpeed: 60,
        loop: true
    });
});



////////////////////////////////////////// copyright ////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
    var year = document.getElementById('copyright-year');
    if (year) year.textContent = new Date().getFullYear();
});
