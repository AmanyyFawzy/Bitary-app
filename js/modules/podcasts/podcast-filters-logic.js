// Apply filters
function applyFilters() {
  const episodesContainer = document.getElementById("episodes");
  if (!episodesContainer) return;

  // Show loading
  episodesContainer.innerHTML = `
    <div class="col-12 text-center py-4">
      <div class="spinner-border text-teal" role="status">
        <span class="visually-hidden">جاري التحميل...</span>
      </div>
    </div>
  `;

  setTimeout(() => {
    const filteredEpisodes = getFilteredEpisodes();
    
    if (filteredEpisodes.length === 0) {
      episodesContainer.innerHTML = `
        <div class="col-12 text-center py-5">
          <h5 class="text-color mb-3">لا توجد حلقات تطابق الفلتر المحدد</h5>
          <button class="btn btn-episode rounded-4 px-4" onclick="resetFilters()">
            عرض جميع الحلقات
          </button>
        </div>
      `;
      return;
    }

    renderFilteredEpisodes(filteredEpisodes, episodesContainer);
  }, 300);
}

// Get filtered episodes
function getFilteredEpisodes() {
  let episodes = [...(window.allEpisodes || [])];
  
  // Category filter
  const categoryId = window.selectedCategory || "all";
  if (categoryId !== "all") {
    episodes = episodes.filter(ep => 
      ep.podcast_categories?.some(cat => cat.id == categoryId)
    );
  }
  
  // Type filter
  const type = window.selectedType || "video";
  if (type !== "all") {
    if (type === "video") {
      episodes = episodes.filter(ep => 
        ep.episode_type === "video" || ep.youtube_url
      );
    } else if (type === "audio") {
      episodes = episodes.filter(ep => 
        ep.episode_type === "audio" || (!ep.youtube_url && ep.audio_file)
      );
    }
  }
  
  // Sort by date
  return episodes.sort((a, b) => 
    new Date(b.published_at) - new Date(a.published_at)
  );
}

// Compatibility function
window.renderEpisodesByCategory = function (categoryId) {
  handleCategoryClick(categoryId);
  handleTypeFilterClick("video");
};

window.applyFilters = applyFilters;
window.renderEpisodesByCategory = renderEpisodesByCategory;