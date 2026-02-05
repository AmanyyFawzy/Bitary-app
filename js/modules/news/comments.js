window.loadComments = async function (newsId) {
  const commentsList = document.getElementById("comments-list");
  const commentsCount = document.getElementById("comments-count");
  const userToken = localStorage.getItem("userToken");

  if (!commentsList || !commentsCount) return;

  try {
    // Fetch comments from API
    const response = await fetch(
      `https://vet-icon.com/api/v1/news/${newsId}/comments`,
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(
        `Server Error: ${response.status} ${response.statusText}`,
      );
    }

    const result = await response.json();

    // Display comments if successful
    if (result.status === "success" && Array.isArray(result.data)) {
      displayComments(result.data);
      commentsCount.textContent = result.data.length;
    } else {
      showNoCommentsMessage(commentsList);
      commentsCount.textContent = "0";
    }
  } catch (error) {
    console.error("Error loading comments:", error);
    showCommentsError(commentsList, error.message);
    commentsCount.textContent = "0";
  }
};

// Displays comments in the comments list
function displayComments(comments) {
  const commentsList = document.getElementById("comments-list");

  if (!commentsList) return;

  // Show message if no comments
  if (comments.length === 0) {
    showNoCommentsMessage(commentsList);
    return;
  }

  // Sort comments by date (newest first)
  const sortedComments = [...comments].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  );

  // Generate HTML for each comment
  commentsList.innerHTML = sortedComments
    .map(
      (comment) => `
    <div class="comment-item mb-4 pb-4 border-bottom">
      <div class="d-flex justify-content-between align-items-start mb-2">
        <div class="d-flex align-items-center gap-3">
          <!-- User Avatar -->
          <div class="user-avatar rounded-circle shadow-sm d-flex align-items-center justify-content-center">
            <i class="fa-regular fa-user text-color"></i>
          </div>
          <div>
            <!-- User Name -->
            <h6 class="fw-semibold mb-0">${comment.user_name || "مستخدم"}</h6>
            <!-- Comment Time -->
            <small class="text-muted">
              <i class="far fa-clock me-1"></i>
              ${formatCommentTime(comment.created_at)}
            </small>
          </div>
        </div>
        <!-- Pending Status Badge -->
        ${
          comment.status === "pending"
            ? '<span class="badge bg-warning text-dark">قيد المراجعة</span>'
            : ""
        }
      </div>
      <!-- Comment Content -->
      <div class="comment-content mt-2">
        <p class="mb-0 text-dark fw-medium">${comment.comment}</p>
      </div>
    </div>
  `,
    )
    .join("");
}

// Formats comment time relative to current time
function formatCommentTime(dateString) {
  const commentDate = new Date(dateString);
  const now = new Date();
  const diffMs = now - commentDate;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 60) {
    return `قبل ${diffMinutes} دقيقة`;
  } else if (diffHours < 24) {
    return `قبل ${diffHours} ساعة`;
  } else if (diffDays === 1) {
    return "أمس";
  } else if (diffDays < 7) {
    return `قبل ${diffDays} أيام`;
  } else {
    return commentDate.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
}

// Shows "no comments" message
function showNoCommentsMessage(container) {
  container.innerHTML = `
    <div class="alert alert-info">
      <i class="fas fa-info-circle me-2"></i>
      لا توجد تعليقات بعد
    </div>
  `;
}

// Shows error message for comments loading
function showCommentsError(container, message) {
  container.innerHTML = `
    <div class="alert alert-warning">
      <i class="fas fa-exclamation-triangle me-2"></i>
      <strong>خطأ في تحميل التعليقات:</strong> ${message}
    </div>
  `;
}

// Sets up the comment submission form
window.setupCommentForm = function (newsId) {
  const commentForm = document.getElementById("comment-form");
  const commentContent = document.getElementById("comment-content");
  const submitBtn = document.getElementById("submit-comment-btn");
  const submitText = document.getElementById("submit-text");
  const submitLoading = document.getElementById("submit-loading");

  if (!commentForm) return;

  commentForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const content = commentContent.value.trim();

    // Input validation
    if (!content) {
      showCommentError("يرجى كتابة تعليق قبل الإرسال");
      return;
    }

    if (content.length < 3) {
      showCommentError("التعليق يجب أن يكون على الأقل 3 أحرف");
      return;
    }

    if (content.length > 1000) {
      showCommentError("التعليق يجب أن لا يتجاوز 1000 حرف");
      return;
    }

    clearCommentError();

    // Show loading state
    submitBtn.disabled = true;
    submitText.classList.add("d-none");
    submitLoading.classList.remove("d-none");

    try {
      const userToken = localStorage.getItem("userToken");

      if (!userToken) {
        throw new Error("يجب تسجيل الدخول أولاً لإضافة تعليق");
      }

      // Attempt to submit comment
      const result = await trySubmitComment(newsId, content, userToken);

      if (result.success) {
        // Success - reset form
        commentContent.value = "";

        // Show success message
        showCommentSuccess("تم إرسال تعليقك بنجاح وسيظهر بعد المراجعة");

        // Reload comments after delay
        setTimeout(() => {
          loadComments(newsId);
        }, 1500);
      } else {
        throw new Error(result.error || "Failed to submit comment");
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      showCommentError(error.message);
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      submitText.classList.remove("d-none");
      submitLoading.classList.add("d-none");
    }
  });
};

// attempts to submit a comment through various API endpoints
async function trySubmitComment(newsId, content, userToken) {
  const requestData = {
    comment: content 
  };

  try {
    const url = `https://vet-icon.com/api/v1/news/${newsId}/comment`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${userToken}`,
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    const result = await response.json();

    if (response.ok && result.status === "success") {
      return { success: true, data: result };
    } else {
      return { 
        success: false, 
        error: result.message || "حدث خطأ أثناء إرسال التعليق" 
      };
    }
  } catch (error) {
    console.error("Submission error:", error);
    return {
      success: false,
      error: "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً",
    };
  }
}

// Shows comment error message
function showCommentError(message) {
  const errorElement = document.getElementById("comment-error");
  const commentContent = document.getElementById("comment-content");

  if (errorElement && commentContent) {
    errorElement.textContent = message;
    commentContent.classList.add("is-invalid");

    // Remove error after 5 seconds
    setTimeout(() => {
      clearCommentError();
    }, 5000);
  }
}

// Clears comment form error message
function clearCommentError() {
  const errorElement = document.getElementById("comment-error");
  const commentContent = document.getElementById("comment-content");

  if (errorElement && commentContent) {
    errorElement.textContent = "";
    commentContent.classList.remove("is-invalid");
  }
}

// Shows success message after comment submission
function showCommentSuccess(message) {
  const commentsSection = document.getElementById("comments-section");

  if (!commentsSection) return;

  // Remove existing success alert
  const existingAlert = commentsSection.querySelector(".alert-success");
  if (existingAlert) {
    existingAlert.remove();
  }

  // Create success alert element
  const successAlert = document.createElement("div");
  successAlert.className =
    "alert alert-success alert-dismissible fade show mt-3 mb-4";
  successAlert.innerHTML = `
    <i class="fas fa-check-circle me-2"></i>
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  // Insert alert before comment form
  const commentForm = document.getElementById("add-comment-form");
  if (commentForm) {
    commentsSection.insertBefore(successAlert, commentForm);

    // Remove alert after 5 seconds
    setTimeout(() => {
      if (successAlert.parentNode) {
        successAlert.classList.remove("show");
        setTimeout(() => successAlert.remove(), 300);
      }
    }, 5000);
  }
}