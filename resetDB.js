const mongoose = require('mongoose');
const { Content } = require('./server');

async function resetDatabase() {
    try {
        await mongoose.connect('mongodb://localhost:27017/perfume_website_db');
        
        // Remove all content to clear old image references
        await Content.deleteMany({});
        
        console.log('Database reset successfully! All old image references removed.');
        process.exit(0);
    } catch (error) {
        console.error('Error resetting database:', error);
        process.exit(1);
    }
}

resetDatabase();