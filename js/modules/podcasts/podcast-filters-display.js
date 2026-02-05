// Display filter buttons
function renderCategoriesAndTypeFilter(categories) {
  const categoriesContainer = document.getElementById("categories");
  if (!categoriesContainer) return;

  const allCategories = [
    { id: "all", name_ar: "الكل" },
    ...categories,
  ];

  window.selectedType = "video";

  categoriesContainer.innerHTML = `
    <div class="mb-4 filter-group horizontal-scroll-container">
      <div class="filter-header mb-3 row">
        <div class="type-filter d-flex gap-3 position-relative">
          <button class="btn btn-sm px-3 type-filter-btn active"
                  data-type="video"
                  onclick="handleTypeFilterClick('video')">
            فيديو
          </button>
          <button class="btn btn-sm px-3 type-filter-btn"
                  data-type="audio"
                  onclick="handleTypeFilterClick('audio')">
            صوتي
          </button>
        </div>
      </div>

      <div class="filter-container filter-row my-3 d-flex gap-3">
        ${allCategories.map(cat => `
          <button class="filter-item filter-btn ${cat.id === "all" ? "active" : ""}"
                  data-id="${cat.id}"
                  onclick="handleCategoryClick('${cat.id}')">
            ${getLocalizedText(cat, "name")}
          </button>
        `).join("")}
      </div>
    </div>
  `;
}

// Handlers
function handleCategoryClick(categoryId) {
  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelector(`.filter-btn[data-id="${categoryId}"]`)?.classList.add("active");
  
  window.selectedCategory = categoryId;
  applyFilters();
}

function handleTypeFilterClick(type) {
  document.querySelectorAll(".type-filter-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelector(`.type-filter-btn[data-type="${type}"]`)?.classList.add("active");
  
  window.selectedType = type;
  applyFilters();
}

function resetFilters() {
  // Reset category
  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelector(`.filter-btn[data-id="all"]`)?.classList.add("active");
  window.selectedCategory = "all";
  
  // Reset type
  document.querySelectorAll(".type-filter-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelector(`.type-filter-btn[data-type="video"]`)?.classList.add("active");
  window.selectedType = "video";
  
  applyFilters();
}

window.renderCategoriesAndTypeFilter = renderCategoriesAndTypeFilter;
window.handleCategoryClick = handleCategoryClick;
window.handleTypeFilterClick = handleTypeFilterClick;
window.resetFilters = resetFilters;