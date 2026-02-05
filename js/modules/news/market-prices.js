window.initNewsPage = async function () {
  // Wait for market prices table to exist
  if (!document.getElementById("market-prices-table")) {
    await waitForElement("#market-prices-table");
  }

  // Render market prices and news
  await renderMarketPricesSimple();
  await renderNews();

  // Add retry mechanism for market prices
  setTimeout(checkMarketPricesRetry, 2000);
};

// Checks if market prices loaded and retries if not
function checkMarketPricesRetry() {
  const pricesTable = document.getElementById("market-prices-table");
  if (
    pricesTable &&
    (pricesTable.innerHTML.includes("جاري التحميل") ||
      pricesTable.innerHTML.includes("خطأ"))
  ) {
    console.log("Retrying market prices load...");
    renderMarketPricesSimple();
  }
}

// Waits for an element to appear in DOM
function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    function checkElement() {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
      } else if (Date.now() - startTime > timeout) {
        reject(new Error(`Timeout: Element not found: ${selector}`));
      } else {
        setTimeout(checkElement, 100);
      }
    }
    checkElement();
  });
}

// Fetches and displays market prices
async function renderMarketPricesSimple() {
  let pricesContainer = document.getElementById("market-prices-table");

  // If container doesn't exist, wait and retry
  if (!pricesContainer) {
    console.log("Market prices table not found, retrying in 1 second...");
    setTimeout(renderMarketPricesSimple, 1000);
    return;
  }

  // Show loading state
  pricesContainer.innerHTML = `
        <tr>
            <td colspan="3" class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-teal" role="status">
                    <span class="visually-hidden text-color">جاري التحميل...</span>
                </div>
                <span class="ms-2 text-muted text-color">جاري تحميل أسعار السوق...</span>
            </td>
        </tr>
    `;

  try {
    const userToken = localStorage.getItem("userToken");

    if (!userToken) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    // Fetch market prices from API
    const response = await fetch(
      "https://vet-icon.com/api/v1/market-prices?limit=5",
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(
        `Server Error: ${response.status} ${response.statusText}`,
      );
    }

    const result = await response.json();
    processAndDisplayMarketDataDirectly(result, pricesContainer);
  } catch (error) {
    console.error("Error loading market prices:", error);

    // Show error message
    pricesContainer.innerHTML = `
            <tr>
                <td colspan="3" class="text-center py-4">
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        <strong>${error.message}</strong>
                        <div class="mt-2">
                            <button onclick="renderMarketPricesSimple()" class="btn btn-sm btn-teal">
                                <i class="fas fa-redo me-1"></i> إعادة المحاولة
                            </button>
                        </div>
                    </div>
                </td>
            </tr>
        `;
  }
}

// Processes and displays market data
function processAndDisplayMarketDataDirectly(result, container) {
  if (!result || result.status !== "success" || !result.data) {
    container.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-warning py-4">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    لا توجد بيانات متاحة
                </td>
            </tr>
        `;
    return;
  }

  let marketData = [];

  // Extract market data based on API response structure
  if (
    result.data[0] &&
    result.data[0].prices &&
    Array.isArray(result.data[0].prices)
  ) {
    marketData = result.data[0].prices;
  } else if (
    result.data[0] &&
    (result.data[0].product_name || result.data[0].price)
  ) {
    marketData = result.data;
  } else {
    marketData = extractAnyMarketData(result.data);
  }

  if (marketData.length === 0) {
    container.innerHTML = `
            <tr>
                <td colspan="3" class="text-center text-muted py-4">
                    <i class="fas fa-chart-line me-2"></i>
                    لا توجد بيانات أسعار حالياً
                </td>
            </tr>
        `;
    return;
  }

  displayMarketData(marketData, container);
}

// Extracts market data from nested API response
function extractAnyMarketData(data) {
  const extracted = [];

  function extract(obj) {
    if (Array.isArray(obj)) {
      obj.forEach((item) => extract(item));
    } else if (obj && typeof obj === "object") {
      if (obj.product_name || obj.price || obj.change) {
        extracted.push(obj);
      }
      for (const key in obj) {
        extract(obj[key]);
      }
    }
  }

  extract(data);
  return extracted.slice(0, 10);
}

// Formats price with currency
function formatPrice(price, currency = null) {
  if (price === null || price === undefined) {
    return "غير متوفر";
  }

  let formattedPrice;

  if (typeof price === "number") {
    formattedPrice = price;
  } else if (typeof price === "string") {
    const num = parseFloat(price.replace(/[^\d.-]/g, ""));
    if (!isNaN(num)) {
      formattedPrice = num.toLocaleString("ar-EG");
    } else {
      formattedPrice = price;
    }
  } else {
    formattedPrice = String(price);
  }

  // Add currency symbol if available
  if (currency) {
    const currencySymbols = {
      EGP: "ج.م",
      USD: "$",
      EUR: "€",
    };

    const symbol = currencySymbols[currency.toUpperCase()] || currency;
    return `${formattedPrice} ${symbol}`;
  }

  return formattedPrice;
}

// Displays market data in table
function displayMarketData(items, container) {
  const rows = items
    .map((item, index) => {
      const productName =
        item.product_name_ar || item.product_name || "منتج غير معروف";
      const price = item.price;
      const currency = item.currency || item.currency_code;
      const change = item.change_percent || item.change || "0";

      // Determine CSS class based on price change
      const numericValue = parseFloat(item.change_percent);
      const changeClass =
        numericValue > 0
          ? "text-color"
          : numericValue < 0
            ? "text-danger"
            : "text-success";

      const formattedPrice = formatPrice(price, currency);

      return `
        <tr>
            <td>
                <span class="fw-medium">${productName}</span>
            </td>
            <td class="fw-medium text-center text-color">${formattedPrice}</td>
            <td class="${changeClass} fw-bold px-4" dir="ltr">
               ${change}% 
            </td>
        </tr>
        `;
    })
    .join("");

  container.innerHTML = rows;
}