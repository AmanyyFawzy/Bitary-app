function getLocalizedText(item, field) {
  return item[`${field}_ar`] || item[field] || "";
}

// get stored token
function getUserToken() {
  return localStorage.getItem("userToken") || null;
}

// count of result
function updateResultsCount(count) {
  const resultsText = `عرض ${count} حلقة`;

  let resultsElement = document.getElementById("results-count");
  if (!resultsElement) {
    resultsElement = document.createElement("div");
    resultsElement.id = "results-count";
    resultsElement.className = "dark-text fw-medium mb-3";
    const episodesContainer = document.getElementById("episodes");
    episodesContainer.parentNode.insertBefore(
      resultsElement,
      episodesContainer,
    );
  }
  resultsElement.innerHTML = resultsText;
}

// play episode
function playEpisode(url) {
  if (url && url !== "#") {
    window.open(url, "_blank");
  } else {
    alert("رابط التشغيل غير متوفر");
  }
}

// functions-->globally
window.getLocalizedText = getLocalizedText;
window.getUserToken = getUserToken;
window.updateResultsCount = updateResultsCount;
window.playEpisode = playEpisode;