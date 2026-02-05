// modal.js
window.openModal = async function(fileName, modalId = "dynamicModal") {
  const filePath = `./Pages/${fileName}`;

  try {
    // جلب الـ HTML للمودال
    const response = await fetch(filePath);
    const html = await response.text();

    // إزالة أي مودال سابق بنفس الـ id
    const oldModal = document.getElementById(modalId);
    if (oldModal) {
      const modalInstance = bootstrap.Modal.getInstance(oldModal);
      if (modalInstance) modalInstance.dispose();
      oldModal.remove();
    }

    // إضافة المودال الجديد للجسم
    document.body.insertAdjacentHTML("beforeend", html);
    const newModalElement = document.getElementById(modalId);

    if (!newModalElement) {
      throw new Error(`لم يتم العثور على المودال : ${modalId}`);
    }

    const newModal = new bootstrap.Modal(newModalElement);

    // تنظيف المودال عند إغلاقه
    newModalElement.addEventListener('hidden.bs.modal', function () {
      setTimeout(() => {
        if (newModalElement.parentNode) {
          const modalInstance = bootstrap.Modal.getInstance(newModalElement);
          if (modalInstance) modalInstance.dispose();
          newModalElement.remove();
        }
      }, 300);
    });

    newModal.show();

    // === تهيئة الفورم داخل المودال ===
    const form = newModalElement.querySelector('#providerRequestForm');
    if (form) {

      // Preview للصور عند الاختيار
      form.querySelectorAll('.preview-input').forEach(input => {
        input.addEventListener('change', function () {
          const file = this.files[0];
          const imgPreview = this.closest('.col-md-4').querySelector('.img-preview');
          if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
              imgPreview.src = e.target.result;
              imgPreview.classList.remove('d-none');
            };
            reader.readAsDataURL(file);
          }
        });
      });

      // إرسال الفورم
      form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const formData = new FormData(form); // يجمع كل الحقول + الصور

        try {
          const response = await fetch('https://vet-icon.com/api/v1/provider-request', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`
              // لا تحدد Content-Type عند استخدام FormData
            },
            body: formData
          });

          const result = await response.json();

          if (response.ok) {
            alert('تم إرسال الطلب بنجاح!');
            form.reset();
            form.querySelectorAll('.img-preview').forEach(img => {
              img.src = '';
              img.classList.add('d-none');
            });
            newModal.hide();
          } else {
            alert(result.message || 'حدث خطأ أثناء إرسال الطلب');
          }

        } catch (err) {
          console.error('Error submitting form:', err);
          alert('حدث خطأ أثناء إرسال الطلب');
        }
      });
    }

    return newModal;

  } catch (err) {
    showModalError(err.message);
  }
};

// إغلاق المودال يدوياً
window.closeModal = function(modalId = "dynamicModal") {
  const modalElement = document.getElementById(modalId);
  if (modalElement) {
    const modalInstance = bootstrap.Modal.getInstance(modalElement);
    if (modalInstance) {
      modalInstance.hide();
    }
  }
};

// عرض خطأ عند فشل تحميل المودال
function showModalError(message) {
  const errorModalHTML = `
    <div class="modal fade" id="errorModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-0">
            <h5 class="modal-title text-danger">
              <i class="fas fa-exclamation-circle me-2"></i>
              خطأ في تحميل النافذة
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p class="mb-0">${message}</p>
          </div>
          <div class="modal-footer border-0">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", errorModalHTML);
  const errorModal = new bootstrap.Modal(document.getElementById('errorModal'));
  errorModal.show();
}

// window.closeModal = function(modalId = "dynamicModal") {
//   const modalElement = document.getElementById(modalId);
//   if (modalElement) {
//     const modalInstance = bootstrap.Modal.getInstance(modalElement);
//     if (modalInstance) {
//       modalInstance.hide();
//     }
//   }
// };

// function showModalError(message) {
//   const errorModalHTML = `
//     <div class="modal fade" id="errorModal" tabindex="-1" aria-hidden="true">
//       <div class="modal-dialog modal-dialog-centered">
//         <div class="modal-content">
//           <div class="modal-header border-0">
//             <h5 class="modal-title text-danger">
//               <i class="fas fa-exclamation-circle me-2"></i>
//               خطأ في تحميل النافذة
//             </h5>
//             <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
//           </div>
//           <div class="modal-body">
//             <p class="mb-0">${message}</p>
//           </div>
//           <div class="modal-footer border-0">
//             <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">إغلاق</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   `;

//   document.body.insertAdjacentHTML("beforeend", errorModalHTML);
//   const errorModal = new bootstrap.Modal(document.getElementById('errorModal'));
//   errorModal.show();
// }