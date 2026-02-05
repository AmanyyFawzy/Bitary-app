window.welcomeUser = function () {
  // fetch user data from localStorage
  const savedData = localStorage.getItem("userData");

  if (savedData) {
    const user = JSON.parse(savedData);

    // name +family_name
    const fullName = `${user.name || ""} ${user.family_name || ""}`.trim();

    // 3. render name in sidebar
    const nameDisplay = document.getElementById("userNameDisplay");
    if (nameDisplay && fullName) {
      nameDisplay.innerText = `مرحبا! ${fullName} 👋`;
    }

    // 4. avatar based on name
    const avatarImg = document.getElementById("userAvatar");
    if (avatarImg && fullName) {
      const avatarName = fullName.replace(/\s+/g, "+");
      avatarImg.src = `https://ui-avatars.com/api/?name=${avatarName}&background=6FA59E&color=fff`;
    }
  }
};
