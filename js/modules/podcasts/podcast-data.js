function extractCategoriesFromPodcasts() {
  const allEpisodes = window.allEpisodes || [];
  const categoriesMap = new Map();

  allEpisodes.forEach((episode) => {
    if (episode.podcast_categories && episode.podcast_categories.length > 0) {
      episode.podcast_categories.forEach((cat) => {
        if (!categoriesMap.has(cat.id)) {
          categoriesMap.set(cat.id, {
            id: cat.id,
            name_ar: cat.name_ar,
            podcasts_count: 1,
          });
        } else {
          const existing = categoriesMap.get(cat.id);
          existing.podcasts_count += 1;
        }
      });
    }
  });

  let categories = Array.from(categoriesMap.values());

  if (categories.length === 0) {
    return [];
  }

  return categories;
}

// fetch & display filter categories
window.renderCategories = async function () {
  const categoriesContainer = document.getElementById("categories");

  if (!categoriesContainer) return;

  try {
    const userToken = getUserToken();

    if (!userToken) {
      const categories = extractCategoriesFromPodcasts();
      renderCategoriesAndTypeFilter(categories);
      return;
    }

    const apiURL = "https://vet-icon.com/api/v1/podcast-categories?limit=100";

    const response = await fetch(apiURL, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
    });

    let categories = [];

    if (response.ok) {
      const result = await response.json();
      if (result.status === "success" && result.data.length > 0) {
        categories = result.data;
      } else {
        categories = extractCategoriesFromPodcasts();
      }
    } else if (response.status === 401) {
      localStorage.removeItem("userToken");
      categories = extractCategoriesFromPodcasts();
    } else {
      categories = extractCategoriesFromPodcasts();
    }

    renderCategoriesAndTypeFilter(categories);
  } catch (error) {
    const categories = extractCategoriesFromPodcasts();
    renderCategoriesAndTypeFilter(categories);
  }
};

window.extractCategoriesFromPodcasts = extractCategoriesFromPodcasts;