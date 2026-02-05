// View filtered episodes
function renderFilteredEpisodes(episodes, container) {
  container.innerHTML = episodes
    .map((episode) => {
      const isVideo = episode.episode_type === "video" || episode.youtube_url;
      const playUrl = episode.youtube_url || episode.audio_file || "#";
      const playIcon = isVideo
        ? '<i class="fas fa-play me-1"></i>'
        : '<i class="fas fa-headphones me-1"></i>';
      const playText = isVideo ? "مشاهدة" : "استماع";

      return `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="episode-card card h-100 border-0 shadow-sm overflow-hidden rounded-3">
                <div class="position-relative" style="height: 200px;">
                    <img src="${episode.thumbnail_image || episode.podcast_cover || "https://via.placeholder.com/400x200/1e7a7a/ffffff?text=Podcast"}" 
                         class="card-img-top h-100 w-100" 
                         style="object-fit: cover;"
                         alt="${getLocalizedText(episode, "title")}"
                         onerror="this.src='https://via.placeholder.com/400x200/1e7a7a/ffffff?text=Podcast'">
                    <div class="play-overlay" onclick="playEpisode('${playUrl}')">
                        ${
                          isVideo
                            ? '<i class="fas fa-play-circle fa-3x text-white"></i>'
                            : '<i class="fas fa-headphones fa-3x text-white"></i>'
                        }
                    </div>
                    
                    <div class="position-absolute bottom-0 end-0 m-2">
                        <span class="badge bg-dark bg-opacity-75 text-white rounded-pill" style="font-size: 11px; padding: 4px 8px;">
                            ${new Date(episode.published_at).toLocaleDateString("ar-EG")}
                        </span>
                    </div>
                </div>
                
                <div class="card-body p-3 d-flex flex-column">
                    <h6 class="fw-bold mb-3 text-dark">
                        ${getLocalizedText(episode, "title")}
                    </h6>
                    <p class="text-color mb-4 flex-grow-1">
                        ${truncateDescription(getLocalizedText(episode, "description"))}
                    </p>
                    
                    <div class="episode-footer d-flex justify-content-between align-items-center mt-auto">
                        ${renderInstructorInfo(episode.instructor)}
                        
                        <button class="btn btn-sm btn-episode rounded-pill px-3" 
                                onclick="playEpisode('${playUrl}')">
                            ${playIcon} ${playText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
    })
    .join("");

  addCardHoverEffects();
  updateResultsCount(episodes.length);
}

function truncateDescription(description, wordLimit = 20) {
  if (!description || description === "لا يوجد وصف للحلقة") {
    return "لا يوجد وصف للحلقة";
  }
  
  const words = description.trim().split(/\s+/);
  if (words.length <= wordLimit) return description;
  return words.slice(0, wordLimit).join(" ") + "...";
}

function renderInstructorInfo(instructor) {
  if (!instructor) {
    return '<div></div>';
  }
  
  return `
    <div class="instructor-info d-flex align-items-center">
      <img src="${instructor.image || "https://via.placeholder.com/30/1e7a7a/ffffff?text=Dr"}" 
           class="rounded-circle me-2" 
           width="30" 
           height="30" 
           alt="${getLocalizedText(instructor, "name") || "غير معروف"}"
           onerror="this.src='https://via.placeholder.com/30/1e7a7a/ffffff?text=Dr'">
      <span class="text-muted me-2">${getLocalizedText(instructor, "name") || "غير معروف"}</span>
    </div>
  `;
}

function addCardHoverEffects() {
  document.querySelectorAll(".episode-card").forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px)";
      this.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
      this.style.boxShadow = "0 2px 10px rgba(0,0,0,0.05)";
    });
  });
}

// function globally
window.renderFilteredEpisodes = renderFilteredEpisodes;
window.addCardHoverEffects = addCardHoverEffects;