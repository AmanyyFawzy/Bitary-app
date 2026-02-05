window.initJobsPage = async function () {
  const jobsListContainer = document.getElementById("jobs-list");
  const featuredJobsContainer = document.getElementById("featured-jobs");

  // loading jobs
  showJobsLoading();

  try {
    const data = await fetchJobsData();
    
    storeJobsData(data.jobs);
    
    setupFiltersUI(data.specializations, data.cities);
    
    // display featured jobs
    const featuredJobs = getFeaturedJobs(data.jobs);
    renderFeaturedJobs(featuredJobs, featuredJobsContainer);
    
    // display jobs
    renderAllJobs(data.jobs, jobsListContainer);
    
  } catch (error) {
    console.error("Error initializing jobs page:", error);
    showJobsError("حدث خطأ في تحميل الوظائف. يرجى المحاولة مرة أخرى.");
  }
};

// display job details
window.viewJobDetails = function (jobId) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  localStorage.setItem("selectedJobId", jobId);

  // route -> job details
  if (typeof window.route === "function") {
    window.route("job-details.html");
  } else {
    console.error("دالة route غير معرفة");
  }
};