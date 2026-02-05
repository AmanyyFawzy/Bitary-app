window.loadStaticComponent = async function (id, file) {
  try {
    const response = await fetch(file);
    const data = await response.text();
    const element = document.getElementById(id);
    if (element) element.innerHTML = data;
  } catch (err) {
    console.error(`خطأ في تحميل المكون ${id}:`, err);
  }
};

// function routing
window.route = async function (fileName) {
  if (window.currentPage === "clinic.html" && fileName !== "clinic.html") {
    clearClinicFilters();
  }

  const mainContent = document.getElementById("main-content");
  const filePath = `./Pages/${fileName}`;

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error("This Page not Found");

    const html = await response.text();
    mainContent.innerHTML = html;

    window.location.hash = fileName.replace(".html", "");

    updateHeaderActiveState(fileName);

    window.currentPage = fileName;

    callPageHandler(fileName);

    logPageVisit(fileName);
  } catch (err) {
    console.error("خطأ في تحميل الصفحة:", err);
    showPageError(fileName);
  }
};

function clearClinicFilters() {
  localStorage.removeItem("selectedAnimal");
  localStorage.removeItem("selectedCategory");
}

function updateHeaderActiveState(fileName) {
  setTimeout(() => {
    const navLinks = document.querySelectorAll(".navbar-nav .nav-link");
    navLinks.forEach((link) => {
      link.classList.remove("active");
      const onclickAttr = link.getAttribute("onclick") || "";
      if (onclickAttr.includes(fileName)) {
        link.classList.add("active");
      }
    });
    const navbarCollapse = document.getElementById("navbarNav");
    if (navbarCollapse && navbarCollapse.classList.contains("show")) {
      const bsCollapse = new bootstrap.Collapse(navbarCollapse, {
        toggle: false,
      });
      bsCollapse.hide();
    }
  }, 100);
}

const pageHandlers = {
  "profile-layout.html": () => {
    if (typeof handleProfileInit === "function") {
      handleProfileInit();
    }
    if (typeof welcomeUser === "function") {
      welcomeUser();
    }
    setTimeout(() => {
      if (typeof window.updateLanguageUI === "function") {
        window.updateLanguageUI();
      }
    }, 200);
  },
  "landing-page.html": () => {
    clearClinicFilters();
    if (window.app && typeof window.app.getAnimalTypes === "function") {
      window.app.getAnimalTypes();
    }
    if (window.app && typeof window.app.fetchStoreCategories === "function") {
      window.app.fetchStoreCategories();
    }
  },
  "doctors.html": () => {
    if (typeof window.initDoctorsPage === "function") {
      window.initDoctorsPage();
    }
  },
  "clinic.html": () => {
    if (typeof window.initClinicsPage === "function") {
      window.initClinicsPage();
    }
  },
  "product-details.html": () => {
    setTimeout(() => {
      if (typeof window.initProductDetailsPage === "function") {
        window.initProductDetailsPage();
      }
    }, 100);
  },
  "learning.html": () => {
    if (typeof window.fetchCourses === "function") {
      window.fetchCourses();
    }
  },
  "course-details.html": () => {
    setTimeout(() => {
      if (typeof renderCourseDetails === "function") {
        renderCourseDetails();
      }
    }, 200);
  },
  "podcasts-page.html": () => {
    setTimeout(() => {
      if (typeof renderPodcasts === "function") {
        renderPodcasts();
      }
    }, 200);
  },
  "news-page.html": () => {
    setTimeout(() => {
      if (typeof window.initNewsPage === "function") {
        window.initNewsPage();
      }
    }, 300);
  },
  "news-details.html": () => {
    setTimeout(() => {
      if (typeof renderNewsDetails === "function") {
        renderNewsDetails();
      }
    }, 200);
  },
  "jobs-page.html": () => {
    if (typeof window.initJobsPage === "function") {
      window.initJobsPage();
    }
  },
  "job-details.html": () => {
    setTimeout(() => {
      if (typeof window.initJobDetailsPage === "function") {
        window.initJobDetailsPage();
      }
    }, 200);
  },
  "all-messages.html": () => {
    setTimeout(() => {
      if (typeof window.fetchMyMessages === "function") {
        window.fetchMyMessages();
      }
    }, 200);
  },
  "message-details.html": () => {
    const msgId = localStorage.getItem("viewMsgId");
    setTimeout(() => {
      if (typeof window.fetchSingleMessage === "function" && msgId) {
        window.fetchSingleMessage(msgId);
      }
    }, 200);
  },
};

function callPageHandler(fileName) {
  const handler = pageHandlers[fileName];
  if (handler) {
    handler();
  }
}

function logPageVisit(pageName) {
  const visits = JSON.parse(localStorage.getItem("pageVisits") || "{}");
  visits[pageName] = (visits[pageName] || 0) + 1;
  localStorage.setItem("pageVisits", JSON.stringify(visits));
}

function showPageError(pageName) {
  const mainContent = document.getElementById("main-content");
  if (mainContent) {
    mainContent.innerHTML = `
      <div class="container mt-5">
        <div class="alert alert-danger">
          <h4 class="alert-heading">⚠️ خطأ في تحميل الصفحة</h4>
          <p>عذراً، لا يمكن تحميل الصفحة <strong>${pageName}</strong></p>
          <hr>
          <div class="d-flex justify-content-between">
            <button onclick="route('landing-page.html')" class="btn btn-primary">
              <i class="fas fa-home me-2"></i> العودة للرئيسية
            </button>
            <button onclick="window.location.reload()" class="btn btn-outline-secondary">
              <i class="fas fa-redo me-2"></i> إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

function initRoutingSystem() {
  window.currentPage = "";
  if (!window.location.hash || window.location.hash.includes("landing-page")) {
    clearClinicFilters();
  }
  window.addEventListener("beforeunload", function () {
    if (window.currentPage === "clinic.html") {
      clearClinicFilters();
    }
  });
}

document.addEventListener("DOMContentLoaded", initRoutingSystem);
