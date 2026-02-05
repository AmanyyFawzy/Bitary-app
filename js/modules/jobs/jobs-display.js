// display featured jobs
function renderFeaturedJobs(jobs, container) {
  if (!container) return;
  
  const colors = ["bg-dark-green", "bg-teal-dark", "bg-sand"];

  if (!jobs || jobs.length === 0) {
    container.innerHTML =
      '<div class="col-12 text-center text-muted">لا توجد وظائف حديثة</div>';
    return;
  }

  container.innerHTML = jobs
    .map((job, index) => generateFeaturedJobCard(job, colors[index % 3]))
    .join("");
}

// display all jobs
function renderAllJobs(jobs, container) {
  if (!container) return;
  
  if (!jobs || jobs.length === 0) {
    container.innerHTML =
      '<div class="col-12 text-color fw-bold text-center py-5">لا توجد وظائف متاحة حالياً</div>';
    return;
  }

  container.innerHTML = jobs
    .map((job) => generateJobCard(job))
    .join("");
}
// Featured Job Card
function generateFeaturedJobCard(job, colorClass) {
  return `
    <div class="col-md-4 mb-4">
      <div class="card featured-job-card h-100 border-0 shadow-sm text-center p-0 overflow-hidden" 
           style="cursor: pointer;" onclick="viewJobDetails('${job.id}')">
        <div class="card-header-img ${colorClass}">
          <img src="${job.image || "https://via.placeholder.com/80"}" 
               class="" alt="${job.title_ar}">
        </div>
        <div class="card-body text-end">
          <h5 class="fw-bold mb-1">${job.title_ar}</h5>
          <p class="text-color fw-medium mb-0">${job.specialization ? job.specialization.name_ar : ""}</p>
        </div>
      </div>
    </div>
  `;
}

// Job Card
function generateJobCard(job) {
  const jobType = job.job_type === "full_time" ? "دوام كامل" : "دوام جزئي";
  
  return `
    <div class="col-md-6 col-lg-4 mb-4">
      <div class="card job-card-standard h-100 border-0 shadow-sm d-flex flex-column" 
           style="overflow: hidden; border-radius: 20px;">
        <div class="p-4 flex-grow-1">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div class="ms-3">
              <h6 class="fw-bold mb-0">${job.title_ar}</h6>
              <p class="text-color small mb-0">${job.provider ? job.provider.name : ""}</p>
            </div>
            <img src="${job.image || "https://via.placeholder.com/50"}" 
                 class="rounded-3 shadow-sm" alt="${job.title_ar}">
          </div>
          
          <p class="text-color mt-2 fw-medium mb-3">
            نبحث عن ${job.description_ar ? job.description_ar.substring(0, 45) + "...." : ""}
          </p>

          <div class="small mb-2">
            <div class="mb-1">
              <i class="fas fa-briefcase text-color ms-1"></i>
              <span class="text-color fw-medium">${jobType}</span>
            </div>
            <div class="mb-1">
              <i class="fas fa-map-marker-alt text-color ms-1"></i>
              <span class="text-color fw-medium">الموقع: ${job.city ? job.city.name : "غير محدد"}</span>
            </div>
          </div>
        </div>
        
        <div class="card-footer-bg py-3 d-flex justify-content-center mt-auto">
          <button type="button" onclick="viewJobDetails('${job.id}')" 
                  class="btn apply-button text-light py-2 fw-bold shadow-sm">
            قدم الآن
          </button>
        </div>
      </div>
    </div>
  `;
}

// functions --> globally
window.renderFeaturedJobs = renderFeaturedJobs;
window.renderAllJobs = renderAllJobs;