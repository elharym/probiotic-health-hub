// ========================================
// Probiotic Health Hub - Main App
// ========================================

// Global data storage
let productsData = [];
let blogData = [];

// ========================================
// Utility Functions
// ========================================

/**
 * Load JSON data from a file
 */
async function loadJSON(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`Error loading ${url}:`, error);
    return null;
  }
}

/**
 * Format price to display format
 */
function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

/**
 * Render star rating
 */
function renderStars(rating) {
  let stars = '';
  for (let i = 0; i < 5; i++) {
    stars += i < Math.round(rating) 
      ? '<span class="star filled">★</span>' 
      : '<span class="star">☆</span>';
  }
  return stars;
}

/**
 * Get URL parameter
 */
function getUrlParameter(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

/**
 * Set active navigation link
 */
function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ========================================
// Product Functions
// ========================================

/**
 * Load and display featured products on homepage
 */
async function loadFeaturedProducts() {
  productsData = await loadJSON('data/products.json');
  if (!productsData) return;

  const featured = productsData.filter(p => p.featured);
  const container = document.getElementById('featured-products');
  
  if (container) {
    container.innerHTML = featured.map(product => `
      <div class="card">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22300%22 height=%22300%22/%3E%3C/svg%3E'">
        </div>
        <h3>${product.name}</h3>
        <p class="text-muted">${product.description}</p>
        <div class="product-rating">
          ${renderStars(product.rating)}
          <span class="rating-text">${product.rating} (${product.reviewCount})</span>
        </div>
        <div class="product-price">${product.priceDisplay}</div>
        <a href="product.html?id=${product.id}" class="btn btn-primary">View Details</a>
      </div>
    `).join('');
  }
}

/**
 * Load and display all products with filters
 */
async function loadAllProducts() {
  productsData = await loadJSON('data/products.json');
  if (!productsData) return;

  const container = document.getElementById('products-list');
  const categoryFilter = document.getElementById('category-filter');
  const sortBy = document.getElementById('sort-by');

  if (categoryFilter) {
    const categories = [...new Set(productsData.map(p => p.category))];
    categoryFilter.innerHTML = '<option value="">All Categories</option>' + 
      categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

    categoryFilter.addEventListener('change', filterAndSortProducts);
  }

  if (sortBy) {
    sortBy.addEventListener('change', filterAndSortProducts);
  }

  filterAndSortProducts();
}

/**
 * Filter and sort products
 */
function filterAndSortProducts() {
  const container = document.getElementById('products-list');
  const categoryFilter = document.getElementById('category-filter')?.value || '';
  const sortBy = document.getElementById('sort-by')?.value || 'rating';

  let filtered = productsData;

  if (categoryFilter) {
    filtered = filtered.filter(p => p.category === categoryFilter);
  }

  // Sort
  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
      default:
        return (b.rating || 0) - (a.rating || 0);
    }
  });

  if (container) {
    container.innerHTML = filtered.map(product => `
      <div class="card">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22300%22 height=%22300%22/%3E%3C/svg%3E'">
        </div>
        <h3>${product.name}</h3>
        <p class="text-muted">${product.description}</p>
        <div class="product-rating">
          ${renderStars(product.rating)}
          <span class="rating-text">${product.rating} (${product.reviewCount})</span>
        </div>
        <div class="product-price">${product.priceDisplay}</div>
        <a href="product.html?id=${product.id}" class="btn btn-primary">View Details</a>
      </div>
    `).join('');
  }
}

/**
 * Load and display product detail
 */
async function loadProductDetail() {
  productsData = await loadJSON('data/products.json');
  if (!productsData) return;

  const productId = parseInt(getUrlParameter('id'));
  const product = productsData.find(p => p.id === productId);

  if (!product) {
    document.body.innerHTML = '<div class="container"><h1>Product Not Found</h1></div>';
    return;
  }

  const container = document.getElementById('product-detail');
  if (container) {
    container.innerHTML = `
      <div class="product-detail-grid">
        <div class="product-image-large">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22500%22 height=%22500%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22500%22 height=%22500%22/%3E%3C/svg%3E'">
        </div>
        <div class="product-info">
          <span class="category-badge">${product.category}</span>
          <h1>${product.name}</h1>
          <div class="product-rating-large">
            ${renderStars(product.rating)}
            <span>${product.rating} (${product.reviewCount} reviews)</span>
          </div>
          <div class="product-price-large">${product.priceDisplay}</div>
          <p class="product-long-description">${product.longDescription}</p>
          
          <div class="product-specs">
            <div class="spec">
              <strong>CFU Count:</strong> ${product.cfu}
            </div>
            <div class="spec">
              <strong>Number of Strains:</strong> ${product.strains.length}
            </div>
          </div>

          <div class="product-strains">
            <h3>Probiotic Strains</h3>
            <ul>
              ${product.strains.map(strain => `<li>✓ ${strain}</li>`).join('')}
            </ul>
          </div>

          <div class="product-benefits">
            <h3>Key Benefits</h3>
            <ul>
              ${product.benefits.map(benefit => `<li>✓ ${benefit}</li>`).join('')}
            </ul>
          </div>

          <a href="${product.affiliateLink}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-large">
            Buy Now on ${product.affiliateNetwork}
          </a>

          <div class="affiliate-disclaimer">
            <strong>⚠️ Affiliate Disclosure:</strong> This website contains affiliate links. We may earn a commission if you purchase through our links, at no additional cost to you.
          </div>
        </div>
      </div>
    `;
  }
}

// ========================================
// Blog Functions
// ========================================

/**
 * Load and display featured blog posts on homepage
 */
async function loadFeaturedBlog() {
  blogData = await loadJSON('data/blog.json');
  if (!blogData) return;

  const featured = blogData.filter(p => p.featured).slice(0, 2);
  const container = document.getElementById('featured-blog');
  
  if (container) {
    container.innerHTML = featured.map(post => `
      <div class="card card-blog">
        <div class="blog-image">
          <img src="${post.image}" alt="${post.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22400%22 height=%22200%22/%3E%3C/svg%3E'">
        </div>
        <div class="blog-content">
          <span class="blog-category">${post.category}</span>
          <h3>${post.title}</h3>
          <p class="text-muted">${post.excerpt}</p>
          <div class="blog-meta">
            <span>By ${post.author}</span>
            <span>${formatDate(post.publishedAt)}</span>
          </div>
          <a href="blog-post.html?id=${post.id}" class="btn btn-primary">Read Article</a>
        </div>
      </div>
    `).join('');
  }
}

/**
 * Load and display all blog posts with filters
 */
async function loadAllBlog() {
  blogData = await loadJSON('data/blog.json');
  if (!blogData) return;

  const container = document.getElementById('blog-list');
  const categoryFilter = document.getElementById('blog-category-filter');

  if (categoryFilter) {
    const categories = [...new Set(blogData.map(p => p.category))];
    categoryFilter.innerHTML = '<option value="">All Categories</option>' + 
      categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

    categoryFilter.addEventListener('change', filterBlog);
  }

  filterBlog();
}

/**
 * Filter blog posts
 */
function filterBlog() {
  const container = document.getElementById('blog-list');
  const categoryFilter = document.getElementById('blog-category-filter')?.value || '';

  let filtered = blogData.filter(p => p.published);

  if (categoryFilter) {
    filtered = filtered.filter(p => p.category === categoryFilter);
  }

  // Sort by date descending
  filtered.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  if (container) {
    container.innerHTML = filtered.map(post => `
      <div class="card card-blog">
        <div class="blog-image">
          <img src="${post.image}" alt="${post.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22400%22 height=%22200%22/%3E%3C/svg%3E'">
        </div>
        <div class="blog-content">
          <span class="blog-category">${post.category}</span>
          <h3>${post.title}</h3>
          <p class="text-muted">${post.excerpt}</p>
          <div class="blog-meta">
            <span>By ${post.author}</span>
            <span>${formatDate(post.publishedAt)}</span>
          </div>
          <a href="blog-post.html?id=${post.id}" class="btn btn-primary">Read Article</a>
        </div>
      </div>
    `).join('');
  }
}

/**
 * Load and display blog post detail
 */
async function loadBlogDetail() {
  blogData = await loadJSON('data/blog.json');
  if (!blogData) return;

  const postId = parseInt(getUrlParameter('id'));
  const post = blogData.find(p => p.id === postId);

  if (!post) {
    document.body.innerHTML = '<div class="container"><h1>Article Not Found</h1></div>';
    return;
  }

  const container = document.getElementById('blog-detail');
  if (container) {
    container.innerHTML = `
      <article class="blog-article">
        <div class="blog-header">
          <span class="blog-category">${post.category}</span>
          <h1>${post.title}</h1>
          <div class="blog-meta">
            <span>By ${post.author}</span>
            <span>${formatDate(post.publishedAt)}</span>
          </div>
        </div>
        
        <div class="blog-image-featured">
          <img src="${post.image}" alt="${post.title}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22400%22%3E%3Crect fill=%22%23e0f2fe%22 width=%22800%22 height=%22400%22/%3E%3C/svg%3E'">
        </div>
        
        <div class="blog-body">
          ${post.content}
        </div>
      </article>
    `;
  }
}

// ========================================
// Newsletter Functions
// ========================================

/**
 * Handle newsletter subscription
 */
function setupNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('newsletter-email').value;
    
    // For static site, show success message
    // In production, integrate with Formspree, Mailchimp, or similar
    alert(`Thank you for subscribing! We'll send updates to ${email}`);
    form.reset();
  });
}

// ========================================
// Initialize App
// ========================================

document.addEventListener('DOMContentLoaded', function() {
  setActiveNav();
  
  // Load content based on current page
  const path = window.location.pathname;
  
  if (path.includes('index.html') || path === '/') {
    loadFeaturedProducts();
    loadFeaturedBlog();
  } else if (path.includes('products.html')) {
    loadAllProducts();
  } else if (path.includes('product.html')) {
    loadProductDetail();
  } else if (path.includes('blog.html')) {
    loadAllBlog();
  } else if (path.includes('blog-post.html')) {
    loadBlogDetail();
  }
  
  setupNewsletter();
});
