// 1. fetch data from API
window.fetchCourses = async function () {
  const API_URL = "https://vet-icon.com/api/v1/courses";
  const container = document.getElementById("coursesContainer");
  const userToken = localStorage.getItem("userToken");

  if (!container) return;

  container.innerHTML = `
        <div class="text-center w-100 py-5">
            <div class="spinner-border text-success"></div>
        </div>
    `;

  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${userToken}`,
      },
    });

    const result = await response.json();

    if (result.status === "success") {
      window.allLoadedCourses = result.data;
      filterAndRender("vets", "all");
      setupEventListeners();
    }
  } catch (error) {
    container.innerHTML = `<p class="text-center text-danger">حدث خطأ أثناء جلب البيانات.</p>`;
  }
};

// 2. function filter
function filterAndRender(category = "vets", priceType = "all") {
  let filtered = window.allLoadedCourses || [];

  if (category !== "all") {
    filtered = filtered.filter((c) => c.category === category);
  }

  if (priceType === "free") {
    filtered = filtered.filter(
      (c) => !c.price || Number(c.price) === 0 || c.is_free === true,
    );
  } else if (priceType === "paid") {
    filtered = filtered.filter(
      (c) => c.price && Number(c.price) > 0 && c.is_free === false,
    );
  }

  renderCards(filtered);
}

// 3. عرض كروت الكورسات
function renderCards(courses) {
  const container = document.getElementById("coursesContainer");
  if (!container) return;

  if (courses.length === 0) {
    container.innerHTML = `<div class="col-12 text-center py-5 text-color fw-bold">لا توجد دورات حالياً.</div>`;
    return;
  }

  container.innerHTML = courses
    .map((course) => {
      const instructor =
        course.instructors && course.instructors.length > 0
          ? course.instructors[0]
          : null;

      return `
      <div class="col-md-6 col-lg-4 mb-4">
        <div
          class="card course-card h-100 border-0 shadow-sm rounded-4 d-flex flex-column"
          style="cursor: pointer;"
          onclick="goToCourseDetails(${course.id})"
        >
          <div class="course-img-wrapper position-relative">
            <span class="badge-category rounded-5 fs-6 text-light">
              ${
                course.category === "vets"
                  ? "أطباء"
                  : course.category === "students"
                    ? "طلاب"
                    : "مربين"
              }
            </span>

            <img
              src="${course.image_url}"
              class="card-img-top"
              style="height: 200px; object-fit: cover;"
            />
          </div>

          <div class="d-flex align-items-center gap-3 mb-2 px-3 pt-3 text-end">
            <img
              src="${instructor ? instructor.image_url : ""}"
              class="rounded-circle border border-2 border-white shadow-sm"
              style="width: 45px; height: 45px; object-fit: cover;"
            />

            <div>
              <h5
                class="card-title text-color fw-semibold mb-0"
                style="font-size: 1rem;"
              >
                ${course.title_ar}
              </h5>

              <p class="mb-0 text-muted small">
                د. ${instructor ? instructor.name_ar : "أخصائي بيطري"}
              </p>
            </div>
          </div>

          <div class="card-body pt-1 d-flex flex-column text-end">
            <p class="text-color mb-4 text-truncate-2 small">
              ${course.overview_ar || ""}
            </p>

            <div class="mt-auto">
              <button class="btn btn-watch w-100 py-2 my-2 fw-bold">
                تفاصيل الكورس
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

// 4. الانتقال لصفحة التفاصيل
window.goToCourseDetails = function (courseId) {
  const course = window.allLoadedCourses.find((c) => c.id === courseId);
  if (course) {
    localStorage.setItem("selectedCourse", JSON.stringify(course));
    if (typeof route === "function") {
      route("course-details.html");
    }
  }
};

// 5. عرض صفحة التفاصيل
window.renderCourseDetails = function () {
  const data = localStorage.getItem("selectedCourse");
  const container = document.getElementById("course-content");

  if (data && container) {
    const course = JSON.parse(data);
    const instructor = course.instructors?.[0] || null;
    const isFree =
      !course.price || Number(course.price) === 0 || course.is_free;

    container.innerHTML = `
            <div class="container py-5 text-end course-details-page" dir="rtl">
                <div class="d-flex align-items-center gap-3 mb-4">
                    <div class="section-title mb-0">تفاصيل الكورس</div>
                    <div class="flex-grow-1"></div>
                </div>
                
                <div class="card hero-card mb-5 border-0 mx-auto">
                    <div class="row g-0 flex-row-reverse">
                        <div class="col-md-8 p-4">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <h4 class="fw-semibold mb-0">${course.title_ar || "مقدمة في الطب البيطري"}</h4>
                                ${
                                  course.category === "students"
                                    ? `
                                    <span class="badge" style="background-color: var(--btn-cooler-bg); color: var(--btn-cooler-text); padding: 5px 12px;">للطلاب</span>
                                `
                                    : ""
                                }
                            </div>
                            
                            ${
                              course.instructors &&
                              course.instructors.length > 0
                                ? `
                                <p class="mb-3 text-color">
                                    <i class="fas fa-user-md me-2"></i>
                                    د. ${course.instructors[0].name_ar || "محمد حسام"}
                                </p>
                            `
                                : ""
                            }
                            
                            <div class="level-badge mb-3">
                                <span class="badge px-3 py-2" style="background-color: ${course.level === "beginner" ? "var(--btn-cooler-bg)" : course.level === "intermediate" ? "var(--btn-recommended-bg)" : "#e0e7ff"}; color: ${course.level === "beginner" ? "var(--btn-cooler-text)" : course.level === "intermediate" ? "var(--btn-recommended-text)" : "#3730a3"};">
                                    ${course.level === "beginner" ? "مبتدئ" : course.level === "intermediate" ? "متوسط" : "متقدم"}
                                </span>
                            </div>
                            
                            <p class="text-color fw-medium mb-4" style="color: var(--paragraph-color);">
                                ${course.overview_ar || "تعلم أساسيات الطب البيطري..."}
                            </p>
                            
                            ${
                              course.intro_video_url
                                ? `
                                <div class="video-section mb-4">
                                    <div class="card border-0 shadow-sm" style="border-radius: 12px; overflow: hidden; border: 2px solid var(--secondary-border);">
                                        <div class="card-body p-4 display-video">
                                            <div class="row align-items-center">
                                                <div class="col-md-8">
                                                    <h6 class="fw-bold mb-2" style="color: var(--section-heading-color);">
                                                        <i class="fas fa-play-circle me-2"></i>فيديو التعريف
                                                    </h6>
                                                    <p class="mb-3" style="color: var(--paragraph-color); font-size: 0.9rem;">
                                                        شاهد فيديو تعريفي لتعرف محتوى الكورس والأهداف التعليمية
                                                    </p>
                                                </div>
                                                <div class="col-md-4 text-left">
                                                    <button class="btn btn-watch-course d-flex align-items-center justify-content-center gap-2 w-100 py-2 px-3 fw-semibold"
                                                        onclick="window.open('${course.intro_video_url}', '_blank')"
                                                        >
                                                        <i class="fas fa-play"></i> شاهد الكورس
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>`
                                : ""
                            }
                        </div>

                        <div class="col-md-4 hero-image">
                            <div class="image-container h-100">
                                <img src="${course.image_url}" class="course-detail-image" alt="course">
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="course-stats d-flex flex-wrap align-items-center gap-4 text-end mb-4">
                  <!-- اللغة -->
                  <div class="stat-item d-flex align-items-center gap-1">
                    <i class="fas fa-globe text-muted"></i>
                    <span class="fw-semibold">اللغة:</span>
                    <span class="text-color">
                      ${
                        course.language === "ar"
                          ? "عربي"
                          : course.language === "en"
                            ? "English"
                            : "مختلط"
                      }
                    </span>
                  </div>

                  <!-- التوقيت -->
                  <div class="stat-item d-flex align-items-center gap-1">
                    <i class="far fa-clock"></i>
                    <span class="fw-semibold">المدة:</span>
                    <span class="text-color">
                      ${course.duration_weeks ?? 3} أسابيع •
                      ${course.days_per_week ?? 3} أيام / أسبوع •
                      ${course.hours_per_week ?? 8} ساعات / أسبوع
                    </span>
                  </div>

                  <!-- الشهادة -->
                  <div class="stat-item d-flex align-items-center gap-1">
                    <i class="fas fa-certificate"></i>
                    <span class="fw-semibold">الشهادة:</span>
                    <span
                      class="${course.certificate_available ? "text-color" : "text-muted"}"
                    >
                      ${course.certificate_available ? "متوفرة" : "غير متوفرة"}
                    </span>
                  </div>

                  <!-- التخصصات -->
                  ${
                    course.specializations?.length
                      ? `
                    <div class="stat-item d-flex align-items-center gap-2">
                      <i class="fas fa-tags"></i>
                      <span class="fw-semibold">التخصصات:</span>
                      <div class="d-flex flex-wrap gap-2">
                        ${course.specializations
                          .map(
                            (spec) => `
                          <span class="spec-badge">
                            ${spec.name_ar || spec.name_en}
                          </span>
                        `,
                          )
                          .join("")}
                      </div>
                    </div>
                  `
                      : ""
                  }
                </div>



                <div class="my-5">
                    <h5 class="fw-bold mb-3">وصف الكورس</h5>
                    <div class="course-description mb-0 lh-lg fw-medium" style="color: var(--description-paragraph); line-height: 1.8;">
                        ${course.description_ar || "لا يوجد وصف متوفر"}
                    </div>
                </div>

                ${
                  course.modules && course.modules.length > 0
                    ? `
                    <div class="mb-5">
                        <h5 class="fw-bold mb-3" style="color: var(--section-heading-color);">محتويات الكورس</h5>
                        <div class="modules-list">
                            ${course.modules
                              .map(
                                (module, index) => `
                                <div class="module-item p-3 mb-2 rounded" style="background-color: var(--bg-section); border: 1px solid var(--secondary-border);">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <h6 class="mb-0" style="color: var(--text-dark);">
                                            <i class="fas fa-play-circle me-2" style="color: var(--primary-color);"></i>
                                            ${index + 1}. ${module.title_ar || module.title_en}
                                        </h6>
                                        <span class="badge" style="background-color: var(--button-muted-color); color: var(--paragraph-color);">
                                            ${module.duration || "45 دقيقة"}
                                        </span>
                                    </div>
                                    ${module.description_ar ? `<p class="mt-2 mb-0 small">${module.description_ar}</p>` : ""}
                                </div>`,
                              )
                              .join("")}
                        </div>
                    </div>`
                    : ""
                }

                <div class="text-center mb-5 py-4 px-3 rounded" style="background-color: var(--bg-section); border: 1px solid var(--secondary-border);">
                    ${
                      course.is_free
                        ? `
                        <div class="free-section">
                            <h2 class="free-text mb-3" style="color: var(--secondary-color); font-size: 2rem;"><i class="fas fa-gift me-2"></i>هذا الكورس مجاني بالكامل</h2>
                            <button class="btn btn-enroll-free px-5 py-2 fw-bold" onclick="enrollFree()">سجل مجاناً الآن</button>
                        </div>`
                        : `
                        <div class="paid-section">
                            <h2 class="fw-bold mb-3">${course.price} ${course.currency || "جنيه"}</h2>
                            <button class="btn btn-enroll-paid px-5 py-2 fw-bold" 
                                onclick="${course.payment_method === "whatsapp" ? `window.open('${course.whatsapp_join_link}', '_blank')` : "enrollPaid()"}">
                                ${course.payment_method === "whatsapp" ? "اشترك عبر واتساب" : "اشتري الآن"}
                            </button>
                        </div>`
                    }
                </div>

                <div class="max-width-container mx-auto p-4 rounded mb-5">
                    <h5 class="fw-bold mb-4"><i class="fas fa-user-edit ms-2"></i>معلومات المستخدم</h5>
                    <div class="row g-4">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">الاسم بالكامل</label>
                            <input type="text" class="form-control" id="fullName" placeholder="الاسم بالكامل">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">رقم الهاتف</label>
                            <input type="tel" class="form-control" id="phone" placeholder="01xxxxxxxxx">
                        </div>
                        <div class="col-md-12">
                            <label class="form-label small fw-bold">البريد الإلكتروني</label>
                            <input type="email" class="form-control" id="fullName" placeholder="ادخل البريد الإلكتروني">
                        </div>
                        <div class="col-md-12 mt-4">
                            <button class="btn btn-register rounded-3 px-5 py-2 fw-bold w-100" onclick="submitRegistration()">
                                ${course.is_free ? "سجل مجاناً" : "سجل الآن"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
  }
};

// 6. Tabs
function setupEventListeners() {
  document.querySelectorAll(".course-main-tabs .nav-link").forEach((tab) => {
    tab.onclick = function () {
      document
        .querySelectorAll(".course-main-tabs .nav-link")
        .forEach((t) => t.classList.remove("active"));
      this.classList.add("active");
      const cat = this.getAttribute("data-category");
      const priceBtn = document.querySelector(
        ".filter-pills .btn-filter.active",
      ) || { getAttribute: () => "all" };
      filterAndRender(cat, priceBtn.getAttribute("data-price") || "all");
    };
  });

  document.querySelectorAll(".filter-pills .btn-filter").forEach((btn) => {
    btn.onclick = function () {
      document
        .querySelectorAll(".filter-pills .btn-filter")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      const price = this.getAttribute("data-price");
      const activeTab = document.querySelector(
        ".course-main-tabs .nav-link.active",
      );
      filterAndRender(
        activeTab ? activeTab.getAttribute("data-category") : "vets",
        price,
      );
    };
  });
}
