const firebaseConfig = {
  apiKey: "AIzaSyDieamGIhEVCEzydAPoPdbdIjd3aMjP9oI",
  authDomain: "entre-nous-349f9.firebaseapp.com",
  projectId: "entre-nous-349f9",
  storageBucket: "entre-nous-349f9.firebasestorage.app",
  messagingSenderId: "718441143772",
  appId: "1:718441143772:web:41d2bb74268083f4044319"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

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
let residenceCards = [...document.querySelectorAll(".residence-card")];
const residenceNames = ["Villa Ébène", "La Maison des Jardins", "L’Atelier", "Le 8e Ciel", "La Villa Lagune"];

function updatePublicAvailability(availability) {
  residenceCards.forEach((card) => {
    if (availability[card.dataset.name] === undefined) return;
    const available = availability[card.dataset.name];
    const status = card.querySelector(".availability");
    const note = card.querySelector(".availability-note");
    status.classList.toggle("available", available);
    status.classList.toggle("unavailable", !available);
    status.innerHTML = `<i></i> ${available ? "Disponible" : "Indisponible"}`;
    if (note) note.textContent = available ? "Prête à vous accueillir" : "Indisponible pour le moment";
  });
}

db.collection("availability").doc("residences").onSnapshot((snapshot) => {
  if (snapshot.exists) updatePublicAvailability(snapshot.data());
});

function formatPublicPrice(value) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("fr-FR").format(number);
}

function renderPublicResidences(residences) {
  const track = document.querySelector(".residences-track");
  const counter = document.querySelector(".residences-counter");
  track.replaceChildren(...residences.map((residence, index) => {
    const card = document.createElement("article");
    card.className = "residence-card";
    card.dataset.residence = String(index);
    card.dataset.name = residence.name;
    card.dataset.area = residence.area;
    card.dataset.description = residence.description || "";
    card.dataset.capacity = residence.capacity || "";
    card.dataset.details = residence.details || "";
    card.dataset.amenities = residence.amenities || "";
    card.dataset.available = String(residence.available !== false);
    card.dataset.photos = JSON.stringify(residence.photos || []);
    card.innerHTML = `
      <div class="residence-photo"><img alt=""><span class="residence-number"></span></div>
      <div class="residence-info">
        <p class="residence-area"></p><h3></h3><p class="residence-description"></p>
        <div class="residence-details"></div>
        <div class="residence-booking"><div><span class="availability"><i></i><span></span></span><span class="price"></span></div><span class="availability-note"></span></div>
        <button class="residence-more-button" type="button">Voir plus</button>
      </div>`;
    card.querySelector("img").src = residence.image;
    card.querySelector("img").alt = residence.name;
    card.querySelector(".residence-number").textContent = `${String(index + 1).padStart(2, "0")} / ${String(residences.length).padStart(2, "0")}`;
    card.querySelector(".residence-area").textContent = residence.area;
    card.querySelector("h3").textContent = residence.name;
    card.querySelector(".residence-description").textContent = residence.description || "";
    const details = (residence.details || "").split(",").map((value) => value.trim()).filter(Boolean);
    card.querySelector(".residence-details").replaceChildren(...details.map((detail, detailIndex) => {
      const span = document.createElement("span"); span.textContent = detailIndex > 0 ? `· ${detail}` : detail; return span;
    }));
    const status = card.querySelector(".availability");
    const isAvailable = residence.available !== false;
    status.className = `availability ${isAvailable ? "available" : "unavailable"}`;
    status.querySelector("span").textContent = isAvailable ? "Disponible" : "Indisponible";
    card.querySelector(".price").innerHTML = `${formatPublicPrice(residence.price)} <small>FCFA / nuit</small>`;
    card.querySelector(".availability-note").textContent = isAvailable ? "Prête à vous accueillir" : "Indisponible pour le moment";
    return card;
  }));
  const counterTotal = counter?.querySelector("span:last-child");
  if (counterTotal) counterTotal.textContent = String(residences.length).padStart(2, "0");
  residenceCards = [...track.querySelectorAll(".residence-card")];
  bindResidenceCards();
  updateResidences();
}

let publicResidences = [];
db.collection("residences").onSnapshot((snapshot) => {
  publicResidences = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  if (snapshot.empty) {
    const seeds = [
      ["villa-ebene", "Villa Ébène", "Cocody · ABIDJAN", "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=90", "Une parenthèse paisible entre jardin tropical, lignes contemporaines et piscine privée.", "180000", "3 chambres, Piscine privée", "Jusqu’à 6 voyageurs", "Piscine privée, Wi-Fi, Climatisation, Cuisine équipée, Jardin, Parking", true],
      ["maison-jardins", "La Maison des Jardins", "RIVIERA · COCODY", "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=90", "Un intérieur généreux ouvert sur la verdure, pensé pour les séjours en famille.", "220000", "4 chambres, Jardin privé", "Jusqu’à 8 voyageurs", "Jardin privé, Wi-Fi, Climatisation, Cuisine équipée, Parking", false],
      ["atelier", "L’Atelier", "ZONE 4 · MARCORY", "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=90", "Une adresse au caractère affirmé, à deux pas des meilleures tables de Zone 4.", "145000", "2 chambres, Terrasse", "Jusqu’à 4 voyageurs", "Terrasse, Wi-Fi, Climatisation, Parking sécurisé", true],
      ["8e-ciel", "Le 8e Ciel", "LE PLATEAU · ABIDJAN", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=90", "Un refuge urbain lumineux avec vue sur la ville, au cœur du quartier des affaires.", "160000", "2 chambres, Vue panoramique", "Jusqu’à 4 voyageurs", "Vue panoramique, Wi-Fi, Climatisation, Ascenseur, Parking", false],
      ["villa-lagune", "La Villa Lagune", "BINGERVILLE · ABIDJAN", "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1800&q=90", "L’espace et le calme d’une grande villa pour se retrouver et ralentir.", "250000", "5 chambres, Piscine & jardin", "Jusqu’à 10 voyageurs", "Piscine, Jardin, Wi-Fi, Climatisation, Parking", true]
    ];
    const batch = db.batch();
    seeds.forEach(([id, name, area, image, description, price, details, capacity, amenities, available]) => {
      batch.set(db.collection("residences").doc(id), { name, area, image, photos: [], description, price, details, capacity, amenities, available });
    });
    batch.commit();
  }
  renderPublicResidences(publicResidences);
});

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

function bindResidenceCards() {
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
    const uploadedPhotos = JSON.parse(card.dataset.photos || "[]").filter(Boolean);
    const extraPhotos = residenceInfo?.photos || [];
    const fallbackPhotos = extraPhotos.map(([photoId, alt]) => [
      `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=85`,
      alt,
    ]);
    const galleryPhotos = uploadedPhotos.length
      ? [[image.src, image.alt], ...uploadedPhotos.map((photoUrl, photoIndex) => [photoUrl, `${title} — photo ${photoIndex + 2}`])]
      : [[image.src, image.alt], ...fallbackPhotos];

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
    document.querySelector("#dialog-capacity").textContent = card.dataset.capacity || "Capacité sur demande";
    const amenities = (card.dataset.amenities || "").split(",").map((amenity) => amenity.trim()).filter(Boolean);
    document.querySelector("#dialog-amenities").replaceChildren(...(amenities.length ? amenities : (residenceInfo?.amenities || [])).map((amenity) => {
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
}

bindResidenceCards();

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

  const data = new FormData(reservationForm);
  const reservation = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    residence: data.get("residence"),
    name: data.get("name"),
    email: data.get("email"),
    phone: data.get("phone"),
    guests: data.get("guests"),
    arrival: data.get("arrival"),
    departure: data.get("departure"),
    message: data.get("message"),
    status: "Nouvelle",
    createdAt: new Date().toISOString(),
  };

  db.collection("reservations").add(reservation).then(() => {
    reservationFeedback.textContent = "Votre demande a été enregistrée. Notre équipe pourra la retrouver dans le panneau administrateur.";
    reservationFeedback.hidden = false;
    reservationForm.reset();
  }).catch(() => {
    reservationFeedback.textContent = "Impossible d’envoyer la demande pour le moment. Vérifiez la connexion puis réessayez.";
    reservationFeedback.hidden = false;
  });
});

residenceDialog.querySelector(".residence-dialog-close").addEventListener("click", () => {
  residenceDialog.close();
});

residenceDialog.addEventListener("click", (event) => {
  if (event.target === residenceDialog) residenceDialog.close();
});

let residenceFrame = 0;

function updateResidences() {
  if (prefersReducedMotion || !residenceCards.length) return;
  residenceFrame = 0;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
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
}

const requestResidenceUpdate = () => {
  if (!residenceFrame) residenceFrame = window.requestAnimationFrame(updateResidences);
};

window.addEventListener("scroll", requestResidenceUpdate, { passive: true });
window.addEventListener("resize", requestResidenceUpdate);
updateResidences();

const contactSection = document.querySelector("#contact");
const contactImage = document.querySelector(".contact-image");
const contactContent = document.querySelector(".contact-content");

const adminLink = document.querySelector("#admin-link");
adminLink.addEventListener("click", (event) => {
  event.preventDefault();
});
adminLink.addEventListener("dblclick", () => {
  window.location.href = "admin.html";
});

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
