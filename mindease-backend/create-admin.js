/**
 * Create Admin User Script
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// User Schema inline (simplified)
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['user', 'counselor', 'admin'], default: 'user' },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Check if admin exists
    const existingAdmin = await User.findOne({ email: 'admin@mindease.com' });
    
    if (existingAdmin) {
      console.log('ℹ Admin user already exists, updating role...');
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('✓ Admin role updated successfully');
    } else {
      // Create new admin
      const admin = await User.create({
        name: 'Admin User',
        email: 'admin@mindease.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('✓ Admin user created successfully');
    }

    console.log('\nAdmin credentials:');
    console.log('  Email: admin@mindease.com');
    console.log('  Password: admin123');
    console.log('  Role: admin\n');

    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

createAdmin();
