if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', checkAuthentication);
} else {
  setTimeout(checkAuthentication, 50);
}

function checkAuthentication() {  
  const path = window.location.pathname;
  const pageName = path.split('/').pop();
  
  const isAuthPage = pageName === 'login.html' || 
                     pageName === 'register.html' || 
                     pageName === 'reset-pass.html' ||
                     path.includes('/Pages/auth/');
    
  if (isAuthPage) {
    return;
  }
  
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const rememberMe = localStorage.getItem("rememberMe") === 'true';
  
  
  if (rememberMe && isLoggedIn === "true") {
    return;
  }
  
  if (!sessionStorage.getItem("justLoggedIn")) {
    localStorage.removeItem("isLoggedIn");
  }
  
  if (isLoggedIn !== "true") {
    setTimeout(() => {
      window.location.href = "./Pages/auth/login.html";
    }, 100);
  }
}

window.loginUser = function(rememberMe = false) {
  localStorage.setItem("rememberMe", rememberMe);
  
  if (rememberMe) {
    localStorage.setItem("isLoggedIn", "true");
  } else {
    sessionStorage.setItem("justLoggedIn", "true");
    localStorage.setItem("isLoggedIn", "true");
  }
};