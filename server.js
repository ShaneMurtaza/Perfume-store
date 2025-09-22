const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure Multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadsDir = 'uploads/';
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir);
        }
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/perfume_website_db')
    .then(() => console.log('Connected to MongoDB...'))
    .catch(err => console.error('Could not connect to MongoDB:', err));

// Define the Product schema and model
const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    description: String,
    imageUrls: [String],
});
const Product = mongoose.model('Product', productSchema);

// Define the Content schema and model
const contentSchema = new mongoose.Schema({
    heroBanner: {
        heading: String,
        subheading: String,
        callToActionText: String,
        callToActionLink: String,
        backgroundImage: String,
    },
    quizSection: {
        heading: String,
        subheading: String,
        buttonText: String,
        buttonLink: String,
        image: String,
        steps: [String]
    },
    consultationSection: {
        heading: String,
        subheading: String,
        buttonText: String,
        buttonLink: String,
        image: String, // CHANGE FROM backgroundImage TO image
        points: [String]
    },
    educationSection: {
        heading: String,
        subheading: String,
        backgroundImage: String,
        cards: [{
            title: String,
            description: String,
        }]
    },
    footer: {
        about: String,
        shopLinks: [String],
        supportLinks: [String],
        newsletter: String,
    },
});
const Content = mongoose.model('Content', contentSchema);

// Schema for header and navigation links
const navSchema = new mongoose.Schema({
    logoLink: String,
    navLinks: [{ text: String, url: String }],
});
const Nav = mongoose.model('Nav', navSchema);

// Default content to prevent errors
const defaultContent = {
    heroBanner: {
        heading: 'Welcome to Scented Dreams',
        subheading: 'Discover Luxury Fragrances',
        callToActionText: 'Shop Now',
        callToActionLink: '#',
        backgroundImage: ''
    },
    quizSection: {
        heading: 'Find Your Perfect Scent',
        subheading: 'Take our quiz to discover fragrances tailored to your preferences',
        buttonText: 'Take the Quiz',
        buttonLink: '#quiz',
        image: '',
        steps: [
            'Answer a few questions about your scent preferences',
            'We analyze your choices',
            'Receive personalized fragrance recommendations'
        ]
    },
    consultationSection: {
        heading: 'Virtual Consultation',
        subheading: 'Get expert advice from our fragrance specialists',
        buttonText: 'Book Now',
        buttonLink: '#consultation',
        image: '', // CHANGE FROM backgroundImage TO image
        points: [
            'One-on-one video consultation',
            'Personalized fragrance recommendations',
            'Expert advice on scent pairing'
        ]
    },
    educationSection: {
        heading: 'Fragrance Education',
        subheading: 'Learn about the art and science of perfumery',
        backgroundImage: '',
        cards: [
            {
                title: 'Fragrance Families',
                description: 'Understand the different categories of scents'
            },
            {
                title: 'Notes Explained',
                description: 'Learn about top, middle, and base notes'
            },
            {
                title: 'Scent Longevity',
                description: 'How to make your fragrance last longer'
            }
        ]
    },
    footer: {
        about: 'Scented Dreams offers luxury fragrances for every occasion. Discover your signature scent today.',
        shopLinks: ["Women's", "Men's", "Unisex", "New Arrivals"],
        supportLinks: ["Contact Us", "Shipping", "Returns", "FAQ"],
        newsletter: 'Subscribe to our newsletter for exclusive offers and new product updates.'
    }
};

// Ensure uploads directory exists
const uploadsDir = 'uploads/';
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// API to add a new product with multiple images
app.post('/api/products', upload.array('images', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).send('No image files uploaded.');
        }

        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        const { name, price, description } = req.body;

        const newProduct = new Product({
            name,
            price,
            description,
            imageUrls,
        });

        await newProduct.save();
        res.status(201).json(newProduct);
    } catch (err) {
        console.error('Error adding product:', err);
        res.status(500).send(err);
    }
});

// API to get all products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to get a single product by ID
app.get('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).send('Product not found');
        }
        res.json(product);
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to get navigation links
app.get('/api/navLinks', async (req, res) => {
    try {
        const navData = await Nav.findOne({});
        if (!navData) {
            const defaultNav = {
                logoLink: '#',
                navLinks: [
                    { text: 'Home', url: '#' },
                    { text: 'Shop', url: '#' }
                ]
            };
            return res.json(defaultNav);
        }
        res.json(navData);
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to update a product with new data and optional new images
app.put('/api/products/:id', upload.array('images', 10), async (req, res) => {
    try {
        const { name, price, description, existingImageUrls } = req.body;
        const newImageUrls = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

        const updatedImageUrls = existingImageUrls ? JSON.parse(existingImageUrls).concat(newImageUrls) : newImageUrls;

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, price, description, imageUrls: updatedImageUrls },
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).send('Product not found');
        }
        res.status(200).json(updatedProduct);
    } catch (err) {
        console.error('Error updating product:', err);
        res.status(500).send(err);
    }
});

// API to delete a product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const result = await Product.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).send('Product not found');
        }
        res.status(200).send('Product deleted successfully');
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to get content (for the homepage)
app.get('/api/content', async (req, res) => {
    try {
        let content = await Content.findOne({});
        if (!content) {
            // Create default content if none exists
            content = new Content(defaultContent);
            await content.save();
        }
        res.json(content);
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to update content (for the admin panel)
app.put('/api/content', async (req, res) => {
    try {
        const updatedContent = await Content.findOneAndUpdate({}, req.body, { new: true, upsert: true });
        res.status(200).json(updatedContent);
    } catch (err) {
        res.status(500).send(err);
    }
});

// API to upload a single image (for content sections)
app.post('/api/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file uploaded.' });
        }
        
        const imageUrl = `/uploads/${req.file.filename}`;
        res.status(200).json({ imageUrl });
    } catch (err) {
        console.error('Error uploading image:', err);
        res.status(500).json({ error: err.message });
    }
});

// Create default content endpoint
app.post('/api/content/default', async (req, res) => {
    try {
        const defaultContent = {
            heroBanner: {
                heading: 'Welcome to Scented Dreams',
                subheading: 'Discover Luxury Fragrances',
                callToActionText: 'Shop Now',
                callToActionLink: '#',
                backgroundImage: ''
            },
            quizSection: {
                heading: 'Find Your Perfect Scent',
                subheading: 'Take our quiz to discover fragrances tailored to your preferences',
                buttonText: 'Take the Quiz',
                buttonLink: '#quiz',
                image: '',
                steps: [
                    'Answer a few questions about your scent preferences',
                    'We analyze your choices',
                    'Receive personalized fragrance recommendations'
                ]
            },
            consultationSection: {
                heading: 'Virtual Consultation',
                subheading: 'Get expert advice from our fragrance specialists',
                buttonText: 'Book Now',
                buttonLink: '#consultation',
                backgroundImage: '',
                points: [
                    'One-on-one video consultation',
                    'Personalized fragrance recommendations',
                    'Expert advice on scent pairing'
                ]
            },
            educationSection: {
                heading: 'Fragrance Education',
                subheading: 'Learn about the art and science of perfumery',
                backgroundImage: '',
                cards: [
                    {
                        title: 'Fragrance Families',
                        description: 'Understand the different categories of scents'
                    },
                    {
                        title: 'Notes Explained',
                        description: 'Learn about top, middle, and base notes'
                    },
                    {
                        title: 'Scent Longevity',
                        description: 'How to make your fragrance last longer'
                    }
                ]
            },
            footer: {
                about: 'Scented Dreams offers luxury fragrances for every occasion. Discover your signature scent today.',
                shopLinks: ["Women's", "Men's", "Unisex", "New Arrivals"],
                supportLinks: ["Contact Us", "Shipping", "Returns", "FAQ"],
                newsletter: 'Subscribe to our newsletter for exclusive offers and new product updates.'
            }
        };

        const content = await Content.findOneAndUpdate({}, defaultContent, { 
            new: true, 
            upsert: true 
        });
        res.status(200).json(content);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API to get navigation links
app.get('/api/nav', async (req, res) => {
    try {
        const navData = await Nav.findOne({});
        if (!navData) {
            const defaultNav = {
                logoLink: '#',
                navLinks: [
                    { text: 'Home', url: '#' },
                    { text: 'Shop', url: '/shop' },
                ]
            };
            await new Nav(defaultNav).save();
            return res.json(defaultNav);
        }
        res.json(navData);
    } catch (err) {
        res.status(500).send(err);
    }
});

app.post('/api/navLinks', async (req, res) => {
    try {
        const { text, url } = req.body;
        const navData = await Nav.findOneAndUpdate({}, { $push: { navLinks: { text, url } } }, { new: true, upsert: true });
        res.status(200).json(navData);
    } catch (err) {
        res.status(500).send(err);
    }
});

app.post('/api/navLinks/remove', async (req, res) => {
    try {
        const { index } = req.body;
        const navData = await Nav.findOne({});
        navData.navLinks.splice(index, 1);
        await navData.save();
        res.status(200).json(navData);
    } catch (err) {
        res.status(500).send(err);
    }
});

app.put('/api/navLinks/logo', async (req, res) => {
    try {
        const { logoLink } = req.body;
        const navData = await Nav.findOneAndUpdate({}, { logoLink }, { new: true, upsert: true });
        res.status(200).json(navData);
    } catch (err) {
        res.status(500).send(err);
    }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));