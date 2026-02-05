window.showToast = function (message, type = "success") {
  const icon =
    type === "success"
      ? '<i class="fa-solid fa-circle-check"></i>'
      : '<i class="fa-solid fa-triangle-exclamation"></i>';
  
  const closeButton = `
    <button class="toast-close-btn" aria-label="إغلاق">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  Toastify({
    text: `
      <div class="toast-content">
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${message}</div>
        ${closeButton}
      </div>
    `,
    duration: 2500,
    gravity: "top",
    position: "right",
    escapeMarkup: false,
    close: false, 
    
    className: `custom-toast toast-${type}`,
    
    style: {
      background:
        type === "success"
          ? "linear-gradient(135deg, #22c55e, #16a34a)"
          : "linear-gradient(135deg, #ef4444, #dc2626)",
      minWidth: "380px",
      padding: "0",
      borderRadius: "12px",
      boxShadow: "0 10px 30px rgba(0,0,0,.25)",
      fontSize: "15px",
      fontFamily: "Cairo, sans-serif",
      direction: "rtl",
      overflow: "hidden",
      transform: "translateX(100%)",
      opacity: "0",
      animation: "slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards",
    },
    
    onClick: function() {
      this.toastElement.style.animation = "slideOutRight 0.4s ease forwards";
      setTimeout(() => {
        this.toastElement.remove();
      }, 400);
    }
    
  }).showToast();
    addToastAnimations();
    setTimeout(() => {
    const toastElement = document.querySelector('.custom-toast:last-child');
    if (toastElement) {
      const closeBtn = toastElement.querySelector('.toast-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
          e.stopPropagation();
          toastElement.style.animation = "slideOutRight 0.4s ease forwards";
          setTimeout(() => {
            toastElement.remove();
          },400);
        });
      }
    }
  }, 100);
};

function addToastAnimations() {
  if (!document.getElementById('toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      
      @keyframes slideOutRight {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(100%);
          opacity: 0;
        }
      }
      
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
      
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
      
      .custom-toast {
        animation: slideInRight 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards;
      }
      
      .custom-toast .toast-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 18px 22px;
        position: relative;
      }
      
      .custom-toast .toast-icon {
        font-size: 20px;
        margin-left: 15px;
        animation: fadeIn 0.5s ease;
      }
      
      .custom-toast .toast-message {
        flex: 1;
        text-align: right;
        line-height: 1.5;
        animation: fadeIn 0.6s ease;
      }
      
      .custom-toast .toast-close-btn {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        margin-right: 10px;
        transition: all 0.3s ease;
        font-size: 14px;
        animation: fadeIn 0.7s ease;
      }
      
      .custom-toast .toast-close-btn:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: rotate(90deg);
      }
      
      .custom-toast .toast-close-btn:active {
        transform: scale(0.9);
      }
      .toast-error .toast-icon {
        animation: shake 0.5s ease;
      }
      .toast-success .toast-icon {
        animation: pulse 0.6s ease;
      }
      .custom-toast::before {
        content: '';
        position: absolute;
        bottom: 0;
        right: 0;
        width: 100%;
        height: 4px;
        background: rgba(255, 255, 255, 0.4);
        animation: shrink 3500ms linear forwards;
      }
      
      @keyframes shrink {
        from { width: 100%; }
        to { width: 0%; }
      }
      .custom-toast:hover {
        transform: translateX(0) scale(1.02) !important;
        box-shadow: 0 15px 35px rgba(0,0,0,.3) !important;
        transition: all 0.3s ease;
      }
    `;
    
    document.head.appendChild(style);
  }
}