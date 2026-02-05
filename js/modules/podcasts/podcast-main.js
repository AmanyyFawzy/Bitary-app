// fetch & display podcasts
window.renderPodcasts = async function () {
  const apiURL = "https://vet-icon.com/api/v1/podcasts";
  const featuredContainer = document.getElementById("featured");
  const episodesContainer = document.getElementById("episodes");
  const subscribeSection = document.getElementById("subscribe");
  const userToken = getUserToken();

  if (!featuredContainer || !episodesContainer) return;

  // loading spinner
  featuredContainer.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-color" role="status">
                <span class="visually-hidden text-color">جاري التحميل...</span>
            </div>
            <p class="mt-2 text-color font-semibold">جاري تحميل الحلقة المميزة...</p>
        </div>
    `;

  try {
    const headers = {
      Accept: "application/json",
    };

    if (userToken) {
      headers.Authorization = `Bearer ${userToken}`;
    }

    const response = await fetch(apiURL, { headers });
    const result = await response.json();

    if (result.status === "success" && result.data.length > 0) {
      let allEpisodes = [];
      let featuredPodcast = null;

      result.data.forEach((podcast) => {
        if (podcast.episodes && podcast.episodes.length > 0) {
          podcast.episodes.forEach((episode) => {
            episode.podcast_id = podcast.id;
            episode.podcast_title_ar = podcast.title_ar;
            episode.podcast_categories = podcast.categories;
            episode.podcast_cover = podcast.cover_image;
            episode.podcast_youtube = podcast.youtube_channel_url;
            episode.podcast_spotify = podcast.spotify_url;
            episode.podcast_apple = podcast.apple_podcasts_url;
            episode.podcast_google = podcast.google_podcasts_url;
          });

          allEpisodes = allEpisodes.concat(podcast.episodes);

          if (!featuredPodcast) {
            featuredPodcast = podcast;
          }
        }
      });

      window.allEpisodes = allEpisodes;

      // عرض الحلقة المميزة
      if (featuredPodcast && featuredPodcast.episodes.length > 0) {
        const featuredEpisode = featuredPodcast.episodes[0];
        const isVideoFeatured =
          featuredEpisode.episode_type === "video" ||
          featuredEpisode.youtube_url;
        const playButtonText = isVideoFeatured ? "تشغيل الحلقة" : "سماع الحلقة";

        featuredContainer.innerHTML = `
          <h3 class="main-page-title mb-4 dark-text">الحلقة المميزة</h3>
          <div class="featured-podcast-card position-relative overflow-hidden mb-5 bg-white">
              <div class="row g-0 h-100">
                  <div class="col-md-5 position-relative">
                      <img src="${featuredPodcast.cover_image}" 
                            class="img-fluid h-100 w-100 d-none d-md-block" 
                            alt="${getLocalizedText(featuredPodcast, "title")}"
                            onerror="this.src='https://via.placeholder.com/400x300/1e7a7a/ffffff?text=Podcast'">
                  </div>
                  <div class="col-md-7 bg-white p-4 pt-3 d-flex flex-column justify-content-start">
                    <div>
                      <h4 class="fw-bold dark-text mb-3">${getLocalizedText(featuredPodcast, "title")}</h4>
                      <p class="text-color mb-4 fw-medium lh-base">
                          ${getLocalizedText(featuredEpisode, "description") || "لا يوجد وصف للحلقة"}
                      </p>
                    </div>
                        
                    <div class="d-flex flex-column gap-3">
                      <div class="share-icons d-flex gap-2">
                        ${
                          featuredPodcast.youtube_channel_url
                            ? `
                            <a href="${featuredPodcast.youtube_channel_url}" target="_blank" class="text-danger d-flex align-items-center justify-content-center" 
                                title="YouTube">
                                <i class="fab fa-youtube"></i>
                            </a>
                        `
                            : ""
                        }
                  
                        ${
                          featuredPodcast.spotify_url
                            ? `
                            <a href="${featuredPodcast.spotify_url}" target="_blank" class="text-success d-flex align-items-center justify-content-center"
                                title="Spotify">
                                <i class="fab fa-spotify"></i>
                            </a>
                        `
                            : ""
                        }
                        ${
                          featuredPodcast.apple_podcasts_url
                            ? `
                            <a href="${featuredPodcast.apple_podcasts_url}" target="_blank" class="text-primary d-flex align-items-center justify-content-center"
                                title="Apple Podcasts">
                                <i class="fab fa-apple"></i>
                            </a>
                        `
                            : ""
                        }
                      </div>
                      
                      <div class="episode-info d-flex justify-content-between align-items-center text-color small">
                          <span class="fw-medium">
                              <i class="fas fa-user-md ms-1"></i>
                              ${getLocalizedText(featuredEpisode.instructor || {}, "name") || "غير معروف"}
                          </span>
                          <span class="fw-medium">
                              <i class="far fa-calendar-alt me-1"></i>
                              ${new Date(featuredEpisode.published_at).toLocaleDateString("ar-EG")}
                          </span>
                      </div>
                      <button class="btn btn-watch align-self-start mt-3 text-light" 
                              onclick="playEpisode('${featuredEpisode.youtube_url || featuredEpisode.audio_file || "#"}')">
                        <i class="fas ${isVideoFeatured ? "fa-play-circle" : "fa-headphones"} ms-2"></i>  ${playButtonText} 
                      </button> 
                  </div>
              </div>
          </div>
          `;
      }

      // display all episodes
      renderEpisodesByCategory("all");

      // fetch & display categories
      renderCategories();

      // display subscribe section
      if (subscribeSection) {
        subscribeSection.innerHTML = `
                    <div class="subscribe-box p-4 mt-5">
                        <h4 class="my-4 dark-text main-page-title">اشترك في البودكاست</h4>
                        <p class="text-color fw-medium text-center mb-4">لا تفوت أي حلقة جديدة. اشترك الآن على منصتك المفضلة.</p>
                        <div class="share-btns d-flex justify-content-center gap-3 flex-wrap flex-row-reverse">
                            ${
                              featuredPodcast.google_podcasts_url
                                ? `
                                <a href="${featuredPodcast.google_podcasts_url}" target="_blank" class="btn bg-white border google-btn dark-text rounded-3 px-4">
                                    Google Podcasts
                                </a>
                            `
                                : `
                                <a href="https://podcasts.google.com/" target="_blank" class="btn bg-white border google-btn dark-text rounded-3 px-4">
                                   Google Podcasts
                                </a>
                            `
                            }
                            ${
                              featuredPodcast.apple_podcasts_url
                                ? `
                                <a href="${featuredPodcast.apple_podcasts_url}" target="_blank" class="btn bg-black rounded-3 px-4">
                                   Apple Podcasts
                                </a>
                            `
                                : `
                                <a href="https://www.apple.com/apple-podcasts/" target="_blank" class="btn bg-black rounded-3 px-4">
                                   Apple Podcasts
                                </a>
                            `
                            }
                            ${
                              featuredPodcast.spotify_url
                                ? `
                                <a href="${featuredPodcast.spotify_url}" target="_blank" class="btn spotify-podcast rounded-3 px-4">
                                   Spotify
                                </a>
                            `
                                : `
                                <a href="https://open.spotify.com/" target="_blank" class="btn spotify-podcast rounded-3 px-4">
                                   Spotify
                                </a>
                            `
                            }
                            ${
                              featuredPodcast.youtube_channel_url
                                ? `
                                <a href="${featuredPodcast.youtube_channel_url}" target="_blank" class="btn youtube-podcast rounded-3 px-4">
                                   YouTube
                                </a>
                            `
                                : `
                                <a href="https://www.youtube.com/" target="_blank" class="btn youtube-podcast rounded-3 px-4">
                                   YouTube
                                </a>
                            `
                            }
                        </div>
                    </div>
                `;
      }
    } else {
      throw new Error("لا توجد بيانات للبودكاست");
    }
  } catch (error) {
    featuredContainer.innerHTML = `
            <div class="alert alert-danger rounded-4">
                <i class="fas fa-exclamation-triangle me-2"></i>
                حدث خطأ في تحميل البودكاست. يرجى المحاولة مرة أخرى
            </div>
        `;
  }
};

function initPodcastPage() {
  window.selectedCategory = "all";
  window.selectedType = "video";
  if (
    document.getElementById("featured") &&
    document.getElementById("episodes")
  ) {
    window.renderPodcasts();
  }
}
// function globally
window.initPodcastPage = initPodcastPage;
