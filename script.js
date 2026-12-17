(function () {
  "use strict";

  var WHATSAPP_BASE = "https://wa.me/5511913971117";

  /* 1. Navbar mobile toggle */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 2. Modal de Regras com duas abas */
  var openRulesBtn = document.getElementById("openRulesBtn");
  var rulesModal = document.getElementById("rulesModal");
  var closeRulesBtn = document.getElementById("closeRulesBtn");
  var modalDoneBtn = document.getElementById("modalDoneBtn");
  var tabHotel = document.getElementById("tabHotel");
  var tabCreche = document.getElementById("tabCreche");
  var panelHotel = document.getElementById("panelHotel");
  var panelCreche = document.getElementById("panelCreche");

  function openModal() {
    if (!rulesModal) return;
    rulesModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeRulesBtn) closeRulesBtn.focus();
  }

  function closeModal() {
    if (!rulesModal) return;
    rulesModal.hidden = true;
    document.body.style.overflow = "";
    if (openRulesBtn) openRulesBtn.focus();
  }

  function selectTab(tabName) {
    var isHotel = tabName === "hotel";
    if (tabHotel && tabCreche && panelHotel && panelCreche) {
      tabHotel.classList.toggle("is-active", isHotel);
      tabHotel.setAttribute("aria-selected", String(isHotel));
      tabCreche.classList.toggle("is-active", !isHotel);
      tabCreche.setAttribute("aria-selected", String(!isHotel));
      panelHotel.hidden = !isHotel;
      panelCreche.hidden = isHotel;
    }
  }

  if (openRulesBtn) openRulesBtn.addEventListener("click", openModal);
  if (closeRulesBtn) closeRulesBtn.addEventListener("click", closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeModal);

  if (rulesModal) {
    rulesModal.addEventListener("click", function (event) {
      if (event.target === rulesModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && rulesModal && !rulesModal.hidden) {
      closeModal();
    }
  });

  if (tabHotel) {
    tabHotel.addEventListener("click", function () {
      selectTab("hotel");
    });
  }

  if (tabCreche) {
    tabCreche.addEventListener("click", function () {
      selectTab("creche");
    });
  }

  /* 3. Galeria: Carrossel automático 1 imagem por vez no mobile */
  var galleryTrack = document.getElementById("galleryTrack");
  var galleryDots = document.querySelectorAll(".gallery-dot");
  var totalSlides = galleryDots.length;
  var currentSlide = 0;
  var autoPlayTimer = null;
  var touchStartX = 0;
  var touchEndX = 0;
  var mobileQuery = window.matchMedia("(max-width: 767px)");

  function goToSlide(index) {
    if (!galleryTrack || totalSlides === 0) return;
    currentSlide = (index + totalSlides) % totalSlides;

    if (mobileQuery.matches) {
      galleryTrack.style.transform = "translateX(-" + currentSlide * 100 + "%)";
    } else {
      galleryTrack.style.transform = "none";
    }

    galleryDots.forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === currentSlide);
    });
  }

  function startCarousel() {
    stopCarousel();
    if (!mobileQuery.matches) return;
    autoPlayTimer = window.setInterval(function () {
      goToSlide(currentSlide + 1);
    }, 3400);
  }

  function stopCarousel() {
    if (autoPlayTimer) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  galleryDots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var targetIndex = parseInt(dot.getAttribute("data-index"), 10);
      if (!isNaN(targetIndex)) {
        goToSlide(targetIndex);
        startCarousel();
      }
    });
  });

  if (galleryTrack) {
    galleryTrack.addEventListener(
      "touchstart",
      function (event) {
        if (!mobileQuery.matches) return;
        touchStartX = event.changedTouches[0].clientX;
        stopCarousel();
      },
      { passive: true }
    );

    galleryTrack.addEventListener(
      "touchend",
      function (event) {
        if (!mobileQuery.matches) return;
        touchEndX = event.changedTouches[0].clientX;
        var delta = touchStartX - touchEndX;
        if (Math.abs(delta) > 40) {
          goToSlide(delta > 0 ? currentSlide + 1 : currentSlide - 1);
        }
        startCarousel();
      },
      { passive: true }
    );
  }

  function handleViewportChange() {
    goToSlide(currentSlide);
    if (mobileQuery.matches) {
      startCarousel();
    } else {
      stopCarousel();
    }
  }

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", handleViewportChange);
  } else if (mobileQuery.addListener) {
    mobileQuery.addListener(handleViewportChange);
  }

  handleViewportChange();

  /* 4. Mini Questionário de Reserva para WhatsApp (Day care usa Horário, Hotelaria usa Data de saída) */
  var bookingForm = document.getElementById("bookingForm");
  var formFeedback = document.getElementById("formFeedback");
  var serviceSelect = document.getElementById("serviceType");
  var checkInLabel = document.getElementById("checkInLabel");
  var checkInInput = document.getElementById("checkInDate");
  var daycareTimeField = document.getElementById("daycareTimeField");
  var daycareTimeInput = document.getElementById("daycareTime");
  var checkOutField = document.getElementById("checkOutField");
  var checkOutInput = document.getElementById("checkOutDate");

  function syncServiceFields() {
    if (!serviceSelect) return;
    var isDayCare = serviceSelect.value === "Day care";

    if (checkInLabel) {
      checkInLabel.textContent = isDayCare ? "Data" : "Data de entrada";
    }

    if (daycareTimeField && daycareTimeInput) {
      daycareTimeField.hidden = !isDayCare;
      daycareTimeInput.required = isDayCare;
      if (!isDayCare) {
        daycareTimeInput.value = "";
      }
    }

    if (checkOutField && checkOutInput) {
      checkOutField.hidden = isDayCare;
      checkOutInput.required = !isDayCare;
      if (isDayCare) {
        checkOutInput.value = "";
      }
    }

    if (formFeedback) {
      formFeedback.textContent = "";
    }
  }

  if (serviceSelect) {
    serviceSelect.addEventListener("change", syncServiceFields);
    syncServiceFields();
  }

  if (checkInInput && checkOutInput) {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1).padStart(2, "0");
    var dd = String(today.getDate()).padStart(2, "0");
    var minDate = yyyy + "-" + mm + "-" + dd;
    checkInInput.setAttribute("min", minDate);
    checkOutInput.setAttribute("min", minDate);

    checkInInput.addEventListener("change", function () {
      if (checkInInput.value) {
        checkOutInput.setAttribute("min", checkInInput.value);
        if (checkOutInput.value && checkOutInput.value < checkInInput.value) {
          checkOutInput.value = checkInInput.value;
        }
      }
    });
  }

  function formatDateBR(isoDate) {
    if (!isoDate) return "";
    var parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var tutorName = document.getElementById("tutorName").value.trim();
      var petName = document.getElementById("petName").value.trim();
      var petBreed = document.getElementById("petBreed").value.trim();
      var serviceType = serviceSelect ? serviceSelect.value : "Day care";
      var isDayCare = serviceType === "Day care";
      var checkInDate = checkInInput ? checkInInput.value : "";
      var daycareTime = daycareTimeInput ? daycareTimeInput.value : "";
      var checkOutDate = checkOutInput ? checkOutInput.value : "";

      if (isDayCare) {
        if (!tutorName || !petName || !petBreed || !checkInDate || !daycareTime) {
          if (formFeedback) {
            formFeedback.textContent = "Preencha todos os campos para enviar sua reserva";
          }
          return;
        }
      } else {
        if (!tutorName || !petName || !petBreed || !checkInDate || !checkOutDate) {
          if (formFeedback) {
            formFeedback.textContent = "Preencha todos os campos para enviar sua reserva";
          }
          return;
        }

        if (checkOutDate < checkInDate) {
          if (formFeedback) {
            formFeedback.textContent = "A data de saída deve ser igual ou posterior à data de entrada";
          }
          return;
        }
      }

      if (formFeedback) {
        formFeedback.textContent = "";
      }

      var lines = [
        "Olá Hotelzinho Pet gostaria de solicitar uma reserva",
        "Nome do tutor: " + tutorName,
        "Nome do pet: " + petName,
        "Raça ou porte: " + petBreed,
        "Serviço desejado: " + serviceType
      ];

      if (isDayCare) {
        lines.push("Data: " + formatDateBR(checkInDate));
        lines.push("Horário: " + daycareTime);
      } else {
        lines.push("Data de entrada: " + formatDateBR(checkInDate));
        lines.push("Data de saída: " + formatDateBR(checkOutDate));
      }

      var message = encodeURIComponent(lines.join("\n"));
      var url = WHATSAPP_BASE + "?text=" + message;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  /* 5. Transições suaves ao rolar entre sessões */
  var revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
