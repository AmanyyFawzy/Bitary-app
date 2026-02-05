function escapeString(str) {
  return str
    .replace(/'/g, "\\'")
    .replace(/"/g, "&quot;")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// date
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("ar-EG");
}

// renders the news details page with article content and comments section
window.renderNewsDetails = function () {
  // Get news data from localStorage
  const newsData = localStorage.getItem("selectedNewsItem");
  const container = document.getElementById("news-details-container");

  // Validate data and container
  if (!newsData || !container) {
    console.error("No news data or container found");
    return;
  }

  // Parse news data
  const news = JSON.parse(newsData);

  // Clean HTML content from inline styles
  let rawContent = news.content_ar || "";
  let cleanContent = rawContent
    .replace(/style="[^"]*"/g, "")
    .replace(/color="[^" ]*"/g, "")
    .replace(/font-family:[^;"]*;?/g, "")
    .replace(/font-size:[^;"]*;?/g, "");

  // Check if user is logged in
  const userToken = localStorage.getItem("userToken");

  // Share section HTML
  const shareSectionHTML = `
    <!-- Share Section -->
    <div class="share-section mb-5 mt-4 d-flex flex-md-row justify-content-between align-items-start align-items-md-center pb-4 pb-4">
      <h6 class="fw-semibold mb-3 text-dark">مشاركة هذا المقال</h6>
      <div class="d-flex gap-2 flex-wrap">
          <!-- Facebook -->
          <button class="btn btn-share btn-facebook" onclick="shareOnFacebook('${escapeString(news.title_ar)}', '${getCurrentUrl()}')">
            <i class="fab fa-facebook-f"></i>
          </button>
        
          <!-- Twitter -->
          <button class="btn btn-share btn-twitter" onclick="shareOnTwitter('${escapeString(news.title_ar)}', '${getCurrentUrl()}')">
            <i class="fab fa-twitter"></i> 
          </button>
        
          <!-- WhatsApp -->
          <button class="btn btn-share btn-whatsapp" onclick="shareOnWhatsApp('${escapeString(news.title_ar)}', '${getCurrentUrl()}')">
            <i class="fab fa-whatsapp"></i> 
          </button>
          
          <!-- LinkedIn -->
          <button class="btn btn-share btn-linkedin" onclick="shareOnLinkedIn('${escapeString(news.title_ar)}', '${getCurrentUrl()}')">
            <i class="fab fa-linkedin-in"></i> 
          </button>
          
          <!-- Copy Link -->
          <button class="btn btn-share btn-copy" onclick="copyArticleLink('${getCurrentUrl()}')">
            <i class="fas fa-link"></i> 
          </button>
      </div>
    </div>
  `;

  // Comment form HTML based on login status
  const commentFormHTML = userToken
    ? `
    <!-- Add Comment Form (for logged-in users) -->
    <div id="add-comment-form" class="mt-5">
        <h5 class="fw-semibold mb-3">أضف تعليقًا</h5>
        <form id="comment-form" dir="rtl">
            <div class="mb-3">
                <textarea id="comment-content" 
                          class="form-control" 
                          rows="4" 
                          placeholder="اكتب تعليقك هنا..."
                          style="resize: none;"></textarea>
                <div class="invalid-feedback" id="comment-error"></div>
            </div>
            <div class="d-flex justify-content-between align-items-center">
                <small class="text-color fw-medium">تخضع جميع التعليقات للمراجعة.</small>
                <button type="submit" 
                        class="btn btn-submit text-light rounded-5 px-4" 
                        id="submit-comment-btn">
                    <span id="submit-text" class="text-light">إرسال التعليق</span>
                    <span id="submit-loading" class="d-none">
                        <span class="spinner-border spinner-border-sm me-2"></span>
                        جاري الإرسال...
                    </span>
                </button>
            </div>
        </form>
    </div>
  `
    : `
    <!-- Login Required Message (for non-logged-in users) -->
    <div id="add-comment-form" class="mt-5">
        <div class="alert alert-info">
            <i class="fas fa-info-circle me-2"></i>
            يجب <a href="#" onclick="route('auth/login.html')">تسجيل الدخول</a> لإضافة تعليق
        </div>
    </div>
  `;

  // Render news article with share section and comments
  container.innerHTML = `
        <article class="news-detail-view" dir="rtl">
            <!-- Article Cover Image -->
            <img src="${news.cover_image}" class="img-fluid mb-4 rounded-4 shadow-sm" style="width: 100%; max-height: 450px; object-fit: cover;">
            
            <!-- Article Metadata -->
            <div class="d-flex align-items-center flex-wrap gap-2 gap-md-4 mb-3">
                <span class="text-color"><i class="fas fa-user me-1"></i> ${news.author_name}</span>
                <span class="text-color fw-medium"><i class="far fa-calendar-alt me-1"></i> ${formatDate(news.created_at)}</span>
                <span class="badge bg-light text-color border">${news.category_label}</span>
            </div>

            <!-- Article Title -->
            <h2 class="fw-semibold mb-4">${news.title_ar}</h2>
            
            <!-- Article Content -->
            <div class="api-content-wrapper text-dark fw-medium mb-2">
                <p>${cleanContent}</p>
            </div>

            <!-- Article Summary -->
            <p class="text-dark fw-medium"> <span class="fw-bold">ملخص</span>: ${news.summary_ar}</p>

            <hr class="my-5">
            
            <!-- Share Section -->
            ${shareSectionHTML}
            
            <!-- Comments Section -->
            <div id="comments-section">
                <h4 class="fw-semibold mb-4">التعليقات (<span id="comments-count">0</span>)</h4>
                <div id="comments-list" class="mb-5">
                    <div class="text-center py-4">
                        <div class="spinner-border spinner-border-sm text-teal" role="status">
                            <span class="visually-hidden text-color">جاري التحميل...</span>
                        </div>
                        <span class="ms-2 text-muted text-color">جاري تحميل التعليقات...</span>
                    </div>
                </div>
                
                ${commentFormHTML}
            </div>
        </article>
    `;

  // Load comments after rendering article
  if (typeof loadComments === 'function') {
    loadComments(news.id);
  } else {
    console.error('loadComments function not found');
  }

  // Setup comment form only if user is logged in
  if (userToken && typeof setupCommentForm === 'function') {
    setupCommentForm(news.id);
  }
};

// Auto-initialize if this script is loaded directly
if (document.getElementById("news-details-container")) {
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(function () {
      if (typeof window.renderNewsDetails === "function") {
        window.renderNewsDetails();
      }
    }, 300);
  });
}