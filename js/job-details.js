// get all details about this job
window.initJobDetailsPage = async function () {
  const jobId = localStorage.getItem("selectedJobId");
  const userToken = localStorage.getItem("userToken");

  if (!jobId) return;

  try {
    const response = await fetch(`https://vet-icon.com/api/v1/jobs/${jobId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
        Accept: "application/json",
      },
    });
    const result = await response.json();

    if (result.status === "success") {
      const job = result.data;

      document.getElementById("job-img").src = job.image;
      document.getElementById("job-title").innerText = job.title_ar;
      document.getElementById("job-location").innerText = job.city.name;
      document.getElementById("job-type").innerText =
        job.job_type === "full_time" ? "دوام كامل" : "دوام جزئي";
      document.getElementById("job-date").innerText = new Date(
        job.created_at
      ).toLocaleDateString("ar-EG");
      document.getElementById("job-description").innerText =
        job.description_ar;

      const formatToList = (text, elementId) => {
        const container = document.getElementById(elementId);
        const items = text.split(/[،.\n]/).filter((item) => item.trim() !== "");
        container.innerHTML = items
          .map((item) => `<li class="lists">${item.trim()}</li>`)
          .join("");
      };

      formatToList(job.responsibilities_ar, "job-responsibilities");
      formatToList(job.qualifications_ar, "job-qualifications");
    }
  } catch (error) {
    console.error("Error loading job details:", error);
  }
};
// job Applications
document.addEventListener("submit", async function (e) {
  if (e.target.id !== "job-apply-form") return;
  e.preventDefault();
  const jobId = localStorage.getItem("selectedJobId");
  const userToken = localStorage.getItem("userToken");

  const form = e.target;
  const formData = new FormData(form);

  try {
    const response = await fetch(
      `http://vet-icon.com/api/v1/jobs/${jobId}/apply`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userToken}`,
          Accept: "application/json",
        },
        body: formData,
      }
    );

    const result = await response.json();

    if (response.ok) {
      showToast("تم إرسال الطلب بنجاح ✅");
      form.reset();
    } else {
      showToast(result.message || "حدث خطأ أثناء التقديم","warning");
    }
  } catch (error) {
    console.error(error);
    showToast("فشل الاتصال بالسيرفر","error");
  }
});

