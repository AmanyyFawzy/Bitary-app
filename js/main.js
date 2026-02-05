window.addEventListener("DOMContentLoaded", () => {  
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  if (isLoggedIn === "true") {
    // load header & footer
    loadStaticComponent("header-component", "./components/header.html");
    loadStaticComponent("footer-component", "./components/footer.html");

    const currentHash = window.location.hash.replace("#", "");
    if (currentHash) {
      route(currentHash + ".html");
    } else {
      route("landing-page.html");
    }
    
  } else {
    console.log(" انتظار تسجيل الدخول...");
  }
});

window.loadScript = function(src, callback) {
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  
  script.onload = function() {
    if (callback) callback();
  };
  
  script.onerror = function() {
    console.error(`فشل تحميل الملف: ${src}`);
  };
  
  document.head.appendChild(script);
};

window.checkInternetConnection = function() {
  return navigator.onLine;
};

window.showNotification = function(message, type = 'info', duration = 3000) {
  const notification = document.createElement('div');
  notification.className = `notification alert alert-${type} alert-dismissible fade show`;
  notification.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
    ${message}
    <button type="button" class="btn-close" onclick="this.parentElement.remove()"></button>
  `;
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
    max-width: 500px;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, duration);
};

window.addEventListener('online', () => {
  showNotification('تم استعادة الاتصال بالإنترنت', 'success');
});

window.addEventListener('offline', () => {
  showNotification('فقدان الاتصال بالإنترنت', 'warning', 5000);
});

if (window.location.protocol === 'file:') {
  document.body.innerHTML = `
    <div class="container mt-5">
      <div class="alert alert-danger">
        <h4 class="alert-heading"> خطأ في التحميل</h4>
        <p>هذا التطبيق يحتاج إلى تشغيله على خادم ويب (localhost أو استضافة)</p>
        <hr>
        <p class="mb-0">يرجى فتح التطبيق من خلال خادم محلي مثل Live Server</p>
      </div>
    </div>
  `;
}


