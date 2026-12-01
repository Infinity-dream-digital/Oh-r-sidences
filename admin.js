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
const storage = firebase.storage();

const ADMIN_USERNAME = "Ohresidencebabi";
const ADMIN_CODE = "Digitaldream";
const loginScreen = document.querySelector("#login-screen");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const adminShell = document.querySelector("#admin-shell");

function unlockAdmin() {
  loginScreen.hidden = true;
  loginScreen.style.display = "none";
  adminShell.hidden = false;
  adminShell.style.display = "grid";
  sessionStorage.setItem("ohResidenceAdmin", "authenticated");
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.querySelector("#admin-username").value.trim();
  const code = document.querySelector("#admin-password").value;

  if (username === ADMIN_USERNAME && code === ADMIN_CODE) {
    loginError.hidden = true;
    unlockAdmin();
    return;
  }

  loginError.hidden = false;
  document.querySelector("#admin-password").select();
});

if (sessionStorage.getItem("ohResidenceAdmin") === "authenticated") {
  unlockAdmin();
} else {
  loginScreen.style.display = "grid";
  adminShell.hidden = true;
  adminShell.style.display = "none";
}

let residenceState = [];
let availabilityState = {};
let reservationState = [];

const defaultResidences = [
  { id:"villa-ebene", name:"Villa Ébène", area:"Cocody · Abidjan", image:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=85", description:"Une parenthèse paisible entre jardin tropical, lignes contemporaines et piscine privée.", price:"180000", details:"3 chambres, Piscine privée", capacity:"Jusqu’à 6 voyageurs", amenities:"Piscine privée, Wi-Fi, Climatisation, Cuisine équipée, Jardin, Parking", available:true },
  { id:"maison-jardins", name:"La Maison des Jardins", area:"Riviera · Cocody", image:"https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=85", description:"Un intérieur généreux ouvert sur la verdure, pensé pour les séjours en famille.", price:"220000", details:"4 chambres, Jardin privé", capacity:"Jusqu’à 8 voyageurs", amenities:"Jardin privé, Wi-Fi, Climatisation, Cuisine équipée, Parking", available:false },
  { id:"atelier", name:"L’Atelier", area:"Zone 4 · Marcory", image:"https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=600&q=85", description:"Une adresse au caractère affirmé, à deux pas des meilleures tables de Zone 4.", price:"145000", details:"2 chambres, Terrasse", capacity:"Jusqu’à 4 voyageurs", amenities:"Terrasse, Wi-Fi, Climatisation, Parking sécurisé", available:true },
  { id:"8e-ciel", name:"Le 8e Ciel", area:"Le Plateau · Abidjan", image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=85", description:"Un refuge urbain lumineux avec vue sur la ville, au cœur du quartier des affaires.", price:"160000", details:"2 chambres, Vue panoramique", capacity:"Jusqu’à 4 voyageurs", amenities:"Vue panoramique, Wi-Fi, Climatisation, Ascenseur, Parking", available:false },
  { id:"villa-lagune", name:"La Villa Lagune", area:"Bingerville · Abidjan", image:"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=600&q=85", description:"L’espace et le calme d’une grande villa pour se retrouver et ralentir.", price:"250000", details:"5 chambres, Piscine & jardin", capacity:"Jusqu’à 10 voyageurs", amenities:"Piscine, Jardin, Wi-Fi, Climatisation, Parking", available:true }
];

function getAvailability() {
  const state = {};
  residenceState.forEach((residence) => { state[residence.name] = availabilityState[residence.name] ?? residence.available !== false; });
  return state;
}

function getReservations() {
  return reservationState;
}

function saveAvailability() {
  return db.collection("availability").doc("residences").set(availabilityState, { merge: true });
}

function saveReservationStatus(reservationId, status) {
  return db.collection("reservations").doc(reservationId).update({ status });
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", { day:"2-digit", month:"short", year:"numeric" }).format(new Date(value + "T12:00:00"));
}

document.querySelector("#date").textContent = new Intl.DateTimeFormat("fr-FR", { day:"2-digit", month:"long", year:"numeric" }).format(new Date());

function renderReservations() {
  const reservations = getReservations();
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const filter = document.querySelector("#filter").value;
  const filtered = reservations.filter((item) => {
    const matchesQuery = [item.name, item.email, item.residence].join(" ").toLowerCase().includes(query);
    return matchesQuery && (filter === "all" || item.status === filter);
  });
  const body = document.querySelector("#reservation-body");
  body.replaceChildren(...filtered.map((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td><strong></strong><span></span></td><td></td><td><strong></strong><span></span></td><td></td><td class="status"></td><td><button class="row-action" type="button">Confirmer</button></td>`;
    row.children[0].querySelector("strong").textContent = item.name;
    row.children[0].querySelector("span").textContent = item.email;
    row.children[1].textContent = item.residence;
    row.children[2].querySelector("strong").textContent = formatDate(item.arrival);
    row.children[2].querySelector("span").textContent = "jusqu’au " + formatDate(item.departure);
    row.children[3].textContent = item.guests;
    row.children[4].textContent = item.status;
    row.children[4].className = "status " + (item.status === "Confirmée" ? "confirmed" : item.status === "Annulée" ? "cancelled" : "");
    const button = row.querySelector("button");
    button.textContent = item.status === "Confirmée" ? "Annuler" : "Confirmer";
    button.className = "row-action" + (item.status === "Confirmée" ? " confirmed" : "");
    button.addEventListener("click", () => {
      const nextStatus = item.status === "Confirmée" ? "Annulée" : "Confirmée";
      saveReservationStatus(item.id, nextStatus).catch(() => {
        alert("Impossible de modifier cette réservation.");
      });
    });
    return row;
  }));
  document.querySelector("#empty").classList.toggle("visible", filtered.length === 0);
  document.querySelector("#total-count").textContent = reservations.length;
  document.querySelector("#new-count").textContent = reservations.filter((item) => item.status === "Nouvelle").length;
  document.querySelector("#confirmed-count").textContent = reservations.filter((item) => item.status === "Confirmée").length;
  document.querySelector("#available-count").textContent = Object.values(getAvailability()).filter(Boolean).length;
}

function openResidenceEditor(residence = null) {
  const form = document.querySelector("#residence-form");
  form.reset();
  document.querySelector("#editor-title").textContent = residence ? "Modifier la résidence" : "Ajouter une résidence";
  document.querySelector("#residence-id").value = residence?.id || "";
  document.querySelector("#residence-name").value = residence?.name || "";
  document.querySelector("#residence-area").value = residence?.area || "";
  document.querySelector("#residence-image-preview").src = residence?.image || "";
  document.querySelectorAll(".residence-presentation-preview").forEach((preview, index) => {
    preview.src = residence?.photos?.[index] || "";
  });
  document.querySelector("#residence-price").value = residence?.price || "";
  document.querySelector("#residence-details").value = residence?.details || "";
  document.querySelector("#residence-description").value = residence?.description || "";
  document.querySelector("#residence-capacity").value = residence?.capacity || "";
  document.querySelector("#residence-amenities").value = residence?.amenities || "";
  document.querySelector("#residence-available").checked = residence?.available !== false;
  document.querySelector("#residence-editor").showModal();
}

function renderResidences() {
  const availability = getAvailability();
  const grid = document.querySelector("#residence-grid");
  grid.replaceChildren(...residenceState.map((residence) => {
    const card = document.createElement("article");
    card.className = "residence-card";
    card.innerHTML = `<img alt=""><div class="residence-info"><small></small><h3></h3><div><span class="availability"></span><div class="residence-admin-actions"><button class="edit-residence" type="button">Modifier</button><button class="delete-residence" type="button">Supprimer</button></div></div><button class="availability-button" type="button"></button></div>`;
    card.querySelector("img").src = residence.image;
    card.querySelector("img").alt = residence.name;
    card.querySelector("small").textContent = residence.area.toUpperCase();
    card.querySelector("h3").textContent = residence.name;
    const status = card.querySelector(".availability");
    const availableButton = card.querySelector(".availability-button");
    const update = () => {
      const isAvailable = availability[residence.name] !== false;
      status.textContent = isAvailable ? "Disponible" : "Indisponible";
      status.className = "availability" + (isAvailable ? "" : " unavailable");
      availableButton.textContent = isAvailable ? "Marquer indisponible" : "Marquer disponible";
    };
    update();
    availableButton.addEventListener("click", () => {
      availability[residence.name] = !availability[residence.name];
      availabilityState = availability;
      saveAvailability().catch(() => alert("Impossible de modifier la disponibilité."));
    });
    card.querySelector(".edit-residence").addEventListener("click", () => openResidenceEditor(residence));
    card.querySelector(".delete-residence").addEventListener("click", () => {
      if (!confirm(`Supprimer « ${residence.name} » ?`)) return;
      db.collection("residences").doc(residence.id).delete().catch(() => alert("Impossible de supprimer cette résidence."));
    });
    return card;
  }));
}

document.querySelectorAll(".nav-button").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".nav-button").forEach((item) => item.classList.toggle("active", item === button));
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelector("#" + button.dataset.view + "-view").classList.add("active");
  document.querySelector("#title").textContent = button.dataset.view === "reservations" ? "Réservations" : "Résidences";
}));
document.querySelector("#residence-image-file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) document.querySelector("#residence-image-preview").src = URL.createObjectURL(file);
});
document.querySelectorAll(".residence-presentation-file").forEach((input, index) => {
  input.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) document.querySelectorAll(".residence-presentation-preview")[index].src = URL.createObjectURL(file);
  });
});

async function uploadResidenceImage(file, residenceId, slot) {
  if (!file) return null;
  const extension = file.name.split(".").pop().toLowerCase();
  const reference = storage.ref(`residence-images/${residenceId}/${slot}-${Date.now()}.${extension}`);
  await reference.put(file);
  return reference.getDownloadURL();
}

document.querySelector("#search").addEventListener("input", renderReservations);
document.querySelector("#filter").addEventListener("change", renderReservations);
document.querySelector("#add-residence").addEventListener("click", () => openResidenceEditor());
document.querySelector(".editor-close").addEventListener("click", () => document.querySelector("#residence-editor").close());
document.querySelector("#residence-editor").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
document.querySelector("#residence-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#residence-id").value;
  const residence = {
    name: document.querySelector("#residence-name").value.trim(),
    area: document.querySelector("#residence-area").value.trim(),
    price: document.querySelector("#residence-price").value.trim(),
    details: document.querySelector("#residence-details").value.trim(),
    description: document.querySelector("#residence-description").value.trim(),
    capacity: document.querySelector("#residence-capacity").value.trim(),
    amenities: document.querySelector("#residence-amenities").value.trim(),
    available: document.querySelector("#residence-available").checked
  };
  const reference = id ? db.collection("residences").doc(id) : db.collection("residences").doc();
  const existing = residenceState.find((item) => item.id === reference.id);
  const mainFile = document.querySelector("#residence-image-file").files[0];
  const presentationFiles = [...document.querySelectorAll(".residence-presentation-file")].map((input) => input.files[0]);

  if (!id && (!mainFile || presentationFiles.some((file) => !file))) {
    alert("Ajoutez la photo principale et les quatre photos de présentation.");
    return;
  }
  if (id && !mainFile && !existing?.image) {
    alert("Ajoutez une photo principale.");
    return;
  }

  const submitButton = event.submitter;
  submitButton.disabled = true;
  submitButton.textContent = "Téléversement en cours…";
  Promise.all([
    uploadResidenceImage(document.querySelector("#residence-image-file").files[0], reference.id, "main"),
    ...[...document.querySelectorAll(".residence-presentation-file")].map((input, index) => uploadResidenceImage(input.files[0], reference.id, `presentation-${index + 1}`))
  ]).then(async ([mainImage, ...presentationImages]) => {
    const existing = residenceState.find((item) => item.id === reference.id);
    if (mainImage) residence.image = mainImage;
    else residence.image = existing?.image || "";
    residence.photos = presentationImages.map((url, index) => url || existing?.photos?.[index] || "");
    await reference.set(residence, { merge: true });
    availabilityState[residence.name] = residence.available;
    saveAvailability();
    document.querySelector("#residence-editor").close();
  }).catch(() => alert("Impossible d’enregistrer cette résidence.")).finally(() => {
    submitButton.disabled = false;
    submitButton.textContent = "Enregistrer la résidence";
  });
});

db.collection("availability").doc("residences").onSnapshot((snapshot) => {
  availabilityState = snapshot.exists ? snapshot.data() : {};
  renderReservations();
  renderResidences();
});

db.collection("residences").onSnapshot((snapshot) => {
  residenceState = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  if (snapshot.empty) {
    const batch = db.batch();
    defaultResidences.forEach((residence) => {
      batch.set(db.collection("residences").doc(residence.id), residence);
    });
    batch.commit();
  }
  renderResidences();
  renderReservations();
});

db.collection("reservations").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
  reservationState = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  renderReservations();
}, () => {
  reservationState = [];
  renderReservations();
});

renderReservations();
renderResidences();
