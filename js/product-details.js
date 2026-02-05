async function translateToArabic(text) {
  if (!text || text.trim() === "") return "";
  if (/[\u0600-\u06FF]/.test(text)) return text;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    const result = await response.json();
    return result[0].map((item) => item[0]).join("");
  } catch (error) {
    console.error("Translation Error:", error);
    return text;
  }
}

window.initProductDetailsPage = async function () {
  const currentLang = localStorage.getItem("userLanguage") || "ar";
  const baseUrl = "https://vet-icon.com";
  const productId = localStorage.getItem("selectedProductId");
  const container = document.getElementById("productDetailContent");

  if (!productId || !container) return;

  container.innerHTML = `
    <div class="text-center w-100 py-5">
      <div class="spinner-border text-success"></div>
      <p class="mt-2 text-success">جاري تحميل وتجهيز البيانات...</p>
    </div>
  `;

  try {
    const response = await fetch(`${baseUrl}/api/v1/products/${productId}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    });

    const result = await response.json();

    if (result.status === "success") {
      let product = result.data;

      if (currentLang === "ar") {
        const translatedData = await Promise.all([
          translateToArabic(product.description),
          translateToArabic(product.title),
          translateToArabic(product.return_policy),
          translateToArabic(product.exchange_policy),
          translateToArabic(product.product_type),
          translateToArabic(product.manufacturer),
          translateToArabic(product.seller?.description),
          translateToArabic(product.seller?.name),
        ]);

        product.description = translatedData[0];
        product.title = translatedData[1];
        product.return_policy = translatedData[2];
        product.exchange_policy = translatedData[3];
        product.product_type = translatedData[4];
        product.manufacturer = translatedData[5];
        
        if (product.seller) {
          product.seller.description = translatedData[6];
          product.seller.name = translatedData[7];
        }
      } else {
        product.name_ar = product.name_en || product.name_ar;
        if (product.category) product.category.name_ar = product.category.name_en;
        if (product.animals) {
            product.animals.forEach(a => a.name_ar = a.name_en);
        }
      }

      renderProductDetails(product, baseUrl);
    }
  } catch (error) {
    console.error("Error loading product details:", error);
    container.innerHTML = `<p class="text-center text-danger">حدث خطأ في تحميل البيانات.</p>`;
  }
};

function renderProductDetails(product, baseUrl) {
  const container = document.getElementById("productDetailContent");
  if (!container) return;

  const fullImageUrl = product.image_url ? baseUrl + product.image_url : "./assets/images/placeholder.webp";

  const targetAnimals = product.animals?.length
    ? product.animals.map((a) => a.name_ar).join(" ، ")
    : "غير محدد";

  container.innerHTML = `
    <div class="row g-0">
      <div class="col-md-6 p-4 bg-white d-none d-md-flex flex-column align-items-center">
        <div class="main-img-holder mb-3 w-100 text-center rounded-4">
          <img src="${fullImageUrl}" class="img-fluid rounded-4">
        </div>
        <div class="thumb-list d-flex gap-2 w-100">
          <img src="${fullImageUrl}" class="rounded-3 border p-1" style="width: 70px; height: 70px; cursor: pointer; border-width: 2px !important;">
        </div>
      </div>

      <div class="col-md-6 p-4 p-lg-5">
        <div class="d-flex justify-content-between mb-3">
          <div class="d-flex gap-2">
            <span class="badge rounded-pill category px-3 py-2 fw-medium">
              ${product.category?.name_ar || "منتج عام"}
            </span>
            <span class="badge rounded-pill category px-3 py-2 fw-medium">
              <i class="fas fa-check-circle ms-1"></i>
              متوفر <span class="me-2">${product.quantity}</span>
            </span>
          </div>
        </div>

        <h1 class="fw-bold h2 mb-2 text-dark">${product.name_ar}</h1>
        <p class="text-muted fw-medium mb-4">${product.title || ""}</p>

        <div class="price-container mb-4 p-3 rounded-4">
          <div class="d-flex align-items-baseline gap-3">
            <h2 class="text-success fw-bold m-0">${product.price} <small class="fw-medium">جنية</small></h2>
            ${product.discount_percentage > 0 ? `
              <span class="text-success text-decoration-line-through">
                ${(parseFloat(product.price) / (1 - product.discount_percentage / 100)).toFixed(0)} جنيه
              </span>` : "" }
          </div>
          ${product.discount_percentage > 0 ? `<span class="badge bg-danger rounded-pill mt-2">خصم ${parseInt(product.discount_percentage)}%</span>` : "" }
        </div>

        <div class="seller-contact p-3 border rounded-4 mb-4 d-flex justify-content-between shadow-sm">
          <div class="d-flex align-items-center">
            <div class="icon-circle text-white rounded-4 ms-3 d-flex align-items-center justify-content-center">
              <i class="fa-solid fa-phone"></i>
            </div>
            <div>
              <span class="d-block text-success">اتصل بالبائع</span>
              <span class="fw-medium fs-5">${product.seller?.phone || "01001234567"}</span>
            </div>
          </div>
          <p class="available px-2 py-1 rounded-4">${product.seller?.availability || "24/7"}</p>
        </div>
      </div>
    </div>

    <div class="mt-5">
      <ul class="nav nav-tabs gap-2 justify-content-center border-0" id="detailTabs">
        <li class="nav-item"><button class="nav-link active fw-bold px-4 py-3" data-tab="desc">الوصف</button></li>
        <li class="nav-item"><button class="nav-link fw-bold px-4 py-3" data-tab="specs">تفاصيل المنتج</button></li>
        <li class="nav-item"><button class="nav-link fw-bold px-4 py-3" data-tab="shipping">الشحن والاسترجاع</button></li>
        <li class="nav-item"><button class="nav-link fw-bold px-4 py-3" data-tab="seller">البائع</button></li>
      </ul>

      <div class="tab-content bg-white p-4 p-lg-5 rounded-4 shadow-sm border m-3">
        <div id="tab-desc" class="tab-pane-custom active">
          <h5 class="fw-bold mb-4 text-success">وصف المنتج</h5>
          <div class="lh-lg text-success fw-medium">${product.description}</div>
        </div>

        <div id="tab-specs" class="tab-pane-custom d-none">
          <div class="specs-container fs-6 fw-medium text-success">
            ${renderSpecRow("الوزن", product.weight)}
            ${renderSpecRow("الأبعاد", product.dimensions)}
            ${renderSpecRow("الأنواع المستهدفة", targetAnimals, true)}
            ${renderSpecRow("نوع المنتج", product.product_type)}
            ${renderSpecRow("الشركة المصنعة", product.manufacturer)}
          </div>
        </div>

        <div id="tab-shipping" class="tab-pane-custom d-none">
          <h6 class="fw-bold text-success mb-3">سياسة الاسترجاع:</h6>
          <p class="text-success fw-medium mb-4">${product.return_policy}</p>
          <h6 class="fw-bold text-success mb-3">سياسة الاستبدال:</h6>
          <p class="text-success fw-medium">${product.exchange_policy}</p>
        </div>

        <div id="tab-seller" class="tab-pane-custom d-none">
          <div class="d-flex align-items-center gap-4">
            <img src="${baseUrl + product.seller?.image_url}" class="rounded-circle border p-1" style="width: 80px; height: 80px; object-fit: cover;">
            <div>
              <h5 class="fw-bold text-success mb-3">${product.seller?.name || ""}</h5>
              <p class="text-success fw-medium mb-2">${product.seller?.description || ""}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  bindTabEvents();
}

function renderSpecRow(label, value, highlight = false) {
  return `
    <div class="spec-row d-flex justify-content-between py-3 border-bottom">
      <span class="text-muted">${label}</span>
      <span class="fw-bold ${highlight ? "text-success" : ""}">
        ${value || "---"}
      </span>
    </div>
  `;
}

function bindTabEvents() {
  const buttons = document.querySelectorAll("#detailTabs .nav-link");
  buttons.forEach((btn) => {
    btn.onclick = () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.remove("active", "border-bottom", "border-success", "border-0"));
      btn.classList.add("active", "border-bottom", "border-success", "border-0");
      document.querySelectorAll(".tab-pane-custom").forEach((pane) => pane.classList.add("d-none"));
      const targetPane = document.getElementById(`tab-${target}`);
      if (targetPane) targetPane.classList.remove("d-none");
    };
  });
}
