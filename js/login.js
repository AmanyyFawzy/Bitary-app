const form = document.getElementById("loginForm");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  // get data from inputs
  const email = document.querySelector('input[type="email"]').value;
  const password = document.getElementById("passwordInput").value;
  const loginBtn = document.querySelector(".loginBtn");

  // btn disabled
  loginBtn.disabled = true;

  try {
    const response = await fetch("http://vet-icon.com/api/v1/user/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    if (result.original && result.original.status === "success") {
      // store token
      localStorage.setItem("userToken", result.original.token);

      // stored user info (later used in profile page)
      localStorage.setItem("userData", JSON.stringify(result.original.user));
      localStorage.setItem("isLoggedIn", "true");
      sessionStorage.setItem("justLoggedIn", "true");

      // route to dashboard
      showToast("تم تسجيل الدخول بنجاح", "success");

      setTimeout(() => {
        window.location.href = "../../index.html";
      }, 1500);
    } else {
      if (result.original?.message === "Unauthorized") {
        showToast("البريد الإلكتروني أو كلمة المرور غير صحيحة", "error");
      } else {
        showToast(result.original?.message || "خطأ في تسجيل الدخول", "error");
      }
    }
  } catch (error) {
    console.error("Login Error:", error);
    showToast("حدث خطأ في الاتصال بالسيرفر");
  } finally {
    loginBtn.disabled = false;
  }
});
