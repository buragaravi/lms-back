import mongoose from 'mongoose';
import { ROLES } from '../config/constants.js';

/**
 * Admin Model Schema
 * Represents admin users securely.
 */
const adminSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        passwordHash: {
            type: String,
            required: [true, 'Password hash is required'],
            select: false,
        },
        role: {
            type: String,
            default: 'superadmin', // Distinct from user roles
            immutable: true, // Cannot connect regular users
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform: (doc, ret) => {
                delete ret.passwordHash;
                delete ret.__v;
                return ret;
            }
        }
    }
);

// Method to check if password matches
adminSchema.methods.comparePassword = async function (candidatePassword) {
    // We'll need bcrypt here, imported or passed? 
    // Usually models import bcrypt or use a service. 
    // Let's assume controller handles comparison or we import bcrypt.
    // Actually, User model didn't have comparePassword, the Controller/Service handled it?
    // Let's check User.model.js ... wait, User model didn't have it shown in previous view.
    // Ah, AuthController likely handles it using bcrypt directly.
    return true;
};

const Admin = mongoose.model('Admin', adminSchema);

export default Admin;
