function showJobsError(message) {
  const jobsListContainer = document.getElementById("jobs-list");
  if (jobsListContainer) {
    jobsListContainer.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-triangle me-2"></i>
          ${message}
        </div>
      </div>
    `;
  }
}

function showJobsLoading() {
  const jobsListContainer = document.getElementById("jobs-list");
  if (jobsListContainer) {
    jobsListContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-teal" role="status">
          <span class="visually-hidden">جاري التحميل...</span>
        </div>
        <p class="mt-2 text-muted">جاري تحميل الوظائف...</p>
      </div>
    `;
  }
}
function setupFiltersUI(specializations, cities) {
  const typeSelect = document.getElementById("filter-type");
  if (typeSelect) {
    typeSelect.innerHTML = `
      <option value="">الكل</option>
      <option value="full_time">دوام كامل</option>
      <option value="part_time">دوام جزئي</option>
    `;
  }

  const dateSelect = document.getElementById("filter-date");
  if (dateSelect) {
    dateSelect.innerHTML = `
      <option value="">الكل</option>
      <option value="today">اليوم</option>
      <option value="3days">آخر 3 أيام</option>
      <option value="week">آخر أسبوع</option>
      <option value="month">آخر شهر</option>
    `;
  }

  populateSpecsFilter(specializations);
  populateCitiesFilter(cities);
}

// functions --> globally
window.showJobsError = showJobsError;
window.showJobsLoading = showJobsLoading;
window.setupFiltersUI = setupFiltersUI;