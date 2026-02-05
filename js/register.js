document.getElementById("registerForm").addEventListener("submit", async function (e) {
  e.preventDefault(); 

  const formData = {
    name: document.getElementById("firstName").value,
    family_name: document.getElementById("familyName").value,
    age: parseInt(document.getElementById("age").value),
    gender: document.querySelector('input[name="gender"]:checked').value,
    city_id: parseInt(document.getElementById("citySelect").value),
    address: document.getElementById("address").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    password: document.getElementById("newPass").value,
    password_confirmation: document.getElementById("confirmPass").value
  };

  if (formData.password !== formData.password_confirmation) {
    showToast("كلمات المرور غير متطابقة!", "error");
    return;
  }

  try {
    const response = await fetch("http://vet-icon.com/api/v1/user/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (response.ok) {
      showToast("تم التسجيل بنجاح!", "success");
      setTimeout(() => {
        window.location.href = "login.html";
      }, 2000);
    } else {
      let errorMsg = "حدث خطأ أثناء التسجيل.";
      if (result.errors) {
        const errorList = [];
        for (const key in result.errors) {
          const messages = result.errors[key];
          messages.forEach(msg => {
            if (msg.includes("has already been taken")) {
              errorList.push(`${key} موجود بالفعل`);
            } else if (msg.includes("must be at least")) {
              errorList.push(`${key} يجب أن تكون ${msg.match(/\d+/)[0]} أحرف على الأقل`);
            } else {
              errorList.push(msg);
            }
          });
        }
        errorMsg = "خطأ: " + errorList.join("، ");
      } else if (result.message) {
        errorMsg = "خطأ: " + result.message;
      }
      showToast(errorMsg, "error");
    }
  } catch (error) {
    console.error("Network Error:", error);
    showToast("حدث خطأ ما. يرجى التحقق من اتصالك بالإنترنت.", "error");
  }
});
