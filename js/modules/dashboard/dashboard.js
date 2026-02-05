import { services } from "./services.js";
import { ui } from "./ui.js";
import { navigation } from "./navigation.js";
import { utils } from "./utils.js";

window.app = {
  services,
  ui,
  navigation,
  utils,

  getAnimalTypes: async function () {
    try {
      ui.showLoading("animalTypesContainer");
      const animals = await services.getAnimalTypes();
      ui.renderAnimalTypes(animals);
    } catch (err) {
      console.error("Error fetching animal types:", err);
      ui.showError("animalTypesContainer", "فشل في تحميل أنواع الحيوانات");
    }
  },

  fetchStoreCategories: async function () {
    try {
      const categories = await services.fetchStoreCategories();
      ui.renderStoreCategories(categories);
    } catch (err) {
      console.error("Error fetching categories:", err);
      ui.showError("storeCategoriesContainer", "فشل في تحميل المنتجات");
    }
  },

  initProviderForm: function () {
    const form = document.getElementById("providerRequestForm");
    if (!form) return;

    form.querySelectorAll(".preview-input").forEach((input) => {
      input.addEventListener("change", function () {
        const file = this.files[0];
        const previewImg = this.closest("div").querySelector(".img-preview");

        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewImg.classList.remove("d-none");
          };
          reader.readAsDataURL(file);
        }
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let isValid = true;
      const requiredInputs = form.querySelectorAll("[required]");

      requiredInputs.forEach((input) => {
        const errorMsg = input.parentElement.querySelector(".error-text");
        if (!input.value.trim()) {
          isValid = false;
          input.classList.add("is-invalid");
          if (errorMsg) errorMsg.style.display = "block";
        } else {
          input.classList.remove("is-invalid");
          if (errorMsg) errorMsg.style.display = "none";
        }
      });

      if (!isValid) return;

      const formData = new FormData(form);
      const submitBtn = form.querySelector('button[type="submit"]');

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML =
          '<span class="spinner-border spinner-border-sm"></span> جاري الإرسال...';

        const response = await fetch(
          "http://vet-icon.com/api/v1/provider-request",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
              Accept: "application/json",
            },
            body: formData,
          }
        );

        if (response.ok) {
          alert("تم إرسال طلب الانضمام بنجاح!");
          bootstrap.Modal.getInstance(
            document.getElementById("dynamicModal")
          ).hide();
        } else {
          const err = await response.json();
          alert("خطأ: " + (err.message || "فشل في إرسال الطلب"));
        }
      } catch (error) {
        alert("حدث خطأ في الاتصال بالسيرفر.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "إرسال الطلب الآن";
      }
    });
  }
};

// load data to the first time
(async function init() {
  await window.app.getAnimalTypes();
  await window.app.fetchStoreCategories();
})();