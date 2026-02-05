// get current page url
window.getCurrentUrl = function () {
  return window.location.href;
};

// Share article on Facebook
window.shareOnFacebook = function (title, url) {
  try {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(title)}`;
    openShareWindow(shareUrl, "facebook-share-dialog", 600, 400);
    showShareSuccess("تم فتح نافذة المشاركة على فيسبوك");
  } catch (error) {
    console.error("Facebook share error:", error);
    showShareError("تعذر مشاركة المقال على فيسبوك");
  }
};

// Share article on Twitter
window.shareOnTwitter = function (title, url) {
  try {
    const text = `${title} - ${document.title || "Vet-Icon"}`;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    openShareWindow(shareUrl, "twitter-share-dialog", 600, 400);
    showShareSuccess("تم فتح نافذة المشاركة على تويتر");
  } catch (error) {
    console.error("Twitter share error:", error);
    showShareError("تعذر مشاركة المقال على تويتر");
  }
};

//Share article on WhatsApp
window.shareOnWhatsApp = function (title, url) {
  try {
    const text = `${title}\n\n${url}`;

    // Check if mobile device
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    } else {
      // Desktop WhatsApp Web
      window.open(
        `https://web.whatsapp.com/send?text=${encodeURIComponent(text)}`,
        "_blank",
      );
    }

    showShareSuccess("تم فتح واتساب للمشاركة");
  } catch (error) {
    console.error("WhatsApp share error:", error);
    showShareError("تعذر مشاركة المقال على واتساب");
  }
};

//Share article on LinkedIn
window.shareOnLinkedIn = function (title, url) {
  try {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    openShareWindow(shareUrl, "linkedin-share-dialog", 600, 400);
    showShareSuccess("تم فتح نافذة المشاركة على لينكدإن");
  } catch (error) {
    console.error("LinkedIn share error:", error);
    showShareError("تعذر مشاركة المقال على لينكدإن");
  }
};

//Copy article link to clipboard
window.copyArticleLink = function (url) {
  try {
    // Create temporary input element
    const tempInput = document.createElement("input");
    tempInput.value = url;
    document.body.appendChild(tempInput);

    // Select and copy
    tempInput.select();
    tempInput.setSelectionRange(0, 99999);

    const copied = document.execCommand("copy");
    document.body.removeChild(tempInput);

    if (copied) {
      showShareSuccess("تم نسخ الرابط");
      showCopyNotification(url);
    } else {
      // Fallback: Use modern Clipboard API
      if (navigator.clipboard) {
        navigator.clipboard
          .writeText(url)
          .then(() => showShareSuccess("تم نسخ الرابط إلى الحافظة"))
          .catch(() => showShareError("تعذر نسخ الرابط"));
      } else {
        throw new Error("Copy command failed");
      }
    }
  } catch (error) {
    console.error("Copy link error:", error);
    showShareError("تعذر نسخ الرابط، حاول يدوياً");
  }
};

//Opens share window in popup
function openShareWindow(url, name, width = 600, height = 400) {
  const left = (window.innerWidth - width) / 2 + window.screenX;
  const top = (window.innerHeight - height) / 2 + window.screenY;

  const options = `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`;
  window.open(url, name, options);
}

//Shows share success message
function showShareSuccess(message) {
  showNotification(message, 'success');
}

//Shows share error message
function showShareError(message) {
  showNotification(message, 'danger');
}

// Shows copy notification
function showCopyNotification() {
  const notification = document.createElement("div");
  notification.className = "share-notification alert alert-dismissible fade show";
  notification.style.position = "fixed";
  notification.style.top = "20px";
  notification.style.right = "20px";
  notification.style.zIndex = "9999";

  document.body.appendChild(notification);
}
//Gets icon class for notification type
function getIconForType(type) {
  const icons = {
    success: 'check-circle',
    danger: 'exclamation-circle',
    warning: 'exclamation-triangle',
    info: 'info-circle'
  };
  return icons[type] || 'info-circle';
}