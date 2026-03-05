/* app.js — Darrel Vecchio Birthday Dossier */

(function() {
  'use strict';

  // ===== CONFETTI SYSTEM =====
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let confettiActive = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const COLORS = ['#ff3b30', '#ffb800', '#ff6b35', '#e8e6e3', '#ff3b30', '#30d158'];

  function createParticle(x, y) {
    return {
      x: x || Math.random() * canvas.width,
      y: y || -10,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
      decay: Math.random() * 0.005 + 0.002
    };
  }

  function launchConfetti() {
    confettiActive = true;
    for (let i = 0; i < 150; i++) {
      setTimeout(function() {
        particles.push(createParticle(
          canvas.width / 2 + (Math.random() - 0.5) * canvas.width * 0.6,
          canvas.height * 0.2
        ));
      }, i * 15);
    }
  }

  function updateConfetti() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.opacity -= p.decay;

      if (p.opacity <= 0 || p.y > canvas.height + 20) {
        particles.splice(i, 1);
      }
    }

    if (particles.length === 0) {
      confettiActive = false;
    }
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }

  function animateConfetti() {
    if (confettiActive || particles.length > 0) {
      updateConfetti();
      drawConfetti();
    }
    requestAnimationFrame(animateConfetti);
  }

  animateConfetti();

  // Launch confetti on load
  setTimeout(launchConfetti, 1200);

  // ===== SCROLL REVEAL FALLBACK =====
  // For browsers without scroll-driven animation support
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const fadeElements = document.querySelectorAll('.fade-in');

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    fadeElements.forEach(function(el) {
      observer.observe(el);
    });
  }

  // ===== STAMP REVEAL ON SCROLL =====
  const stampElements = document.querySelectorAll('.stamp-reveal');
  if (stampElements.length > 0) {
    const stampObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          stampObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    stampElements.forEach(function(el) {
      stampObserver.observe(el);
    });
  }

  // ===== VERDICT CHECKBOXES ANIMATION =====
  const verdictItems = document.querySelectorAll('.verdict-item');
  let verdictRevealed = false;

  const verdictObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !verdictRevealed) {
        verdictRevealed = true;
        verdictItems.forEach(function(item, index) {
          setTimeout(function() {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-10px)';
            item.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';

            requestAnimationFrame(function() {
              requestAnimationFrame(function() {
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
              });
            });
          }, index * 120);
        });

        // Second confetti burst when verdict is reached
        setTimeout(launchConfetti, verdictItems.length * 120 + 300);

        verdictObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  if (verdictItems.length > 0) {
    verdictObserver.observe(verdictItems[0]);
  }

  // ===== CAKE EMOJI BOUNCE =====
  const cake = document.querySelector('.cake');
  if (cake) {
    cake.addEventListener('click', function() {
      launchConfetti();
      cake.style.transform = 'scale(1.3)';
      cake.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(function() {
        cake.style.transform = 'scale(1)';
      }, 300);
    });
    cake.style.cursor = 'pointer';
  }

  // ===== EVIDENCE ITEM STAGGER =====
  const caseSections = document.querySelectorAll('.case-file');

  caseSections.forEach(function(section) {
    const items = section.querySelectorAll('.evidence-item, .timeline-item, .highlight-box');

    const sectionObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          items.forEach(function(item, index) {
            item.style.opacity = '0';
            item.style.transition = 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)';

            setTimeout(function() {
              item.style.opacity = '1';
            }, index * 80);
          });

          sectionObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    sectionObserver.observe(section);
  });

  // ===== TYPEWRITER EFFECT FOR SUBJECT LINE =====
  const subjectLine = document.querySelector('.subject-line');
  if (subjectLine) {
    subjectLine.style.opacity = '0';
    setTimeout(function() {
      subjectLine.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      subjectLine.style.opacity = '1';
    }, 1800);
  }

})();