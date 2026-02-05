window.handleProfileInit = function () {
  setTimeout(() => {
    const firstLink = document.querySelector(".sidebar .nav-link");
    if (firstLink) {
      loadProfileTab("edit-info.html", firstLink);
    }
  }, 50);
};

window.loadProfileTab = async function (fileName, element) {
  const container = document.getElementById("profile-dynamic-content");
  if (!container) return;

  const filePath = `./Pages/profile-tabs/${fileName}`;

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error("File not found");

    const html = await response.text();
    container.innerHTML = html;

    if (fileName === "contact-us.html") {
      if (window.initContactForm) {
        window.initContactForm();
        window.fetchMyMessages();
      }
    } else if (fileName === "edit-info.html") {
      if (window.initEditProfile) window.initEditProfile();
    }
    if (fileName === "privacy.html") {
      window.initStaticPage("privacy");
    } else if (fileName === "terms-conditions.html") {
      window.initStaticPage("terms");
    }

    if (element) {
      document
        .querySelectorAll(".sidebar .nav-link")
        .forEach((link) => link.classList.remove("active"));
      element.classList.add("active");

      localStorage.setItem("lastActiveProfileTab", fileName);
    }
  } catch (err) {
    console.error("Error loading tab:", err);
    showProfileTabError(container, fileName);
  }
};

window.loadLastProfileTab = function () {
  const lastTab =
    localStorage.getItem("lastActiveProfileTab") || "edit-info.html";
  const tabElement = document.querySelector(
    `.sidebar .nav-link[onclick*="${lastTab}"]`,
  );
  if (tabElement) {
    loadProfileTab(lastTab, tabElement);
  } else {
    handleProfileInit();
  }
};

function showProfileTabError(container, tabName) {
  container.innerHTML = `
        <div class="alert alert-warning text-center mt-4">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>خطأ في تحميل التبويب:</strong> ${tabName}
            <div class="mt-2">
                <button onclick="location.reload()" class="btn btn-sm btn-primary">
                    <i class="fas fa-redo me-1"></i> إعادة تحميل الصفحة
                </button>
            </div>
        </div>
    `;
}

window.initEditProfile = async function () {
  const form = document.getElementById("edit-profile-form");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const token = localStorage.getItem("token");

  try {
    const getRes = await fetch("https://vet-icon.com/api/v1/user/profile", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (getRes.ok) {
      const responseData = await getRes.json();
      const user = responseData.data || responseData;
      if (emailInput) emailInput.value = user.email || "";
      if (phoneInput) phoneInput.value = user.phone || "";
    } else if (getRes.status === 401) {
      console.error("User is not authorized (Invalid Token)");
    }
  } catch (err) {
    console.error("Network error while fetching profile:", err);
  }

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = {
      email: emailInput.value,
      phone: phoneInput.value,
    };

    try {
      const response = await fetch("https://vet-icon.com/api/v1/user/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...formData,
          _method: "PUT",
        }),
      });

      if (response.ok) {
        alert("✅ تم تحديث بياناتك بنجاح");
      } else {
        const errorData = await response.json();
        console.error("Update failed:", errorData);
        alert(
          "❌ فشل التحديث: " + (errorData.message || "يرجى المحاولة لاحقاً"),
        );
      }
    } catch (error) {
      console.error("Network error during update:", error);
      alert("❌ خطأ في الاتصال بالسيرفر");
    }
  });
};
window.updateLanguageUI = function () {
  const langText = document.getElementById("current-lang-text");
  const langLabel = document.getElementById("lang-label");
  const currentLang = localStorage.getItem("userLanguage") || "ar";

  if (langText) {
    if (currentLang === "en") {
      langText.innerText = "English";
      if (langLabel) langLabel.innerText = "Language";
    } else {
      langText.innerText = "العربية";
      if (langLabel) langLabel.innerText = "اللغه";
    }
  } else {
    console.warn("Element 'current-lang-text' not found yet.");
  }
};

document.addEventListener("DOMContentLoaded", window.updateLanguageUI);


// toggle sidebar in small screen
function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar-container");
  const overlay = document.querySelector(".sidebar-overlay");
  const btn = document.querySelector(".mobile-menu-btn");

  sidebar.classList.toggle("active");
  overlay.classList.toggle("active");
  btn.classList.toggle("active");

  btn.innerHTML = btn.classList.contains("active")
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
}


