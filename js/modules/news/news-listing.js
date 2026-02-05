// Store news items globally
window.allNewsItems = [];

// Get user language
const userLanguage = localStorage.getItem("userLanguage") || "ar";

// Translation cache to avoid duplicate API calls
const translationCache = new Map();

// Store mapping between displayed and original categories
window.categoryMapping = {};

// Translate text using Google Translate API
async function translateText(text, targetLang = "ar") {
  // If already in target language or no text, return as is
  if (!text || targetLang === "en") return text;

  // Check cache first
  const cacheKey = `${text}_${targetLang}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  try {
    // Free Google Translate API (limited)
    const response = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`,
    );

    if (!response.ok) {
      throw new Error("Translation API error");
    }

    const data = await response.json();
    const translatedText = data[0][0][0];

    // Cache the result
    translationCache.set(cacheKey, translatedText);

    return translatedText;
  } catch (error) {
    console.warn("Translation failed:", error);
    return text; // Return original if translation fails
  }
}

//Extract and translate categories dynamically
async function extractAndTranslateCategories(items) {
  const categories = new Set();

  // Extract unique categories from items
  items.forEach((item) => {
    if (item.category_label) {
      categories.add(item.category_label);
    } else if (item.category) {
      categories.add(item.category);
    }
  });

  const categoryArray = Array.from(categories);

  // Store original categories
  const originalCategories = [...categoryArray];

  // Translate categories if needed
  let translatedCategories;
  if (userLanguage === "ar") {
    translatedCategories = [];

    // Translate each category
    for (let i = 0; i < categoryArray.length; i++) {
      const category = categoryArray[i];

      // Basic check if text appears to be in English
      const isLikelyEnglish = /^[A-Za-z\s\-']+$/.test(category);

      if (isLikelyEnglish) {
        const translated = await translateText(category, "ar");
        translatedCategories.push(translated || category);
      } else {
        translatedCategories.push(category); // Already in Arabic or other language
      }

      // Store mapping
      window.categoryMapping[translatedCategories[i]] = originalCategories[i];
    }
  } else {
    translatedCategories = categoryArray;
    // Store mapping for English (same)
    categoryArray.forEach((cat, i) => {
      window.categoryMapping[cat] = originalCategories[i];
    });
  }

  return translatedCategories;
}

// Fetches and displays news articles
window.renderNews = async function () {
  const apiURL = "https://vet-icon.com/api/v1/news";
  const newsGrid = document.getElementById("news-grid");
  const userToken = localStorage.getItem("userToken");

  if (!newsGrid) {
    return;
  }

  try {
    // Show loading state
    newsGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border spinner-border-sm text-teal" role="status">
          <span class="visually-hidden">${userLanguage === "en" ? "Loading..." : "جاري التحميل..."}</span>
        </div>
        <span class="ms-2 text-muted">${userLanguage === "en" ? "Loading news..." : "جاري تحميل الأخبار..."}</span>
      </div>
    `;

    // Fetch news from API
    const response = await fetch(apiURL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${userToken}`,
      },
    });
    const result = await response.json();

    if (result.status === "success") {
      // Store news items globally
      window.allNewsItems = result.data;

      // Render categories and news cards
      await renderNewsCategories(result.data);
      displayNewsCards(result.data);
    }
  } catch (error) {
    console.error("Error loading news:", error);

    // Show error message
    const errorMessage =
      userLanguage === "en" ? "Error loading news" : "خطأ في تحميل الأخبار";

    newsGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-circle me-2"></i>
          ${errorMessage}
        </div>
      </div>
    `;
  }
};

// Renders news categories filter buttons with dynamic translation
async function renderNewsCategories(items) {
  const container = document.getElementById("news-filter-section");
  if (!container) return;

  // Show loading for categories
  container.innerHTML = `
    <div class="row align-items-center mb-4">
      <div class="col-md-8 order-md-1">
        <div class="input-group search-news">
          <span class="input-group-text bg-transparent border-end-0">
            <i class="fas fa-search text-muted"></i>
          </span>
          <input type="text" 
            id="news-search-input" 
            class="form-control border-start-0 ps-0 input-section" 
            placeholder="${userLanguage === "en" ? "Search in news..." : "البحث في الأخبار..."}" 
            onkeyup="handleNewsSearch()"
          >
        </div>
      </div>
      <div class="col-md-4 mt-3 mt-md-0 order-md-2">
        <div class="text-center py-2">
          <span class="spinner-border spinner-border-sm text-teal"></span>
          <small class="text-muted ms-2">
            ${userLanguage === "en" ? "Loading categories..." : "جاري تحميل التصنيفات..."}
          </small>
        </div>
      </div>
    </div>
  `;

  try {
    // Extract and translate categories
    const translatedCategories = await extractAndTranslateCategories(items);

    // Add "All" category
    const allLabel = userLanguage === "en" ? "All" : "الكل";
    const uniqueCats = [allLabel, ...translatedCategories];

    // Generate categories HTML
    container.innerHTML = `
      <div class="row align-items-center mb-4">
        <div class="col-md-8 order-md-1">
          <div class="input-group search-news">
            <span class="input-group-text bg-transparent border-end-0">
              <i class="fas fa-search text-muted"></i>
            </span>
            <input type="text" 
              id="news-search-input" 
              class="form-control border-start-0 ps-0 input-section" 
              placeholder="${userLanguage === "en" ? "Search in news..." : "البحث في الأخبار..."}" 
              onkeyup="handleNewsSearch()"
            >
          </div>
        </div>
        <!-- Category Filter Buttons -->
        <div class="col-md-4 mt-3 mt-md-0 order-md-2 d-flex justify-content-end flex-row-reverse gap-2 flex-wrap">
          ${uniqueCats
            .map(
              (cat) => `
              <button class="btn btn-filter-news fw-medium ${cat === allLabel ? "active" : ""}" 
                      onclick="filterNewsCards('${escapeHtml(cat)}', this)">
                ${cat}
              </button>
            `,
            )
            .reverse()
            .join("")}
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Error loading categories:", error);

    // Fallback: show categories without translation
    const rawCategories = [
      ...new Set(
        items.map(
          (item) =>
            item.category_label ||
            item.category ||
            (userLanguage === "en" ? "Uncategorized" : "غير مصنف"),
        ),
      ),
    ];

    const allLabel = userLanguage === "en" ? "All" : "الكل";
    const uniqueCats = [allLabel, ...rawCategories];

    // Store mapping for fallback
    rawCategories.forEach((cat, index) => {
      window.categoryMapping[cat] = cat;
    });

    container.innerHTML = `
      <div class="row align-items-center mb-4">
        <div class="col-md-8 order-md-1">
          <div class="input-group search-news">
            <span class="input-group-text bg-transparent border-end-0">
              <i class="fas fa-search text-muted"></i>
            </span>
            <input type="text" 
              id="news-search-input" 
              class="form-control border-start-0 ps-0 input-section" 
              placeholder="${userLanguage === "en" ? "Search in news..." : "البحث في الأخبار..."}" 
              onkeyup="handleNewsSearch()"
            >
          </div>
        </div>
        <div class="col-md-4 mt-3 mt-md-0 order-md-2 d-flex justify-content-end flex-row-reverse gap-2 flex-wrap">
          ${uniqueCats
            .map(
              (cat) => `
              <button class="btn btn-filter-news ${cat === allLabel ? "active" : ""}" 
                      onclick="filterNewsCards('${escapeHtml(cat)}', this)">
                ${cat}
              </button>
            `,
            )
            .reverse()
            .join("")}
        </div>
      </div>
    `;
  }
}

// Handles news search input
window.handleNewsSearch = function () {
  const query = document
    .getElementById("news-search-input")
    .value.toLowerCase();

  const filtered = window.allNewsItems.filter(
    (item) =>
      (item.title_ar && item.title_ar.toLowerCase().includes(query)) ||
      (item.title_en && item.title_en.toLowerCase().includes(query)) ||
      (item.summary_ar && item.summary_ar.toLowerCase().includes(query)) ||
      (item.summary_en && item.summary_en.toLowerCase().includes(query)),
  );

  displayNewsCards(filtered);
};

// Filters news cards by category
window.filterNewsCards = function (displayedCategory, btn) {
  // Remove active class from all buttons
  document
    .querySelectorAll(".btn-filter-news")
    .forEach((b) => b.classList.remove("active"));

  // Add active class to clicked button
  btn.classList.add("active");

  // Get the "All" label based on language
  const allLabel = userLanguage === "en" ? "All" : "الكل";

  // Filter news items
  const filtered =
    displayedCategory === allLabel
      ? window.allNewsItems
      : window.allNewsItems.filter((item) => {
          const itemCategory = item.category_label || item.category || "";
          const originalCategory = window.categoryMapping[displayedCategory];

          // Compare with original category from mapping
          return itemCategory === originalCategory;
        });

  displayNewsCards(filtered);
};

//Displays news cards in grid
function displayNewsCards(items) {
  const newsGrid = document.getElementById("news-grid");
  if (!newsGrid) return;

  // Show message if no items
  if (items.length === 0) {
    const noResultsMessage =
      userLanguage === "en"
        ? "No news matching the search"
        : "لا توجد أخبار تطابق البحث";

    newsGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="alert alert-info">
          <i class="fas fa-info-circle me-2"></i>
          ${noResultsMessage}
        </div>
      </div>
    `;
    return;
  }

  // Generate news cards HTML
  newsGrid.innerHTML = items
    .map((item) => {
      // Determine which content to show based on language
      const title =
        userLanguage === "en"
          ? item.title_en || item.title_ar || "No title"
          : item.title_ar || item.title_en || "لا يوجد عنوان";

      const summary =
        userLanguage === "en"
          ? item.summary_en || item.summary_ar || ""
          : item.summary_ar || item.summary_en || "";

      // Get category for display
      let displayCategory = "";
      const itemCategory = item.category_label || item.category;

      if (itemCategory) {
        // Find the displayed category from mapping
        for (const [displayed, original] of Object.entries(
          window.categoryMapping,
        )) {
          if (original === itemCategory) {
            displayCategory = displayed;
            break;
          }
        }

        // If not found in mapping, use original
        if (!displayCategory) {
          displayCategory = itemCategory;
        }
      } else {
        displayCategory = userLanguage === "en" ? "Uncategorized" : "غير مصنف";
      }

      const year = new Date(item.created_at).getFullYear();

      return `
          <div class="col-md-6 col-lg-3 mb-4">
            <div class="card h-100 border-0 news-card my-3" 
                 style="cursor: pointer;" 
                 onclick="openNewsDetails(${item.id})">
              <!-- News Image -->
              <div class="news-card-img-wrapper">
                <img src="${item.cover_image || "https://via.placeholder.com/300x200"}" 
                  class="card-img-top" 
                  alt="${title}"
                  style="height: 180px; object-fit: cover;"
                  onerror="this.src='https://via.placeholder.com/300x200'">
              </div>
              <!-- News Content -->
              <div class="card-body d-flex flex-column">
                <h6 class="card-title fw-semibold">${title}</h6>
                <p class="card-text text-color flex-grow-1">
                  ${summary.substring(0, 100)}${summary.length > 100 ? "..." : ""}
                </p>
                <!-- News Footer -->
                <div class="d-flex justify-content-between align-items-center card-news-footer mt-auto">
                  <span class="badge fw-medium text-color">${displayCategory}</span>
                  <small class="text-color fw-medium">${year}</small>
                </div>
              </div>
            </div>
          </div>
        `;
    })
    .join("");
}

// Opens news details page
window.openNewsDetails = function (newsId) {
  const selectedNews = window.allNewsItems.find((n) => n.id === newsId);
  if (selectedNews) {
    // Store selected news in localStorage
    localStorage.setItem("selectedNewsItem", JSON.stringify(selectedNews));

    // Navigate to news details page
    if (typeof route === "function") {
      route("news-details.html");
    } else {
      // Fallback navigation
      window.location.hash = "news-details";
    }
  }
};

// helper function to escape HTML special characters
function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Function to manually refresh categories translation
window.refreshCategoriesTranslation = async function () {
  if (window.allNewsItems && window.allNewsItems.length > 0) {
    await renderNewsCategories(window.allNewsItems);
    displayNewsCards(window.allNewsItems);
  }
};

// Initialize on page load
if (document.getElementById("news-grid")) {
  document.addEventListener("DOMContentLoaded", function () {
    // Small delay to ensure everything is loaded
    setTimeout(function () {
      window.renderNews();
    }, 300);
  });
}
