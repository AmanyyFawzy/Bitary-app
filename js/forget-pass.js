document.addEventListener("DOMContentLoaded", function () {
  const forgetForm = document.getElementById("forgetPass");
  const submitBtn = document.getElementById("submitBtn");
  const errorDiv = document.getElementById("forgetError");

  if (forgetForm) {
    forgetForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (errorDiv) {
        errorDiv.classList.add("d-none");
        errorDiv.innerHTML = "";
      }

      const email = document.getElementById("emailInput").value.trim();

      // email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        showError("يرجى إدخال بريد إلكتروني صحيح");
        return;
      }

      const apiUrl = "https://vet-icon.com/api/v1/user/password/forgot";

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        جاري الإرسال...
      `;

      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ email: email }),
        });
        if (response.ok) {
          localStorage.setItem("userEmailForReset", email);
          setTimeout(() => {
            window.location.href = "./reset-pass.html";
          }, 1500);
        } else {
          showError(result.message || "حدث خطأ، يرجى المحاولة مرة أخرى.");
        }
      } catch (error) {
        showError("خطأ في الاتصال. يرجى التحقق من اتصال الإنترنت.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

});
