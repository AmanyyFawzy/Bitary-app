window.applyJobsFilter = function () {
  const locationId = document.getElementById("filter-location").value;
  const specId = document.getElementById("filter-specialty").value;
  const jobType = document.getElementById("filter-type").value;
  const dateRange = document.getElementById("filter-date").value;

  let filtered = window.allJobsData;

  // filter location
  if (locationId) {
    filtered = filtered.filter((job) => job.city && job.city.id == locationId);
  }

  // filter "التخصصات"
  if (specId) {
    filtered = filtered.filter(
      (job) => job.specialization && job.specialization.id == specId,
    );
  }

  // filter jobType
  if (jobType) {
    filtered = filtered.filter((job) => job.job_type === jobType);
  }

  // filter date
  if (dateRange) {
    filtered = filterByDateRange(filtered, dateRange);
  }

  // display data filtering
  renderAllJobs(filtered, document.getElementById("jobs-list"));
};

function filterByDateRange(jobs, dateRange) {
  const now = new Date();
  
  return jobs.filter((job) => {
    const pubDate = new Date(job.published_at);
    const diffTime = Math.abs(now - pubDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    switch (dateRange) {
      case "today": return diffDays <= 1;
      case "3days": return diffDays <= 3;
      case "week": return diffDays <= 7;
      case "month": return diffDays <= 30;
      default: return true;
    }
  });
}

// get all specializations jobs from api
function populateSpecsFilter(specs) {
  const specSelect = document.getElementById("filter-specialty");
  if (!specSelect) return;
  
  specSelect.innerHTML = '<option value="">الكل</option>';
  specs.forEach((spec) => {
    specSelect.innerHTML += `<option value="${spec.id}">${spec.name_ar}</option>`;
  });
}

// get all cities from api
function populateCitiesFilter(cities) {
  const citySelect = document.getElementById("filter-location");
  if (!citySelect) return;
  
  citySelect.innerHTML = '<option value="">الكل</option>';
  cities.forEach((city) => {
    citySelect.innerHTML += `<option value="${city.id}">${city.name}</option>`;
  });
}

// functions --> globally
window.populateSpecsFilter = populateSpecsFilter;
window.populateCitiesFilter = populateCitiesFilter;
window.filterByDateRange = filterByDateRange;