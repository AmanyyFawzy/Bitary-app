window.initDoctorsPage = async function () {
  const container = document.getElementById("doctorsContainer");
  if (!container) return;

  // Loading Spinner
  container.innerHTML = `
    <div class="text-center w-100 py-5">
      <div class="spinner-border text-teal"></div>
    </div>
  `;

  try {
    const response = await fetch("https://vet-icon.com/api/v1/doctors", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        Accept: "application/json",
      },
    });

    const result = await response.json();
    window.renderDoctors(result);
  } catch (error) {
    console.error("Error fetching doctors:", error);

    container.innerHTML = `
      <p class="text-center text-danger">
        حدث خطأ أثناء تحميل بيانات الأطباء.
      </p>
    `;
  }
};

window.renderDoctors = function (data) {
  const container = document.getElementById("doctorsContainer");
  if (!container) return;

  container.innerHTML = "";

  const doctors = data?.data || [];

  // Empty State
  if (doctors.length === 0) {
    container.innerHTML = `
      <p class="text-center w-100">
        لا يوجد مقدمو خدمة متاحون حالياً.
      </p>
    `;
    return;
  }

  doctors.forEach((doc) => {
    const imageUrl = doc.image_url || "/assets/images/clinic.webp";

    const col = document.createElement("div");
    col.className = "col-lg-6 col-md-12 mb-4";

    col.innerHTML = `
      <div class="doctor-card rounded-4 overflow-hidden bg-white shadow-sm d-flex h-100">

        <!-- Doctor Content -->
        <div class="doc-content-side p-3 d-flex flex-column justify-content-between flex-grow-1 text-end">
          <div>
            <h5 class="doctor-name fw-bold mb-2 lh-lg">
              ${doc.entity_name}
            </h5>

            <p class="specialty-text mb-1 lh-base fw-medium">
              <i class="fas fa-stethoscope ms-1"></i>
              التخصص : ${doc.specialty || "بيطري متخصص"}
            </p>

            <p class="specialty-text mb-1 lh-base fw-medium">
              <i class="fas fa-map-marker-alt ms-1"></i>
              العنوان : ${doc.address || "غير محدد"}
            </p>
          </div>

          <!-- Actions -->
          <div class="actions-section">
            <hr
              class="my-4"
              style="border-top: 1px solid var(--secondary-border); opacity: 1;"
            />

            <div class="d-flex gap-2">
              <a
                href="https://wa.me/${doc.whatsapp}"
                target="_blank"
                class="btn btn-whatsapp flex-fill rounded-pill py-2 btn-sm"
              >
                واتساب <i class="fab fa-whatsapp ms-1"></i>
              </a>

              <a
                href="tel:${doc.phone}"
                class="btn btn-call flex-fill rounded-pill py-2 btn-sm"
              >
                اتصال <i class="fas fa-phone-alt ms-1"></i>
              </a>
            </div>
          </div>
        </div>

        <!-- Doctor Image -->
        <div class="doc-img-side">
          <img
            src="${imageUrl}"
            alt="${doc.entity_name}"
            onerror="this.src='./assets/images/doctor-placeholder.png'"
          />
        </div>
      </div>
    `;

    container.appendChild(col);
  });
};
