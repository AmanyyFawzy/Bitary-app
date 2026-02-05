document.addEventListener("DOMContentLoaded", function () {
  const resetForm = document.getElementById("resetPasswordForm");
  const submitBtn = document.getElementById("submitBtn");

  if (resetForm) {
    resetForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // 1. get data from form
      const password = document.getElementById("newPass").value;
      const password_confirmation = document.getElementById("confirmPass").value;

      // 2. get data from previous data
      const email = localStorage.getItem("userEmailForReset");

      if (password !== password_confirmation) {
        alert("كلمات المرور غير متطابقة!");
        return;
      }

      if (!email) {
        window.location.href = "./reset-password.html";
        return;
      }
      const bodyData = {
        email: email,
        password: password,
        password_confirmation: password_confirmation,
      };

      submitBtn.disabled = true;
      submitBtn.innerText = "جاري المعالجة...";

      try {
        const response = await fetch(
          "https://vet-icon.com/api/v1/user/password/reset",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(bodyData),
          },
        );

        const result = await response.json();

        if (response.ok) {
          alert("تم إعادة تعيين كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.");

          localStorage.removeItem("userEmailForReset");
          localStorage.removeItem("userOtpCode");

          window.location.href = "./login.html";
        } else {
          alert(result.message || "فشل إعادة تعيين كلمة المرور.");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("خطأ في الاتصال. يرجى المحاولة مرة أخرى.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "إرسال";
      }
    });
  }
});