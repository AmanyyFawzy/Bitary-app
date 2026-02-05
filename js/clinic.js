
const baseUrl = "https://vet-icon.com";
let allProducts = [];
let currentCategoryFilter = null;
let priceRange = {
  min: 0,
  max: Infinity,
  active: false
};
let currentAnimalFilter = null;

window.initClinicsPage = async function () {
  console.log('initClinicsPage called');
  
  checkForCategoryFilter();
  checkForAnimalFilter(); 
  await fetchAnimalsForSidebar();
  setupEventListeners();
  await loadProductsWithFilter();
};

function checkForAnimalFilter() {
  const animalData = sessionStorage.getItem('selectedAnimal'); // تغيير إلى sessionStorage
  
  if (animalData) {
    try {
      const parsed = JSON.parse(animalData);
      console.log('Animal filter found:', parsed);
      currentAnimalFilter = parsed;
      addAnimalFilterBanner();
    } catch (e) {
      console.error('Error parsing animal data:', e);
    }
  }
}

function checkForCategoryFilter() {
  const categoryData = sessionStorage.getItem('selectedCategory'); // تغيير إلى sessionStorage
  
  if (categoryData) {
    try {
      const parsed = JSON.parse(categoryData);
      console.log('Category filter found:', parsed);
      currentCategoryFilter = parsed;
      addCategoryFilterBanner();
    } catch (e) {
      console.error('Error parsing category data:', e);
    }
  }
}

function addAnimalFilterBanner() {
  if (!currentAnimalFilter) return;
  
  const header = document.querySelector('.d-flex.justify-content-between.align-items-center.mb-4');
  
  if (header) {
    const bannerHTML = `
      <div class="animal-filter-banner alert alert-info mb-3">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <i class="fas fa-paw ms-2"></i>
            <span class="text-dark fw-medium">
              يتم عرض المنتجات الخاصة بـ <span class="fw-bold">${currentAnimalFilter.name}</span> فقط
            </span>
          </div>
          <button onclick="clearAnimalFilter()" class="btn btn-sm btn-outline-teal show-catgs">
            <i class="fas fa-times ms-2"></i>
            إزالة الفلتر
          </button>
        </div>
      </div>
    `;
    
    header.insertAdjacentHTML('beforebegin', bannerHTML);
  }
}

function addCategoryFilterBanner() {
  if (!currentCategoryFilter) return;
  
  const header = document.querySelector('.d-flex.justify-content-between.align-items-center.mb-4');
  
  if (header) {
    const bannerHTML = `
      <div class="category-filter-banner alert alert-info mb-3">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <small class="text-dark fw-medium ms-3">
              يتم عرض المنتجات الخاصة بهذه الفئة فقط
            </small>
          </div>
          <button onclick="clearCategoryFilter()" class="btn btn-sm text-dark fw-semibold show-catgs">
           عرض الكل
          </button>
        </div>
      </div>
    `;
    
    header.insertAdjacentHTML('beforebegin', bannerHTML);
  }
}

window.clearCategoryFilter = function() {
  sessionStorage.removeItem('selectedCategory'); // تغيير إلى sessionStorage
  currentCategoryFilter = null;
  
  const banner = document.querySelector('.category-filter-banner');
  if (banner) banner.remove();
  
  // إعادة تعيين فلتر السعر
  clearPriceFilter();
  
  loadProductsWithFilter();
};

window.clearAnimalFilter = function() {
  sessionStorage.removeItem('selectedAnimal'); // تغيير إلى sessionStorage
  currentAnimalFilter = null;
  
  const banner = document.querySelector('.animal-filter-banner');
  if (banner) banner.remove();
  
  const allItems = document.querySelectorAll('.filter-item');
  if (allItems.length > 0) {
    allItems[0].click(); 
  }
  
  loadProductsWithFilter();
};

async function loadProductsWithFilter() {
  const container = document.getElementById("productsContainer");
  if (!container) return;
  
  container.innerHTML = '<div class="text-center w-100 py-5"><div class="spinner-border text-teal"></div></div>';

  try {
    let products = [];
    
    if (currentCategoryFilter) {
      const response = await fetch(`${baseUrl}/api/v1/products`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("userToken")}`, // هذا يظل localStorage لأنها token
        },
      });
      
      const result = await response.json();
      const apiProducts = result.data || [];
      
      console.log(`Filtering by category: ${currentCategoryFilter.name}`);
      
      products = apiProducts.filter(product => {
        const productCategory = product.category?.name_ar || 
                               product.category?.name_en || 
                               product.category_name;
        
        return productCategory && productCategory.includes(currentCategoryFilter.name);
      });
      
    } else if (currentAnimalFilter) {
      console.log(`Filtering by animal: ${currentAnimalFilter.name} (ID: ${currentAnimalFilter.id})`);
      
      const response = await fetch(`${baseUrl}/api/v1/products?filters[animal_id]=${currentAnimalFilter.id}`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("userToken")}`, // هذا يظل localStorage
        },
      });
      
      const result = await response.json();
      products = result.data || [];
      
    } else {
      const response = await fetch(`${baseUrl}/api/v1/products`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("userToken")}`, // هذا يظل localStorage
        },
      });
      
      const result = await response.json();
      products = result.data || [];
    }
    
    allProducts = products;
    
    console.log(`Total products loaded: ${allProducts.length}`);
    
    if (allProducts.length > 0) {
      addPriceFilterToHeader();
    }
    
    applyFiltersAndSort();
    
  } catch (error) {
    console.error('Error loading products:', error);
    container.innerHTML = '<p class="text-center text-danger">خطأ في تحميل البيانات.</p>';
  }
}

function setupEventListeners() {
  const sortSelect = document.querySelector(".form-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", function (e) {
      const val = e.target.value;
      console.log('Sort Triggered:', val);
      applyFiltersAndSort(val);
    });
  }
}

function addPriceFilterToHeader() {
  const header = document.querySelector('.d-flex.justify-content-between.align-items-center.mb-4');
  if (!header || document.querySelector('.price-filter-dropdown')) return;
  
  const priceStats = getPriceStatistics();
  
  const priceFilterHTML = `
    <div class="price-filter-dropdown dropdown ms-2">
      <button class="btn prices btn-sm fw-semibold dropdown-toggle px-3" type="button" 
              data-bs-toggle="dropdown" aria-expanded="false">
        فلتر السعر
        ${priceRange.active ? 
          `<span class="badge bg-teal ms-1">${priceRange.min} - ${priceRange.max === Infinity ? '∞' : priceRange.max}</span>` : 
          ''}
      </button>
      <div class="dropdown-menu dropdown-menu-end p-3" style="min-width: 300px;">
        <div class="mb-3">
          <p class="text-end text-dark small fw-medium mb-2">نطاق السعر (جنية)</p>
          <div class="d-flex align-items-center mb-2">
            <input type="number" id="priceMin" class="form-control form-control-sm" 
                   placeholder="${priceStats.min.toFixed(0)}" min="0">
            <span class="mx-2 text-muted">-</span>
            <input type="number" id="priceMax" class="form-control form-control-sm" 
                   placeholder="${priceStats.max.toFixed(0)}">
          </div>
          <div class="d-flex justify-content-between">
            <small class="text-muted">${priceStats.min.toFixed(0)} ج</small>
            <small class="text-muted">${priceStats.max.toFixed(0)} ج</small>
          </div>
        </div>
        
        <div class="price-presets mb-3">
          <p class="text-dark d-block mb-2 text-end fw-medium">فلتر سريع:</p>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-sm btn-outline-teal" onclick="setPriceRange(0, 500)">
              أقل من 500
            </button>
            <button class="btn btn-sm btn-outline-teal" onclick="setPriceRange(500, 1000)">
              500 - 1000
            </button>
            <button class="btn btn-sm btn-outline-teal" onclick="setPriceRange(1000, 5000)">
              1000 - 5000
            </button>
          </div>
        </div>
        
        <div class="d-flex gap-1">
          <button class="btn btn-teal fw-medium btn-sm flex-grow-1" onclick="applyPriceFilter()">
            <i class="fas fa-check ms-2"></i>تطبيق
          </button>
          <button class="btn bg-success text-light fw-medium btn-sm" onclick='clearPriceFilter()'>ازاله فلتر السعر</button>
        </div>
      </div>
    </div>
  `;
  
  header.querySelector('p').insertAdjacentHTML('afterend', priceFilterHTML);
  
  if (priceRange.active && priceRange.max !== Infinity) {
    setTimeout(() => {
      const minInput = document.getElementById('priceMin');
      const maxInput = document.getElementById('priceMax');
      if (minInput) minInput.value = priceRange.min;
      if (maxInput) maxInput.value = priceRange.max;
    }, 100);
  }
  
  addPriceFilterStyles();
}

function getPriceStatistics() {
  if (allProducts.length === 0) return { min: 0, max: 0 };
  
  const prices = allProducts.map(p => calculateFinalPrice(p));
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
}

window.applyPriceFilter = function() {
  const minInput = document.getElementById('priceMin');
  const maxInput = document.getElementById('priceMax');
  
  if (!minInput || !maxInput) return;
  
  const minPrice = parseFloat(minInput.value);
  const maxPrice = parseFloat(maxInput.value);
  
  if ((!isNaN(minPrice) && minPrice < 0) || (!isNaN(maxPrice) && maxPrice < 0)) {
    alert('السعر لا يمكن أن يكون أقل من الصفر');
    return;
  }
  
  if (!isNaN(minPrice) && !isNaN(maxPrice) && minPrice > maxPrice) {
    alert('السعر الأدنى يجب أن يكون أقل من السعر الأعلى');
    return;
  }
  
  priceRange.min = !isNaN(minPrice) ? minPrice : 0;
  priceRange.max = !isNaN(maxPrice) ? maxPrice : Infinity;
  priceRange.active = true;
  
  console.log(`Applying price filter: ${priceRange.min} - ${priceRange.max}`);
  
  updatePriceFilterButton();
  applyFiltersAndSort();
}

window.clearPriceFilter = function() {
  priceRange = {
    min: 0,
    max: Infinity,
    active: false
  };
  
  const minInput = document.getElementById('priceMin');
  const maxInput = document.getElementById('priceMax');
  
  if (minInput) minInput.value = '';
  if (maxInput) maxInput.value = '';
  
  console.log('Cleared price filter');
  
  updatePriceFilterButton();
  applyFiltersAndSort();
}

window.setPriceRange = function(min, max) {
  const minInput = document.getElementById('priceMin');
  const maxInput = document.getElementById('priceMax');
  
  if (minInput) minInput.value = min;
  if (maxInput) maxInput.value = max;
  
  applyPriceFilter();
}

function updatePriceFilterButton() {
  const filterBtn = document.querySelector('.price-filter-dropdown .btn');
  if (filterBtn) {
    let badgeHTML = '';
    if (priceRange.active) {
      const maxDisplay = priceRange.max === Infinity ? '∞' : priceRange.max;
      badgeHTML = `<span class="badge bg-teal ms-1">${priceRange.min} - ${maxDisplay}</span>`;
    }
    
    filterBtn.innerHTML = `
      فلتر السعر
      ${badgeHTML}
    `;
  }
}

function applyFiltersAndSort(sortType = null) {
  
  if (allProducts.length === 0) {
    console.log('No products to filter!');
    renderClinics([], 0);
    return;
  }
  
  let filteredProducts = [...allProducts];
  
  if (priceRange.active) {
    filteredProducts = filteredProducts.filter(product => {
      const finalPrice = calculateFinalPrice(product);
      return finalPrice >= priceRange.min && finalPrice <= priceRange.max;
    });
    
    console.log(`After price filter: ${filteredProducts.length} products match price range ${priceRange.min}-${priceRange.max}`);
  }
  
  const currentSort = sortType || document.querySelector(".form-select")?.value || "default";
  console.log('Sort type to apply:', currentSort);
  
  sortAndRenderProducts(filteredProducts, currentSort);
}

async function fetchAnimalsForSidebar() {
  const sidebarContainer = document.getElementById("animalFilterList");
  if (!sidebarContainer) return;

  try {
    const response = await fetch(`${baseUrl}/api/v1/animals`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`, // هذا يظل localStorage
      },
    });
    const result = await response.json();
    const animals = result.data || [];

    sidebarContainer.innerHTML = "";

    const liAll = document.createElement("li");
    liAll.className = `filter-item ${!currentAnimalFilter && !currentCategoryFilter ? 'active' : ''}`;
    liAll.innerHTML = `<i class="fas fa-th-large ms-2"></i> عرض الكل`;
    liAll.onclick = function () {
      updateActiveState(liAll);
      clearAllFilters();
    };
    sidebarContainer.appendChild(liAll);

    animals.forEach((animal) => {
      const li = document.createElement("li");
      li.className = `filter-item ${currentAnimalFilter && currentAnimalFilter.id == animal.id ? 'active' : ''}`;
      const animalIcon = animal.image_url
        ? `${baseUrl}${animal.image_url}`
        : "./assets/images/default-animal.png";

      li.innerHTML = `
        <div class="animal-icon-container ms-2">
          <img src="${animalIcon}" alt="${animal.name_ar}" onerror="this.src='./assets/images/placeholder.webp'">
        </div>
        <span class="animal-name">${animal.name_ar}</span>
      `;

      li.onclick = function () {
        updateActiveState(li);
        filterByAnimal(animal.id);
      };
      sidebarContainer.appendChild(li);
    });

  } catch (err) {
    console.error("خطأ في جلب الحيوانات:", err);
  }
}

function clearAllFilters() {
  sessionStorage.removeItem('selectedAnimal');
  sessionStorage.removeItem('selectedCategory'); 
  currentAnimalFilter = null;
  currentCategoryFilter = null;
  
  const banners = document.querySelectorAll('.animal-filter-banner, .category-filter-banner');
  banners.forEach(banner => banner.remove());
  
  clearPriceFilter();
  
  loadProductsWithFilter();
}

async function filterByAnimal(animalId) {
  const container = document.getElementById("productsContainer");
  container.innerHTML = '<div class="text-center w-100 py-5"><div class="spinner-border text-teal"></div></div>';

  try {
    sessionStorage.removeItem('selectedAnimal'); // تغيير إلى sessionStorage
    sessionStorage.removeItem('selectedCategory'); // تغيير إلى sessionStorage
    
    if (animalId) {
      currentAnimalFilter = { id: animalId };
    } else {
      currentAnimalFilter = null;
    }
    
    const url = animalId 
      ? `${baseUrl}/api/v1/products?filters[animal_id]=${animalId}`
      : `${baseUrl}/api/v1/products`;
    
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    });
    
    const result = await response.json();
    allProducts = result.data || [];
    
    console.log(`After animal filter: ${allProducts.length} products`);
    const existingBanner = document.querySelector('.animal-filter-banner');
    if (existingBanner) existingBanner.remove();
    
    if (animalId) {
      const sidebarContainer = document.getElementById("animalFilterList");
      const activeItem = sidebarContainer.querySelector('.filter-item.active');
      if (activeItem) {
        const animalNameElement = activeItem.querySelector('.animal-name');
        if (animalNameElement) {
          currentAnimalFilter.name = animalNameElement.textContent;
          addAnimalFilterBanner();
        }
      }
    }

    const priceFilter = document.querySelector('.price-filter-dropdown');
    if (priceFilter) {
      priceFilter.remove();
    }
    if (allProducts.length > 0) {
      addPriceFilterToHeader();
    }
    
    applyFiltersAndSort();
    
  } catch (err) {
    console.error("خطأ في جلب المنتجات:", err);
    container.innerHTML = '<p class="text-center text-danger">خطأ في تحميل البيانات.</p>';
  }
}

function sortAndRenderProducts(productsToSort, sortType) {
  console.log('========== SORT FUNCTION CALLED ==========');
  console.log('Sort type:', sortType);
  console.log('Number of products to sort:', productsToSort.length);
  
  if (productsToSort.length === 0) {
    console.log('No products to sort!');
    renderClinics([], 0);
    return;
  }
  
  let sortedItems = [...productsToSort];
  
  console.log('First product before sort:', sortedItems[0]?.name_ar, 'Price:', sortedItems[0]?.price);
  
  if (sortType === "1") {
    sortedItems.sort((a, b) => {
      const priceA = calculateFinalPrice(a);
      const priceB = calculateFinalPrice(b);
      return priceA - priceB;
    });
    
  } else if (sortType === "2") {
    sortedItems.sort((a, b) => {
      const priceA = calculateFinalPrice(a);
      const priceB = calculateFinalPrice(b);
      return priceB - priceA;
    });
    
  } else {
    console.log('Default sort (no sorting)');
  }
  
  console.log('First product after sort:', sortedItems[0]?.name_ar, 'Final Price:', calculateFinalPrice(sortedItems[0]));
  console.log('Last product after sort:', sortedItems[sortedItems.length-1]?.name_ar, 'Final Price:', calculateFinalPrice(sortedItems[sortedItems.length-1]));
  
  renderClinics(sortedItems, sortedItems.length);
}

function calculateFinalPrice(item) {
  let price = parseFloat(item.price) || 0;
  let discount = parseFloat(item.discount_percentage) || 0;

  if (discount > 0) {
      return price - (price * discount / 100);
  }
  return price;
}

function renderClinics(items, count) {
  const container = document.getElementById("productsContainer");
  const countElement = document.getElementById("productCount");
  
  if (!container) {
    console.error('Container not found!');
    return;
  }
  
  console.log(`Rendering ${items.length} products`);
  
  container.innerHTML = "";
  
  if (countElement) {
    countElement.innerText = count;
  }

  if (items.length === 0) {
    let message = 'لا توجد منتجات متاحة حالياً';
    
    if (currentCategoryFilter) {
      message = `لا توجد منتجات متاحة في فئة "${currentCategoryFilter.name}"`;
    } else if (currentAnimalFilter) {
      message = `لا توجد منتجات متاحة للحيوان "${currentAnimalFilter.name}"`;
    } else if (priceRange.active) {
      const maxDisplay = priceRange.max === Infinity ? '∞' : priceRange.max;
      message = `لا توجد منتجات في نطاق السعر ${priceRange.min} - ${maxDisplay} جنيه`;
    }
    
    container.innerHTML = `
      <div class="col-12">
        <div class="text-center w-100 py-5">
          <i class="fas fa-search fa-2x text-color mb-3"></i>
          <p class="fw-medium not-found-text">${message}</p>
          ${priceRange.active ? 
            '<button onclick="clearPriceFilter()" class="btn btn-outline-teal fw-semibold px-3 shadow-sm btn-sm mt-2">إزالة فلتر السعر</button>' : 
            ''}
          ${currentAnimalFilter ? 
            '<button onclick="clearAnimalFilter()" class="btn btn-outline-teal fw-semibold px-3 shadow-sm btn-sm mt-2">إزالة فلتر الحيوان</button>' : 
            ''}
        </div>
      </div>`;
    return;
  }
  
  items.forEach((item, index) => {
    const fullImageUrl = item.image_url
      ? baseUrl + item.image_url
      : "./assets/images/placeholder.webp";
    
    const finalPrice = calculateFinalPrice(item);
    const originalPrice = parseFloat(item.price) || 0;
    const discount = parseFloat(item.discount_percentage) || 0;
    const isAvailable = item.quantity > 0;

    const col = document.createElement("div");
    col.className = "col-lg-4 col-md-6 mb-4 animate-fadeIn";
    col.style.cursor = "pointer";
    col.onclick = () => {
      localStorage.setItem("selectedProductId", item.id); 
      route("product-details.html"); 
    };

    col.innerHTML = `
        <div class="product-card ${!isAvailable ? "out-of-stock" : ""}">
            ${discount > 0 ? `<div class="discount-tag bg-danger">خصم ${discount}%</div>` : ""}
            <div class="product-img">
                <img src="${fullImageUrl}" onerror="this.src='./assets/images/placeholder.webp'">
            </div>
            <div class="product-info">
                <div class="category-badge">${item.category?.name_ar || "منتج عام"}</div>
                <h6 class="product-title">${item.name_ar}</h6>
                <div class="product-footer">
                    <span class="final-price">${finalPrice.toFixed(0)} <small>جنية</small></span>
                    
                    <span class="stock-status ${isAvailable ? "text-success" : "text-danger"} small fw-bold">
                        ${isAvailable ? "متوفر" : "نفذ"}
                    </span>
                </div>
            </div>
        </div>`;
    
    container.appendChild(col);
  });
  
  console.log('Products rendered successfully');
}

function updateActiveState(activeElement) {
  document
    .querySelectorAll(".filter-item")
    .forEach((el) => el.classList.remove("active"));
  activeElement.classList.add("active");
}

function addPriceFilterStyles() {
  const styleId = 'price-filter-styles';
  if (document.getElementById(styleId)) return;
  
  const style = document.createElement('style');
  style.id = styleId;
  document.head.appendChild(style);
}
