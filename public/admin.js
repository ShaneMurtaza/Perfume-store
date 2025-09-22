document.addEventListener('DOMContentLoaded', () => {
    // =============================================
    // ADMIN PANEL NAVIGATION
    // =============================================
    const navLinks = document.querySelectorAll('header nav a');
    const sections = document.querySelectorAll('.admin-section');

    // Handle navigation between admin sections
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = e.target.dataset.section;

            // Update active navigation link
            navLinks.forEach(nav => nav.classList.remove('active'));
            e.target.classList.add('active');

            // Show the selected section, hide others
            sections.forEach(section => {
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            });
        });
    });

    // =============================================
    // PRODUCT MANAGEMENT LOGIC
    // =============================================
    const productForm = document.getElementById('product-form');
    const editForm = document.getElementById('edit-form');
    const productsContainer = document.getElementById('products-container');
    const addImageInput = document.getElementById('image-upload');
    const addImagePreviewContainer = document.getElementById('image-preview');
    const editImageInput = document.getElementById('edit-image-upload');
    const editImagePreviewContainer = document.getElementById('edit-image-preview');
    const modal = document.getElementById('edit-product-modal');
    const closeBtn = document.querySelector('.close-btn');
    
    // Content management form references
    const editHeroBannerForm = document.getElementById('edit-hero-banner');
    const editQuizSectionForm = document.getElementById('edit-quiz-section');
    const editConsultationSectionForm = document.getElementById('edit-consultation-section');
    const editEducationSectionForm = document.getElementById('edit-education-section');
    const editFooterSectionForm = document.getElementById('edit-footer-section');

    /**
     * Display image previews for file inputs
     * @param {HTMLInputElement} input - File input element
     * @param {HTMLElement} previewContainer - Container to display previews
     */
    function displayImagePreviews(input, previewContainer) {
        previewContainer.innerHTML = ''; // Clear existing previews
        if (input.files) {
            Array.from(input.files).forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.classList.add('image-preview-thumb');
                    previewContainer.appendChild(img);
                };
                reader.readAsDataURL(file);
            });
        }
    }

    // Add event listeners for image previews
    if (addImageInput) {
        addImageInput.addEventListener('change', () => displayImagePreviews(addImageInput, addImagePreviewContainer));
    }
    if (editImageInput) {
        editImageInput.addEventListener('change', () => displayImagePreviews(editImageInput, editImagePreviewContainer));
    }

    /**
     * Add new product to the database
     */
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData();
        const files = addImageInput.files;

        // Validate that at least one image is selected
        if (files.length === 0) {
            alert('Please select at least one image.');
            return;
        }

        // Append product data to form
        formData.append('name', document.getElementById('name').value);
        formData.append('price', document.getElementById('price').value);
        formData.append('description', document.getElementById('description').value);
        
        // Append all selected images
        for (let i = 0; i < files.length; i++) {
            formData.append('images', files[i]);
        }

        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                body: formData,
            });
            
            if (response.ok) {
                alert('Product added successfully!');
                productForm.reset();
                addImagePreviewContainer.innerHTML = ''; // Clear previews
                fetchProducts(); // Refresh the product list
            } else {
                alert('Failed to add product.');
            }
        } catch (error) {
            console.error('Error adding product:', error);
        }
    });

    /**
     * Fetch and display all products from the database
     */
    async function fetchProducts() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            productsContainer.innerHTML = '';
            
            products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.classList.add('product-card-admin');
                
                // Use first image as main image or placeholder
                const mainImage = product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '';
                
                productCard.innerHTML = `
                    <img src="${mainImage}" alt="${product.name}" onerror="this.onerror=null;this.src='/uploads/placeholder.jpg';">
                    <div class="product-info-admin">
                        <h3>${product.name}</h3>
                        <p>$${product.price.toFixed(2)}</p>
                    </div>
                    <div class="product-actions">
                        <button class="edit-btn" data-id="${product._id}">Edit</button>
                        <button class="delete-btn" data-id="${product._id}">Delete</button>
                    </div>
                `;
                productsContainer.appendChild(productCard);
            });
        } catch (error) {
            console.error('Error fetching products:', error);
            productsContainer.innerHTML = '<p>Failed to load products. Please try again later.</p>';
        }
    }

    /**
     * Handle edit and delete button clicks on products
     */
    productsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.dataset.id;
            openEditModal(id);
        } else if (e.target.classList.contains('delete-btn')) {
            const id = e.target.dataset.id;
            deleteProduct(id);
        }
    });

    /**
     * Open the edit modal with product data
     * @param {string} id - Product ID
     */
    async function openEditModal(id) {
        try {
            const response = await fetch(`/api/products/${id}`);
            const product = await response.json();

            // Populate form fields with product data
            document.getElementById('edit-id').value = product._id;
            document.getElementById('edit-name').value = product.name;
            document.getElementById('edit-price').value = product.price;
            document.getElementById('edit-description').value = product.description;

            // Display existing images
            editImagePreviewContainer.innerHTML = '';
            if (product.imageUrls && product.imageUrls.length > 0) {
                product.imageUrls.forEach(url => {
                    const img = document.createElement('img');
                    img.src = url;
                    img.classList.add('image-preview-thumb');
                    editImagePreviewContainer.appendChild(img);
                });
            }

            // Show the modal
            modal.style.display = 'block';
        } catch (error) {
            console.error('Error fetching product for edit:', error);
        }
    }

    /**
     * Handle product form submission for editing
     */
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        const formData = new FormData();
        const files = editImageInput.files;

        // Append text data
        formData.append('name', document.getElementById('edit-name').value);
        formData.append('price', document.getElementById('edit-price').value);
        formData.append('description', document.getElementById('edit-description').value);
        
        // Collect existing image URLs
        const existingImages = Array.from(editImagePreviewContainer.querySelectorAll('img'))
            .map(img => {
                // Extract just the path part of the URL
                const url = new URL(img.src);
                return url.pathname;
            });
        
        formData.append('existingImageUrls', JSON.stringify(existingImages));

        // Append new files
        for (let i = 0; i < files.length; i++) {
            formData.append('images', files[i]);
        }

        try {
            const response = await fetch(`/api/products/${id}`, {
                method: 'PUT',
                body: formData,
            });
            
            if (response.ok) {
                alert('Product updated successfully!');
                modal.style.display = 'none';
                fetchProducts(); // Refresh the product list
            } else {
                alert('Failed to update product.');
            }
        } catch (error) {
            console.error('Error updating product:', error);
        }
    });

    /**
     * Delete a product from the database
     * @param {string} id - Product ID
     */
    async function deleteProduct(id) {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                const response = await fetch(`/api/products/${id}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    alert('Product deleted successfully!');
                    fetchProducts(); // Refresh the product list
                } else {
                    alert('Failed to delete product.');
                }
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    }

    // Modal close functionality
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // =============================================
    // CONTENT MANAGEMENT LOGIC
    // =============================================
    const contentOptions = document.querySelector('.content-options');
    const contentForms = document.querySelectorAll('.content-form-section');
    const cancelButtons = document.querySelectorAll('.cancel-content-btn');
    let allContentData = {}; // Store fetched content data
    
    // Show/hide content forms based on user selection
    contentOptions.addEventListener('click', (e) => {
        if (e.target.classList.contains('manage-btn')) {
            const formId = e.target.dataset.form;
            showContentForm(formId);
        }
    });

    // Handle cancel buttons in content forms
    cancelButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            hideAllContentForms();
        });
    });

    /**
     * Show a specific content form
     * @param {string} formId - ID of the form to show
     */
    function showContentForm(formId) {
        hideAllContentForms();
        document.getElementById(formId).classList.remove('hidden');
    }

    /**
     * Hide all content forms
     */
    function hideAllContentForms() {
        contentForms.forEach(form => form.classList.add('hidden'));
    }

    /**
     * Upload a single image for content sections
     * @param {HTMLInputElement} fileInput - File input element
     * @returns {string|null} - URL of uploaded image or null if failed
     */
    async function uploadContentImage(fileInput) {
        if (!fileInput.files || fileInput.files.length === 0) {
            return null; // No file selected
        }
        
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);
        
        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });
            
            if (!response.ok) {
                throw new Error(`Upload failed with status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.imageUrl;
        } catch (error) {
            console.error('Error uploading image:', error);
            alert('Failed to upload image. Please try again.');
            return null;
        }
    }

    /**
     * Update content in the database
     * @param {Object} data - Content data to update
     */
    async function updateContent(data) {
        try {
            const response = await fetch('/api/content', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            
            if (response.ok) {
                alert('Content updated successfully!');
                fetchContent();
                hideAllContentForms();
            } else {
                alert('Failed to update content.');
            }
        } catch (error) {
            console.error('Error updating content:', error);
        }
    }

    /**
     * Fetch content data from the server
     */
    async function fetchContent() {
        try {
            const response = await fetch('/api/content');
            allContentData = await response.json();
            populateContentForms();
        } catch (error) {
            console.error('Error fetching content:', error);
        }
    }

    /**
     * Populate content forms with existing data
     */
    function populateContentForms() {
        if (!allContentData) return;
        
        // Populate Hero Banner Form
        if (allContentData.heroBanner) {
            document.getElementById('hero-heading').value = allContentData.heroBanner.heading || '';
            document.getElementById('hero-subheading').value = allContentData.heroBanner.subheading || '';
            document.getElementById('hero-cta-text').value = allContentData.heroBanner.callToActionText || '';
            document.getElementById('hero-cta-link').value = allContentData.heroBanner.callToActionLink || '';
            document.getElementById('hero-preview-image').src = allContentData.heroBanner.backgroundImage || '';
        }

        // Populate Quiz Section Form
        if (allContentData.quizSection) {
            document.getElementById('quiz-heading').value = allContentData.quizSection.heading || '';
            document.getElementById('quiz-subheading').value = allContentData.quizSection.subheading || '';
            document.getElementById('quiz-button-text').value = allContentData.quizSection.buttonText || '';
            document.getElementById('quiz-button-link').value = allContentData.quizSection.buttonLink || '';
            
            // Populate quiz steps
            if (allContentData.quizSection.steps) {
                document.getElementById('quiz-step-1').value = allContentData.quizSection.steps[0] || '';
                document.getElementById('quiz-step-2').value = allContentData.quizSection.steps[1] || '';
                document.getElementById('quiz-step-3').value = allContentData.quizSection.steps[2] || '';
            }
            
            document.getElementById('quiz-preview-image').src = allContentData.quizSection.image || '';
        }

        // In the populateContentForms function
if (allContentData.consultationSection) {
    document.getElementById('consultation-heading').value = allContentData.consultationSection.heading || '';
    document.getElementById('consultation-subheading').value = allContentData.consultationSection.subheading || '';
    document.getElementById('consultation-button-text').value = allContentData.consultationSection.buttonText || '';
    document.getElementById('consultation-button-link').value = allContentData.consultationSection.buttonLink || '';
    
    // Populate consultation points
    if (allContentData.consultationSection.points) {
        document.getElementById('consultation-point-1').value = allContentData.consultationSection.points[0] || '';
        document.getElementById('consultation-point-2').value = allContentData.consultationSection.points[1] || '';
        document.getElementById('consultation-point-3').value = allContentData.consultationSection.points[2] || '';
    }
    
    // Use 'image' instead of 'backgroundImage'
    document.getElementById('consultation-preview-image').src = allContentData.consultationSection.image || '';
}

        // Populate Education Section Form
        if (allContentData.educationSection) {
            document.getElementById('education-heading').value = allContentData.educationSection.heading || '';
            document.getElementById('education-subheading').value = allContentData.educationSection.subheading || '';
            document.getElementById('education-preview-image').src = allContentData.educationSection.backgroundImage || '';
            
            if (allContentData.educationSection.cards) {
                document.getElementById('education-card1-title').value = allContentData.educationSection.cards[0]?.title || '';
                document.getElementById('education-card1-desc').value = allContentData.educationSection.cards[0]?.description || '';
                document.getElementById('education-card2-title').value = allContentData.educationSection.cards[1]?.title || '';
                document.getElementById('education-card2-desc').value = allContentData.educationSection.cards[1]?.description || '';
                document.getElementById('education-card3-title').value = allContentData.educationSection.cards[2]?.title || '';
                document.getElementById('education-card3-desc').value = allContentData.educationSection.cards[2]?.description || '';
            }
        }
        
        // Populate Footer Content Form
        if (allContentData.footer) {
            document.getElementById('footer-about').value = allContentData.footer.about || '';
            document.getElementById('footer-shop-links').value = (allContentData.footer.shopLinks || []).join(', ');
            document.getElementById('footer-support-links').value = (allContentData.footer.supportLinks || []).join(', ');
            document.getElementById('footer-newsletter').value = allContentData.footer.newsletter || '';
        }
    }

    // Content Form Submissions
    editHeroBannerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const heroImageInput = document.getElementById('hero-image-upload');
        let backgroundImage = allContentData.heroBanner?.backgroundImage;
        
        if (heroImageInput.files.length > 0) {
            const uploadedImage = await uploadContentImage(heroImageInput);
            if (uploadedImage) {
                backgroundImage = uploadedImage;
            }
        }
        
        const updatedData = {
            heroBanner: {
                heading: document.getElementById('hero-heading').value,
                subheading: document.getElementById('hero-subheading').value,
                callToActionText: document.getElementById('hero-cta-text').value,
                callToActionLink: document.getElementById('hero-cta-link').value,
                backgroundImage,
            }
        };
        
        updateContent(updatedData);
    });

    editQuizSectionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const quizImageInput = document.getElementById('quiz-image-upload');
        let image = allContentData.quizSection?.image;
        
        if (quizImageInput.files.length > 0) {
            const uploadedImage = await uploadContentImage(quizImageInput);
            if (uploadedImage) {
                image = uploadedImage;
            }
        }
        
        const updatedData = {
            quizSection: {
                heading: document.getElementById('quiz-heading').value,
                subheading: document.getElementById('quiz-subheading').value,
                buttonText: document.getElementById('quiz-button-text').value,
                buttonLink: document.getElementById('quiz-button-link').value,
                image,
                steps: [
                    document.getElementById('quiz-step-1').value,
                    document.getElementById('quiz-step-2').value,
                    document.getElementById('quiz-step-3').value
                ]
            }
        };
        updateContent(updatedData);
    });

    // In the consultation section form submission handler
editConsultationSectionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const consultationImageInput = document.getElementById('consultation-image-upload');
    const consultationPreviewImage = document.getElementById('consultation-preview-image');
    let image = allContentData.consultationSection?.image; // Use 'image' consistently
    
    if (consultationImageInput.files.length > 0) {
        const uploadedImage = await uploadContentImage(consultationImageInput);
        if (uploadedImage) {
            image = uploadedImage;
        }
    }
        
    const updatedData = {
        consultationSection: {
            heading: document.getElementById('consultation-heading').value,
            subheading: document.getElementById('consultation-subheading').value,
            buttonText: document.getElementById('consultation-button-text').value,
            buttonLink: document.getElementById('consultation-button-link').value,
            image, // Use 'image' consistently
            points: [
                document.getElementById('consultation-point-1').value,
                document.getElementById('consultation-point-2').value,
                document.getElementById('consultation-point-3').value
            ]
        }
    };
    updateContent(updatedData);
});

    editEducationSectionForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const educationImageInput = document.getElementById('education-image-upload');
        let backgroundImage = allContentData.educationSection?.backgroundImage;
        
        if (educationImageInput.files.length > 0) {
            const uploadedImage = await uploadContentImage(educationImageInput);
            if (uploadedImage) {
                backgroundImage = uploadedImage;
            }
        }
        
        const updatedData = {
            educationSection: {
                heading: document.getElementById('education-heading').value,
                subheading: document.getElementById('education-subheading').value,
                backgroundImage,
                cards: [
                    { 
                        title: document.getElementById('education-card1-title').value, 
                        description: document.getElementById('education-card1-desc').value 
                    },
                    { 
                        title: document.getElementById('education-card2-title').value, 
                        description: document.getElementById('education-card2-desc').value 
                    },
                    { 
                        title: document.getElementById('education-card3-title').value, 
                        description: document.getElementById('education-card3-desc').value 
                    },
                ]
            }
        };
        
        updateContent(updatedData);
    });

    editFooterSectionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updatedData = {
            footer: {
                about: document.getElementById('footer-about').value,
                shopLinks: document.getElementById('footer-shop-links').value.split(',').map(link => link.trim()),
                supportLinks: document.getElementById('footer-support-links').value.split(',').map(link => link.trim()),
                newsletter: document.getElementById('footer-newsletter').value,
            }
        };
        updateContent(updatedData);
    });

    // =============================================
    // HEADER & NAVIGATION MANAGEMENT LOGIC
    // =============================================
    const editLogoForm = document.getElementById('edit-logo-form');
    const addNavLinkForm = document.getElementById('add-nav-link-form');
    const navLinksContainer = document.getElementById('nav-links-container');
    
    /**
     * Fetch and display navigation links
     */
    async function fetchNavLinks() {
        try {
            const response = await fetch('/api/nav');
            const navData = await response.json();
            
            // Set logo link
            document.getElementById('logo-link').value = navData.logoLink || '';
            
            // Clear and render nav links
            navLinksContainer.innerHTML = '';
            if (navData.navLinks && navData.navLinks.length > 0) {
                navData.navLinks.forEach((link, index) => {
                    const linkItem = document.createElement('div');
                    linkItem.classList.add('nav-link-item');
                    linkItem.innerHTML = `
                        <label>Text:</label><input type="text" value="${link.text}" data-index="${index}">
                        <label>URL:</label><input type="text" value="${link.url}" data-index="${index}">
                        <button class="remove-link-btn" data-index="${index}">Remove</button>
                    `;
                    navLinksContainer.appendChild(linkItem);
                });
            }
        } catch (error) {
            console.error('Error fetching navigation links:', error);
        }
    }

    // Update logo link
    editLogoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const logoLink = document.getElementById('logo-link').value;
        
        try {
            const response = await fetch('/api/navLinks/logo', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ logoLink }),
            });
            
            if (response.ok) {
                alert('Logo link updated successfully!');
                fetchNavLinks();
            } else {
                alert('Failed to update logo link.');
            }
        } catch (error) {
            console.error('Error updating logo link:', error);
        }
    });

    // Add new navigation link
    addNavLinkForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = document.getElementById('new-link-text').value;
        const url = document.getElementById('new-link-url').value;
        
        if (!text || !url) return alert('Both text and URL are required.');

        try {
            const response = await fetch('/api/navLinks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, url }),
            });
            
            if (response.ok) {
                alert('New link added successfully!');
                addNavLinkForm.reset();
                fetchNavLinks();
            } else {
                alert('Failed to add new link.');
            }
        } catch (error) {
            console.error('Error adding new link:', error);
        }
    });

    // Remove navigation link
    navLinksContainer.addEventListener('click', async (e) => {
        if (e.target.classList.contains('remove-link-btn')) {
            const index = e.target.dataset.index;
            
            if (confirm('Are you sure you want to remove this link?')) {
                try {
                    const response = await fetch('/api/navLinks/remove', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ index }),
                    });
                    
                    if (response.ok) {
                        alert('Link removed successfully!');
                        fetchNavLinks();
                    } else {
                        alert('Failed to remove link.');
                    }
                } catch (error) {
                    console.error('Error removing link:', error);
                }
            }
        }
    });

    // =============================================
    // INITIALIZATION
    // =============================================
    
    // Fetch initial data when page loads
    fetchProducts();
    fetchContent();
    fetchNavLinks();
});