import { navigation } from "./navigation.js";

export const ui = {
  BASE_URL: "https://vet-icon.com",

  // function create card (animal-card or product-card)
  createCard({ id, name, imageUrl, onClick, isAnimal = false }) {
    const col = document.createElement("div");
    col.className = isAnimal ? "col-auto" : "col-md-4 col-auto";

    const card = document.createElement("div");
    card.className = isAnimal ? "animal-card position-relative" : "card product-card";
    card.style.cursor = "pointer";
    card.dataset.id = id;
    card.onclick = onClick;

    card.innerHTML = `
      <img 
        src="${imageUrl}" 
        class="${isAnimal ? "w-100 rounded-3" : "img-fluid"}" 
        alt="${name}" 
        onerror="this.src='./assets/images/placeholder.webp'" 
      />
      ${
        isAnimal
          ? `<div class="overlay d-flex justify-content-center align-items-center rounded-3">
               <span class="overlay-text">${name}</span>
             </div>`
          : `<div class="card-body"><p class="card-text fw-medium">${name}</p></div>`
      }
    `;

    col.appendChild(card);
    return col;
  },

  // display animal types
  renderAnimalTypes(animalTypes) {
    const container = document.getElementById("animalTypesContainer");
    if (!container) return;

    container.innerHTML = "";

    animalTypes.forEach((animal) => {
      const imageUrl = animal.image_url
        ? this.BASE_URL + animal.image_url
        : "./assets/images/placeholder.webp";

      const col = this.createCard({
        id: animal.id,
        name: animal.name_ar,
        imageUrl,
        onClick: () => navigation.openClinicWithAnimalFilter(animal.id, animal.name_ar),
        isAnimal: true,
      });

      container.appendChild(col);
    });
  },

  // display categories
  renderStoreCategories(categories) {
    const container = document.getElementById("storeCategoriesContainer");
    if (!container) return;

    container.innerHTML = "";
    const userLanguage = localStorage.getItem("userLanguage") || "ar";

    categories.forEach((cat) => {
      const imageUrl = cat.image_url
        ? this.BASE_URL + cat.image_url
        : "./assets/images/placeholder.webp";

      const categoryName =
        userLanguage === "en" ? cat.name_en || cat.name_ar : cat.name_ar;

      const col = this.createCard({
        id: cat.id,
        name: categoryName,
        imageUrl,
        onClick: () => navigation.openCategoryProducts(cat.id, categoryName),
      });

      container.appendChild(col);
    });
  },

  // spinner loading
  showLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML =
        '<div class="text-center w-100"><div class="spinner-border spinner-color"></div></div>';
    }
  },

  // display error message 
  showError(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = `<p class="text-danger">${message}</p>`;
    }
  },
};