document.addEventListener("click", function (e) {
  if (e.target && e.target.id === "confirmLogout") {

    // 1. clear user data
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    sessionStorage.removeItem("justLoggedIn");

    // 2. close modal
    const modalElement = document.getElementById("dynamicModal");
    if (modalElement) {
      const modalInstance = bootstrap.Modal.getInstance(modalElement);
      if (modalInstance) {
        modalInstance.hide();
      }
    }

    // 3. navigate to login
    window.location.href = "./Pages/auth/login.html";
  }
});