window.initStaticPage = async function (pageType) {
  const container = document.getElementById("static-pages-container");
  const apiUrl = "https://vet-icon.com/api/v1/static-pages";

  if (!container) return;

  const token = localStorage.getItem("userToken");
  const lang = localStorage.getItem("userLanguage") || "ar";

  if (!token) {
    container.innerHTML = `<div class="alert alert-warning text-center">
           يرجى تسجيل الدخول لعرض المحتوى
        </div>`;
    return;
  }

  try {
    const response = await fetch(apiUrl, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (response.ok && result.data?.length) {
      container.innerHTML = "";
      let page = null;
      if (pageType === "privacy") {
        page = result.data.find(
          (p) =>
            p.slug.includes("privacy") ||
            p.title_en.toLowerCase().includes("privacy"),
        );
      } else if (pageType === "terms") {
        page = result.data.find(
          (p) =>
            p.slug.includes("terms") ||
            p.title_en.toLowerCase().includes("terms"),
        );
      }

      if (!page) {
        container.innerHTML = `<div class="alert alert-info text-center">لا يوجد محتوى حالياً</div>`;
        return;
      }

      const title = lang === "ar" ? page.title_ar : page.title_en;
      const content = lang === "ar" ? page.content_ar : page.content_en;

      container.innerHTML = `
            <div class="card static-pages h-100 border-0">
              <div class="card-body">
                <h3 class="mb-4">${title}</h3>
                <p>
                  ${content}
                </p>
              </div>
            </div>
          `;
    } else {
      container.innerHTML = `<div class="alert alert-info text-center">لا يوجد محتوى حالياً</div>`;
    }
  } catch (error) {
    console.error("Error fetching static page:", error);
    container.innerHTML = `<div class="alert alert-danger text-center">فشل الاتصال بالسيرفر</div>`;
  }
};

// call function based on pathname
const currentPage = window.location.pathname.includes("privacy")
  ? "privacy"
  : "terms";
window.initStaticPage(currentPage);
