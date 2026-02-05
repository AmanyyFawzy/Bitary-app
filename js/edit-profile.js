// إظهار / إخفاء كلمة المرور
function togglePassword(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input || !icon) return;

  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";
  icon.classList.toggle("fa-eye");
  icon.classList.toggle("fa-eye-slash");
}

window.initEditProfile = function () {
  const el = {
    emailView: document.getElementById("emailView"),
    phoneView: document.getElementById("phoneView"),
    emailInp: document.getElementById("editEmail"),
    phoneInp: document.getElementById("editPhone"),
    emailGrp: document.getElementById("emailEditGroup"),
    phoneGrp: document.getElementById("phoneEditGroup"),
    toggleBtn: document.getElementById("toggleEditBtn"),
    passContainer: document.getElementById("passwordSection"),
    passTrigger: document.getElementById("passwordSectionTrigger"),
    actions: document.getElementById("actionButtons"),
    saveBtn: document.querySelector(".done"),
    cancelBtn: document.getElementById("cancelBtn")
  };

  const token = localStorage.getItem("userToken");
  const apiUrl = "https://vet-icon.com/api/v1/user/profile";

  if (!token) {
    alert("برجاء تسجيل الدخول مرة أخرى");
    return;
  }

  // عرض البيانات من localStorage
  function displayUserData() {
    const data = JSON.parse(localStorage.getItem("userData") || "{}");
    if (el.emailView) el.emailView.textContent = data.email || "غير متوفر";
    if (el.phoneView) el.phoneView.textContent = data.phone || "غير متوفر";
    if (el.emailInp) el.emailInp.value = data.email || "";
    if (el.phoneInp) el.phoneInp.value = data.phone || "";
  }

  displayUserData();

  // وضع التعديل / العرض
  function setEditMode(isEditing) {
    el.emailView?.classList.toggle("d-none", isEditing);
    el.phoneView?.classList.toggle("d-none", isEditing);
    el.emailGrp?.classList.toggle("d-none", !isEditing);
    el.phoneGrp?.classList.toggle("d-none", !isEditing);
    el.actions?.classList.toggle("d-none", !isEditing);
    el.toggleBtn?.classList.toggle("d-none", isEditing);
    el.passTrigger?.classList.toggle("d-none", !isEditing);

    if (!isEditing) {
      el.passContainer?.classList.add("d-none");
      ["old_password", "new_password", "new_password_confirmation"]
        .forEach(id => {
          const input = document.getElementById(id);
          if (input) input.value = "";
        });
    }
  }

  el.toggleBtn && (el.toggleBtn.onclick = () => setEditMode(true));
  el.cancelBtn && (el.cancelBtn.onclick = () => setEditMode(false));

  document.getElementById("showPassSection")?.addEventListener("click", e => {
    e.preventDefault();
    el.passContainer?.classList.toggle("d-none");
  });

  // حفظ التغييرات
  el.saveBtn && (el.saveBtn.onclick = async () => {
    const bodyData = {
      email: el.emailInp.value.trim(),
      phone: el.phoneInp.value.trim()
    };

    const oldPass = document.getElementById("old_password")?.value;
    const newPass = document.getElementById("new_password")?.value;
    const confirmPass = document.getElementById("new_password_confirmation")?.value;

    if (newPass) {
      if (!oldPass) return alert("أدخل كلمة المرور القديمة");
      if (newPass !== confirmPass) return alert("كلمة المرور غير متطابقة");

      bodyData.old_password = oldPass;
      bodyData.new_password = newPass;
      bodyData.new_password_confirmation = confirmPass;
    }

    el.saveBtn.disabled = true;
    el.saveBtn.textContent = "جاري الحفظ...";

    try {
      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(bodyData)
      });

      const result = await response.json();

      if (!response.ok) {
        console.error(result);
        return alert(result.message || "فشل التحديث");
      }

      // تحديث localStorage
      const oldData = JSON.parse(localStorage.getItem("userData") || "{}");
      localStorage.setItem(
        "userData",
        JSON.stringify({ ...oldData, ...bodyData })
      );

      alert("تم تحديث البيانات بنجاح");
      setEditMode(false);
      displayUserData();

    } catch (err) {
      console.error(err);
      alert("خطأ في الاتصال بالسيرفر");
    } finally {
      el.saveBtn.disabled = false;
      el.saveBtn.textContent = "حفظ التغييرات";
    }
  });
};
