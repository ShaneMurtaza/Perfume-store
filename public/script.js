document.addEventListener('DOMContentLoaded', () => {
    const productsGrid = document.getElementById('products-grid');
    const cartCountSpan = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalSpan = document.getElementById('cart-total');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartIcon = document.querySelector('.cart-icon');
    const closeCartBtn = document.querySelector('.close-cart-btn');
    const shopNowBtn = document.querySelector('.shop-now-btn');

    let cart = [];

    // Function to update the cart display
    function updateCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Quantity: <span>${item.quantity}</span></p>
                    <p>Price: <span>$${(item.price * item.quantity).toFixed(2)}</span></p>
                </div>
                <button class="remove-item-btn" data-id="${item.id}">&times;</button>
            `;
            cartItemsContainer.appendChild(cartItem);
            total += item.price * item.quantity;
        });
        cartCountSpan.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartTotalSpan.textContent = total.toFixed(2);
    }

    // Function to fetch products from the backend (for Featured Collections)
    async function fetchProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            const products = await response.json();
            const featuredProducts = products.slice(0, 8);
            displayProducts(featuredProducts);
        } catch (error) {
            console.error('Error fetching products:', error);
            productsGrid.innerHTML = '<p>Failed to load featured products. Please try again later.</p>';
        }
    }

   // Function to fetch and render static content from the backend (FIXED)
async function fetchAndRenderContent() {
    try {
        const response = await fetch('http://localhost:3000/api/content');
        const content = await response.json();
        
        // Hero Banner
if (content.heroBanner) {
    document.getElementById('hero-heading').textContent = content.heroBanner.heading || '';
    document.getElementById('hero-subheading').textContent = content.heroBanner.subheading || '';
    
    if (content.heroBanner.backgroundImage) {
        // Apply the background image to the hero-banner section
        const heroSection = document.querySelector('.hero-banner');
        heroSection.style.backgroundImage = `url('${content.heroBanner.backgroundImage}')`;
        heroSection.style.backgroundSize = 'cover';
        heroSection.style.backgroundPosition = 'center';
        
        // Remove the img element since we're using background image
        const heroImage = document.getElementById('hero-image');
        if (heroImage) {
            heroImage.style.display = 'none';
        }
    }
}

        // Quiz Section - WITH FIX FOR THE ERROR
        if (content.quizSection) {
            document.getElementById('quiz-heading').textContent = content.quizSection.heading || '';
            document.getElementById('quiz-subheading').textContent = content.quizSection.subheading || '';
            
            // Safely access steps array
            if (content.quizSection.steps && content.quizSection.steps.length >= 3) {
                document.getElementById('quiz-step-1').textContent = content.quizSection.steps[0] || '';
                document.getElementById('quiz-step-2').textContent = content.quizSection.steps[1] || '';
                document.getElementById('quiz-step-3').textContent = content.quizSection.steps[2] || '';
            }
            
            if (content.quizSection.image) {
                document.getElementById('quiz-image').src = content.quizSection.image;
            }
        }

        // Virtual Consultation
if (content.consultationSection) {
    document.getElementById('consultation-heading').textContent = content.consultationSection.heading || '';
    document.getElementById('consultation-subheading').textContent = content.consultationSection.subheading || '';
    
    if (content.consultationSection.image) {
        // Add cache busting to force image reload
        const cacheBuster = '?t=' + new Date().getTime();
        document.getElementById('consultation-image').src = content.consultationSection.image + cacheBuster;
    }
    
    const consultationPoints = document.getElementById('consultation-points');
    consultationPoints.innerHTML = '';
    
    if (content.consultationSection.points && content.consultationSection.points.length > 0) {
        content.consultationSection.points.forEach(point => {
            const li = document.createElement('li');
            li.textContent = point;
            consultationPoints.appendChild(li);
        });
    }
}

        // Fragrance Education
        if (content.educationSection) {
            document.getElementById('education-heading').textContent = content.educationSection.heading || '';
            document.getElementById('education-subheading').textContent = content.educationSection.subheading || '';
            
            if (content.educationSection.backgroundImage) {
                document.querySelector('.fragrance-education').style.backgroundImage = `url('${content.educationSection.backgroundImage}')`;
            }
            
            const educationGrid = document.getElementById('education-grid');
            educationGrid.innerHTML = '';
            
            if (content.educationSection.cards && content.educationSection.cards.length > 0) {
                content.educationSection.cards.forEach(card => {
                    const cardElement = document.createElement('div');
                    cardElement.className = 'education-card';
                    cardElement.innerHTML = `
                        <h3>${card.title || ''}</h3>
                        <p>${card.description || ''}</p>
                    `;
                    educationGrid.appendChild(cardElement);
                });
            }
        }

        // Footer
        if (content.footer) {
            document.getElementById('footer-about-text').textContent = content.footer.about || '';
            document.getElementById('footer-newsletter-text').textContent = content.footer.newsletter || '';
            
            const shopLinksList = document.getElementById('footer-shop-links');
            shopLinksList.innerHTML = '';
            
            if (content.footer.shopLinks && content.footer.shopLinks.length > 0) {
                content.footer.shopLinks.forEach(link => {
                    const li = document.createElement('li');
                    li.innerHTML = `<a href="#">${link}</a>`;
                    shopLinksList.appendChild(li);
                });
            }
            
            const supportLinksList = document.getElementById('footer-support-links');
            supportLinksList.innerHTML = '';
            
            if (content.footer.supportLinks && content.footer.supportLinks.length > 0) {
                content.footer.supportLinks.forEach(link => {
                    const li = document.createElement('li');
                    li.innerHTML = `<a href="#">${link}</a>`;
                    supportLinksList.appendChild(li);
                });
            }
        }

    } catch (error) {
        console.error('Error fetching content:', error);
    }
}

    // Function to display products on the page
    function displayProducts(products) {
        productsGrid.innerHTML = '';
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.dataset.id = product._id;
            
            // Use the first image if multiple exist
            const mainImage = product.imageUrls && product.imageUrls.length > 0 
                ? product.imageUrls[0] 
                : '/placeholder-image.jpg';
                
            productCard.innerHTML = `
                <div class="product-image-container">
                    <img src="${mainImage}" alt="${product.name}" class="product-image">
                    ${product.imageUrls && product.imageUrls.length > 1 ? '<span class="multi-image-badge">+' + (product.imageUrls.length - 1) + '</span>' : ''}
                </div>
                <h3>${product.name}</h3>
                <p class="price">$${product.price.toFixed(2)}</p>
                <button class="add-to-cart-btn" data-id="${product._id}">Add to Cart</button>
            `;
            productsGrid.appendChild(productCard);
        });
        
        // Add click event to product cards for showing details
        addProductClickHandlers();
    }

    // Function to handle product clicks for showing details
    function addProductClickHandlers() {
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // Don't trigger if clicking on add to cart button
                if (!e.target.classList.contains('add-to-cart-btn')) {
                    const productId = card.dataset.id;
                    showProductDetails(productId);
                }
            });
        });
    }

    // Add event listener for adding to cart
    productsGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-btn')) {
            const productId = e.target.dataset.id;
            const productElement = e.target.closest('.product-card');
            const productName = productElement.querySelector('h3').textContent;
            const productPrice = parseFloat(productElement.querySelector('.price').textContent.replace('$', ''));
            const productImage = productElement.querySelector('img').src;

            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }
            updateCart();
            cartSidebar.classList.add('open');
            alert(`${productName} added to cart!`);
        }
    });

    // Function to show product details
    async function showProductDetails(productId) {
        try {
            const response = await fetch(`http://localhost:3000/api/products/${productId}`);
            const product = await response.json();
            
            // Create or show product details modal
            showProductModal(product);
        } catch (error) {
            console.error('Error fetching product details:', error);
        }
    }

    // Function to show product modal with all images
    function showProductModal(product) {
        // Create modal if it doesn't exist
        let modal = document.getElementById('product-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'product-modal';
            modal.className = 'product-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close-modal">&times;</span>
                    <div class="product-images">
                        <div class="main-image-container">
                            <img id="modal-main-image" src="" alt="Main product image">
                        </div>
                        <div class="thumbnail-container" id="thumbnail-container"></div>
                    </div>
                    <div class="product-info">
                        <h2 id="modal-product-name"></h2>
                        <p class="modal-price" id="modal-product-price"></p>
                        <p class="modal-description" id="modal-product-description"></p>
                        <button class="modal-add-to-cart" id="modal-add-to-cart">Add to Cart</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Add close modal functionality
            const closeBtn = modal.querySelector('.close-modal');
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
            
            // Close modal when clicking outside
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
            
            // Close modal with Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.style.display === 'block') {
                    modal.style.display = 'none';
                }
            });
        }
        
        // Populate modal with product data
        document.getElementById('modal-product-name').textContent = product.name;
        document.getElementById('modal-product-price').textContent = `$${product.price.toFixed(2)}`;
        document.getElementById('modal-product-description').textContent = product.description || '';
        
        // Set up images
        const thumbnailContainer = document.getElementById('thumbnail-container');
        thumbnailContainer.innerHTML = '';
        
        if (product.imageUrls && product.imageUrls.length > 0) {
            // Set main image
            const mainImage = document.getElementById('modal-main-image');
            mainImage.src = product.imageUrls[0];
            
            // Create thumbnails
            product.imageUrls.forEach((imageUrl, index) => {
                const thumbnail = document.createElement('img');
                thumbnail.src = imageUrl;
                thumbnail.alt = `Product image ${index + 1}`;
                thumbnail.className = 'thumbnail';
                if (index === 0) thumbnail.classList.add('active');
                
                thumbnail.addEventListener('click', () => {
                    mainImage.src = imageUrl;
                    document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
                    thumbnail.classList.add('active');
                });
                
                thumbnailContainer.appendChild(thumbnail);
            });
        }
        
        // Set up add to cart button in modal
        document.getElementById('modal-add-to-cart').onclick = () => {
            addToCartFromModal(product);
            
            // Close modal after adding to cart
            setTimeout(() => {
                modal.style.display = 'none';
            }, 500);
        };
        
        // Show modal
        modal.style.display = 'block';
    }

    // Function to add to cart from modal
    function addToCartFromModal(product) {
        const existingItem = cart.find(item => item.id === product._id);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            const mainImage = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '';
            
            cart.push({
                id: product._id,
                name: product.name,
                price: product.price,
                image: mainImage,
                quantity: 1
            });
        }
        
        updateCart();
        alert(`${product.name} added to cart!`);
    }

    // Add event listener for removing from cart
    cartItemsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-item-btn')) {
            const itemId = e.target.dataset.id;
            cart = cart.filter(item => item.id !== itemId);
            updateCart();
        }
    });

    // Toggle cart sidebar
    cartIcon.addEventListener('click', () => {
        cartSidebar.classList.toggle('open');
    });

    closeCartBtn.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
    });

    // Handle "Shop Now" button click to scroll to the products
    if (shopNowBtn) {
        shopNowBtn.addEventListener('click', () => {
            const productsSection = document.querySelector('.featured-collections');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // Function to fetch and render dynamic navigation links
    async function fetchAndRenderNavLinks() {
        try {
            const response = await fetch('http://localhost:3000/api/navLinks');
            const navData = await response.json();
            const navLinksList = document.getElementById('nav-links');
            const logoLinkElement = document.querySelector('.logo a');

            // Set the logo link
            if (logoLinkElement && navData.logoLink) {
                logoLinkElement.href = navData.logoLink;
            }

            // Clear existing links and render new ones
            if (navLinksList && navData.navLinks) {
                navLinksList.innerHTML = '';
                navData.navLinks.forEach(link => {
                    const li = document.createElement('li');
                    const a = document.createElement('a');
                    a.href = link.url;
                    a.textContent = link.text;
                    li.appendChild(a);
                    navLinksList.appendChild(li);
                });
            }
        } catch (error) {
            console.error('Error fetching navigation links:', error);
        }
    }

    // Initial fetch of products and content when the page loads
    fetchProducts();
    fetchAndRenderContent();
    fetchAndRenderNavLinks();
});