window.allJobsData = [];

async function fetchJobsData() {
  try {
    const userToken = localStorage.getItem("userToken");
    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${userToken}`,
    };

    const [jobsRes, specsRes, citiesRes] = await Promise.all([
      fetch("https://vet-icon.com/api/v1/jobs", { headers }),
      fetch("https://vet-icon.com/api/v1/job-specializations", { headers }),
      fetch("https://vet-icon.com/api/v1/cities", { headers }),
    ]);

    const jobsData = await jobsRes.json();
    const specsData = await specsRes.json();
    const citiesData = await citiesRes.json();

    return {
      jobs: jobsData.status === "success" ? jobsData.data : [],
      specializations: specsData.status === "success" ? specsData.data : [],
      cities: citiesData.status === "success" ? citiesData.data : [],
    };
  } catch (error) {
    console.error("Error fetching jobs data:", error);
    return { jobs: [], specializations: [], cities: [] };
  }
}

// stored data
function storeJobsData(jobs) {
  window.allJobsData = jobs;
}

// featured jobs (3jobs)
function getFeaturedJobs(jobs) {
  return jobs.slice(0, 3);
}

// function-->globally
window.fetchJobsData = fetchJobsData;
window.storeJobsData = storeJobsData;
window.getFeaturedJobs = getFeaturedJobs;