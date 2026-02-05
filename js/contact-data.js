window.initContactForm = function () {
  console.log("Contact Form Logic Triggered!");
  const sendBtn = document.querySelector(".done");
  if (!sendBtn) return;

  const newBtn = sendBtn.cloneNode(true);
  sendBtn.parentNode.replaceChild(newBtn, sendBtn);

  newBtn.addEventListener("click", async function (e) {
    e.preventDefault();
    const name = document.getElementById("contactName")?.value.trim();
    const email = document.getElementById("contactEmail")?.value.trim();
    const message = document.getElementById("contactMessage")?.value.trim();

    if (!name || !email || !message) {
      alert("يرجى ملء جميع الحقول");
      return;
    }

    newBtn.disabled = true;
    newBtn.innerText = "جاري الإرسال...";

    try {
      const response = await fetch("https://vet-icon.com/api/v1/contact-us", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });
      const result = await response.json();
      if (response.ok || result.status === "success") {
        alert("تم الإرسال بنجاح!");
        document.getElementById("contactName").value = "";
        document.getElementById("contactEmail").value = "";
        document.getElementById("contactMessage").value = "";
      } else {
        alert("فشل الإرسال: " + (result.message || "خطأ"));
      }
    } catch (error) {
      alert("حدث خطأ في الاتصال");
    } finally {
      newBtn.disabled = false;
      newBtn.innerText = "ارسال";
    }
  });
};

window.fetchMyMessages = async function () {
  const container = document.getElementById("messages-container");
  const token = localStorage.getItem("userToken");
  const apiUrl = "https://vet-icon.com/api/v1/contact-us/my-messages";

  if (!container) return;

  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    const result = await response.json();

    if (result.status === "success" && result.data.length > 0) {
      container.innerHTML = ""; 

      result.data.forEach((msg) => {
        const msgCard = `
            <div class="message-wrapper mb-4">
                <div class="single-msg-card shadow-sm p-4">
                    <div class="data-row mb-3">
                        <span class="label-text">
                            <i class="fas fa-comment-dots"></i> محتوى الرسالة
                        </span>
                        <div class="content-bubble text-truncate-2">
                            ${msg.message}
                        </div>
                    </div>

                    <div class="text-start">
                        <button onclick="viewMessageDetails(${msg.id})" class="btn" 
                                style="background: var(--button-muted-color); color: var(--secondary-color); border-radius: 12px;">
                            عرض التفاصيل كاملة <i class="fas fa-arrow-left me-1"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += msgCard;
      });
    } else {
      container.innerHTML = `
        <div class="admin-placeholder">
            <i class="fas fa-comment-slash fa-3x mb-3 d-block opacity-50"></i>
            <p>لا توجد رسائل سابقة في سجلّك.</p>
        </div>`;
    }
  } catch (error) {
    console.error("Error:", error);
    container.innerHTML = `<div class="alert alert-danger text-center rounded-4">عذراً، حدث خطأ أثناء تحميل الرسائل.</div>`;
  }
};

window.fetchSingleMessage = async function (id) {
    const container = document.getElementById("single-message-container");
    const token = localStorage.getItem("userToken");
    const apiUrl = `https://vet-icon.com/api/v1/contact-us/${id}`;

    if (!container) return;

    try {
        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
        });

        const result = await response.json();

        if (result.status === "success" && result.data) {
            const msg = result.data;
            
            const statusLabels = {
                'new': 'رسالة جديدة',
                'read': 'تمت القراءة',
                'replied': 'تم الرد'
            };

            container.innerHTML = `
                <div class="message-wrapper">
                    <div class="single-msg-card">
                        <div class="msg-header-gradient d-flex justify-content-between align-items-center">
                          <div>
                            <h3 class="fw-bold mb-1 text-dark">${msg.name}</h3>
                            <p class="mb-0 text-muted fw-medium">${msg.email}</p>
                          </div>
                          <span class="rounded-3 bg-white bg-opacity-50 shadow-sm text-dark px-3 py-1">
                             ${statusLabels[msg.status] || msg.status}
                          </span>
                        </div>

                        <div class="msg-body">
                            <div class="data-row">
                                <span class="label-text"><i class="fas fa-calendar-alt"></i> تاريخ الإرسال</span>
                                <span class="value-text">${msg.created_at}</span>
                            </div>

                            <div class="data-row">
                                <span class="label-text"><i class="fas fa-comment-dots"></i> نص الرسالة</span>
                                <div class="content-bubble">
                                    ${msg.message}
                                </div>
                            </div>

                            ${msg.admin_reply ? `
                                <div class="admin-response-box">
                                    <div class="label-text" style="color: var(--secondary-color)">
                                        <i class="fas fa-reply-all"></i> رد الإدارة الرسمي
                                    </div>
                                    <p class="value-text mb-2">${msg.admin_reply}</p>
                                    <div class="text-start opacity-50 small">
                                        ${msg.replied_at}
                                    </div>
                                </div>
                            ` : `
                                <div class="admin-placeholder">
                                    <i class="fas fa-clock fa-2x mb-2 d-block"></i>
                                    رسالتك وصلت إلينا وهي بانتظار المراجعة حالياً
                                </div>
                            `}
                        </div>

                        <div class="meta-footer">
                            <span class="small" style="color: var(--description-paragraph)">
                                آخر تحديث: ${msg.updated_at}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error("Error:", error);
        container.innerHTML = `<div class="alert alert-danger rounded-4">فشل الاتصال بالخادم، يرجى المحاولة مرة أخرى.</div>`;
    }
};

window.viewMessageDetails = function (id) {
  localStorage.setItem("viewMsgId", id);
  route("message-details.html");
};
