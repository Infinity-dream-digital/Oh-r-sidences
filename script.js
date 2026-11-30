const intro = document.querySelector("#intro");
const home = document.querySelector("#home");
const typedCopy = document.querySelector("#typed-copy");
const globeScene = document.querySelector("#globe-scene");
const globeLabel = document.querySelector("#globe-label");
const progressBar = document.querySelector("#progress-bar");
const introCaption = document.querySelector("#intro-caption");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const skipButton = document.querySelector("#skip-intro");
const heroVideo = document.querySelector("#hero-video");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const heading = "Les meilleures résidences d’Abidjan";
const locations = ["LA TERRE", "L’AFRIQUE", "CÔTE D’IVOIRE", "ABIDJAN"];
let introFinished = false;
let timers = [];

function later(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  timers.push(timer);
  return timer;
}

function finishIntro() {
  if (introFinished) return;
  introFinished = true;
  timers.forEach(window.clearTimeout);
  timers = [];
  intro.classList.add("is-exiting");
  home.setAttribute("aria-hidden", "false");
  heroVideo.play().catch(() => {
    // The poster and CSS background remain visible if autoplay is unavailable.
  });
  window.setTimeout(() => {
    intro.hidden = true;
    home.scrollIntoView({ behavior: prefersReducedMotion ? "instant" : "smooth" });
  }, prefersReducedMotion ? 0 : 950);
}

function startIntro() {
  if (prefersReducedMotion) {
    typedCopy.textContent = heading;
    later(finishIntro, 1200);
    return;
  }

  let index = 0;
  const typeNext = () => {
    typedCopy.textContent = heading.slice(0, index + 1);
    index += 1;
    if (index < heading.length) {
      later(typeNext, heading[index - 1] === " " ? 145 : 54);
      return;
    }
    introCaption.textContent = "VOTRE PROCHAIN SÉJOUR COMMENCE ICI.";
    progressBar.classList.add("is-loading");
    later(() => {
      globeScene.classList.add("is-visible");
      globeLabel.textContent = locations[0];
    }, 450);
    later(() => {
      globeLabel.textContent = locations[1];
    }, 1500);
    later(() => {
      globeLabel.textContent = locations[2];
    }, 2900);
    later(() => {
      globeLabel.textContent = locations[3];
      globeScene.classList.add("is-zooming");
    }, 4400);
    later(() => globeScene.classList.add("is-flashing"), 6800);
    later(finishIntro, 7800);
  };
  typeNext();
}

skipButton.addEventListener("click", finishIntro);
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (query) {
    const selection = document.querySelector("#selection");
    selection.setAttribute("aria-label", `Notre sélection de résidences — recherche : ${query}`);
  }
  finishIntro();
});

const residencesSection = document.querySelector("#selection");
const residenceCards = [...document.querySelectorAll(".residence-card")];
const residenceCurrent = document.querySelector("#residence-current");
const residenceDialog = document.querySelector("#residence-dialog");
const residenceGallery = document.querySelector("#dialog-gallery");
const reservationForm = document.querySelector("#reservation-form");
const reservationToggle = document.querySelector("#reservation-toggle");
const reservationFeedback = document.querySelector("#reservation-feedback");
const arrivalInput = reservationForm.elements.arrival;
const departureInput = reservationForm.elements.departure;
const extraResidenceInfo = [
  {
    capacity: "Jusqu’à 6 voyageurs",
    amenities: ["Piscine privée", "Wi-Fi", "Climatisation", "Cuisine équipée", "Jardin", "Parking"],
    photos: [
      ["photo-1600607687939-ce8a6c25118c", "Façade contemporaine de la Villa Ébène"],
      ["photo-1600566753190-17f0baa2a6c3", "Salon lumineux de la Villa Ébène"],
      ["photo-1600607687920-4e2a09cf159d", "Espace de vie de la Villa Ébène"],
    ],
  },
  {
    capacity: "Jusqu’à 8 voyageurs",
    amenities: ["Jardin privé", "Wi-Fi", "Climatisation", "Cuisine équipée", "Salon familial", "Parking"],
    photos: [
      ["photo-1600607687920-4e2a09cf159d", "Pièce de vie de la Maison des Jardins"],
      ["photo-1600566753086-00f18fb6b3ea", "Intérieur de la Maison des Jardins"],
      ["photo-1600047509807-ba8f99d2cdde", "Extérieur de la Maison des Jardins"],
    ],
  },
  {
    capacity: "Jusqu’à 4 voyageurs",
    amenities: ["Terrasse", "Wi-Fi", "Climatisation", "Cuisine équipée", "Parking sécurisé"],
    photos: [
      ["photo-1600566753086-00f18fb6b3ea", "Façade de L’Atelier"],
      ["photo-1600210492486-724fe5c67fb0", "Salon de L’Atelier"],
      ["photo-1600607687939-ce8a6c25118c", "Terrasse de L’Atelier"],
    ],
  },
  {
    capacity: "Jusqu’à 4 voyageurs",
    amenities: ["Vue panoramique", "Wi-Fi", "Climatisation", "Cuisine équipée", "Ascenseur", "Parking"],
    photos: [
      ["photo-1600210492486-724fe5c67fb0", "Pièce de vie du 8e Ciel"],
      ["photo-1600607687920-4e2a09cf159d", "Intérieur du 8e Ciel"],
      ["photo-1600566753190-17f0baa2a6c3", "Espace lumineux du 8e Ciel"],
    ],
  },
  {
    capacity: "Jusqu’à 10 voyageurs",
    amenities: ["Piscine", "Jardin", "Wi-Fi", "Climatisation", "Cuisine équipée", "Parking"],
    photos: [
      ["photo-1600047509807-ba8f99d2cdde", "Extérieur de la Villa Lagune"],
      ["photo-1600607687939-ce8a6c25118c", "Piscine de la Villa Lagune"],
      ["photo-1600566753086-00f18fb6b3ea", "Intérieur de la Villa Lagune"],
    ],
  },
];

function setGalleryImage(imageUrl, altText, selectedButton) {
  const mainImage = document.querySelector("#dialog-image");
  mainImage.src = imageUrl;
  mainImage.alt = altText;
  residenceGallery.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === selectedButton));
  });
}

residenceCards.forEach((card) => {
  const moreButton = card.querySelector(".residence-more-button");
  moreButton.addEventListener("click", () => {
    const image = card.querySelector(".residence-photo img");
    const title = card.querySelector("h3").textContent;
    const area = card.querySelector(".residence-area").textContent;
    const availability = card.querySelector(".availability");
    const dialogAvailability = document.querySelector("#dialog-availability");
    const residenceIndex = Number(card.dataset.residence);
    const residenceInfo = extraResidenceInfo[residenceIndex];
    const galleryPhotos = [
      [image.src, image.alt],
      ...residenceInfo.photos.map(([photoId, alt]) => [
        `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=85`,
        alt,
      ]),
    ];

    residenceGallery.replaceChildren();
    galleryPhotos.forEach(([photoUrl, alt], index) => {
      const button = document.createElement("button");
      const thumbnail = document.createElement("img");
      button.type = "button";
      button.setAttribute("aria-label", `Afficher la photo ${index + 1}`);
      button.setAttribute("aria-pressed", String(index === 0));
      thumbnail.src = photoUrl;
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      button.append(thumbnail);
      button.addEventListener("click", () => setGalleryImage(photoUrl, alt, button));
      residenceGallery.append(button);
    });
    setGalleryImage(...galleryPhotos[0], residenceGallery.querySelector("button"));
    document.querySelector("#dialog-title").textContent = title;
    document.querySelector("#dialog-area").textContent = area;
    document.querySelector("#dialog-description").textContent = card.querySelector(".residence-description").textContent;
    document.querySelector("#dialog-capacity").textContent = residenceInfo.capacity;
    document.querySelector("#dialog-amenities").replaceChildren(...residenceInfo.amenities.map((amenity) => {
      const item = document.createElement("li");
      item.textContent = amenity;
      return item;
    }));
    document.querySelector("#dialog-details").replaceChildren(...[...card.querySelectorAll(".residence-details span")].map((detail) => {
      const item = document.createElement("span");
      item.textContent = detail.textContent;
      return item;
    }));
    document.querySelector("#dialog-status").textContent = availability.textContent.trim();
    document.querySelector("#dialog-price").textContent = card.querySelector(".price").textContent.trim();
    document.querySelector("#dialog-note").textContent = card.querySelector(".availability-note").textContent;
    dialogAvailability.classList.toggle("unavailable", availability.classList.contains("unavailable"));
    reservationForm.reset();
    reservationForm.hidden = true;
    reservationToggle.setAttribute("aria-expanded", "false");
    reservationToggle.querySelector("span").textContent = "＋";
    reservationFeedback.hidden = true;
    reservationForm.elements.residence.value = title;
    residenceDialog.showModal();
  });
});

reservationToggle.addEventListener("click", () => {
  const expanded = reservationToggle.getAttribute("aria-expanded") === "true";
  reservationToggle.setAttribute("aria-expanded", String(!expanded));
  reservationToggle.querySelector("span").textContent = expanded ? "＋" : "−";
  reservationForm.hidden = expanded;
  if (!expanded) {
    reservationForm.scrollIntoView({ behavior: prefersReducedMotion ? "instant" : "smooth", block: "nearest" });
    reservationForm.elements.name.focus({ preventScroll: true });
  }
});

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
arrivalInput.min = localToday;
departureInput.min = localToday;
arrivalInput.addEventListener("change", () => {
  departureInput.min = arrivalInput.value || localToday;
  if (departureInput.value && departureInput.value <= arrivalInput.value) departureInput.value = "";
});

reservationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (departureInput.value <= arrivalInput.value) {
    departureInput.setCustomValidity("La date de départ doit être après la date d’arrivée.");
    departureInput.reportValidity();
    departureInput.addEventListener("input", () => departureInput.setCustomValidity(""), { once: true });
    return;
  }
  reservationFeedback.textContent = "Votre formulaire est prêt. Pour l’instant, aucune demande n’est transmise : contactez Oh résidence afin de confirmer votre séjour.";
  reservationFeedback.hidden = false;
});

residenceDialog.querySelector(".residence-dialog-close").addEventListener("click", () => {
  residenceDialog.close();
});

residenceDialog.addEventListener("click", (event) => {
  if (event.target === residenceDialog) residenceDialog.close();
});

if (!prefersReducedMotion && residenceCards.length) {
  let residenceFrame = 0;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const updateResidences = () => {
    residenceFrame = 0;
    const sectionTop = residencesSection.getBoundingClientRect().top + window.scrollY;
    const scrollDistance = residencesSection.offsetHeight - window.innerHeight;
    const progress = clamp((window.scrollY - sectionTop) / scrollDistance, 0, 1);
    const position = progress * (residenceCards.length - 0.5);

    residenceCards.forEach((card, index) => {
      const localProgress = position - index;
      const enter = clamp((localProgress + 0.25) / 0.45, 0, 1);
      const exit = clamp((1.25 - localProgress) / 0.5, 0, 1);
      const opacity = Math.min(enter, exit);
      let offset;
      let scale;

      if (localProgress < 0.2) {
        offset = 150 * (1 - enter);
        scale = 0.88 + enter * 0.12;
      } else if (localProgress < 0.75) {
        const zoom = (localProgress - 0.2) / 0.55;
        offset = 0;
        scale = 1 + zoom * 0.12;
      } else {
        const leave = clamp((localProgress - 0.75) / 0.5, 0, 1);
        offset = -150 * leave;
        scale = 1.12 + leave * 0.2;
      }

      card.style.opacity = opacity.toFixed(3);
      card.style.transform = `translate(calc(-50% + ${offset.toFixed(2)}%), -50%) scale(${scale.toFixed(3)})`;
      card.style.pointerEvents = opacity > 0.3 ? "auto" : "none";
      card.setAttribute("aria-hidden", opacity < 0.1 ? "true" : "false");
    });

    const currentIndex = Math.min(Math.round(position), residenceCards.length - 1);
    residenceCurrent.textContent = String(currentIndex + 1).padStart(2, "0");
  };

  const requestResidenceUpdate = () => {
    if (!residenceFrame) residenceFrame = window.requestAnimationFrame(updateResidences);
  };

  window.addEventListener("scroll", requestResidenceUpdate, { passive: true });
  window.addEventListener("resize", requestResidenceUpdate);
  updateResidences();
}

const contactSection = document.querySelector("#contact");
const contactImage = document.querySelector(".contact-image");
const contactContent = document.querySelector(".contact-content");

if (!prefersReducedMotion) {
  let contactFrame = 0;

  const updateContactReveal = () => {
    contactFrame = 0;
    const sectionTop = contactSection.getBoundingClientRect().top + window.scrollY;
    const scrollDistance = contactSection.offsetHeight - window.innerHeight;
    const progress = Math.min(Math.max((window.scrollY - sectionTop) / scrollDistance, 0), 1);
    const inset = 37 * (1 - progress);
    const sideInset = 34 * (1 - progress);
    const cornerRadius = 24 * (1 - progress);
    const contentProgress = Math.min(Math.max((progress - 0.16) / 0.45, 0), 1);

    contactImage.style.clipPath = `inset(${inset.toFixed(2)}% ${sideInset.toFixed(2)}% round ${cornerRadius.toFixed(1)}px)`;
    contactContent.style.opacity = contentProgress.toFixed(3);
    contactContent.style.transform = `translateY(${((1 - contentProgress) * 28).toFixed(1)}px)`;
  };

  const requestContactUpdate = () => {
    if (!contactFrame) contactFrame = window.requestAnimationFrame(updateContactReveal);
  };

  window.addEventListener("scroll", requestContactUpdate, { passive: true });
  window.addEventListener("resize", requestContactUpdate);
  updateContactReveal();
}

startIntro();
