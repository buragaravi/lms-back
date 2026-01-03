import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from '../models/Admin.model.js';
import database from '../config/database.js';

dotenv.config();

async function seedAdmin() {
    try {
        await database.connect();
        console.log('Connected to database');

        const adminEmail = 'admin@lms.com';
        const adminUsername = 'admin';
        const password = 'adminpassword123';

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({
            $or: [{ email: adminEmail }, { username: adminUsername }]
        });

        if (existingAdmin) {
            console.log('Admin already exists. Updating password...');
            const passwordHash = await bcrypt.hash(password, 10);
            existingAdmin.passwordHash = passwordHash;
            await existingAdmin.save();
            console.log('Admin password updated successfully');
        } else {
            console.log('Creating default admin...');
            const passwordHash = await bcrypt.hash(password, 10);

            const admin = new Admin({
                username: adminUsername,
                email: adminEmail,
                passwordHash,
                role: 'superadmin'
            });

            await admin.save();
            console.log('Default admin created successfully');
        }

        console.log('-----------------------------------');
        console.log('Credentials:');
        console.log(`Email/Username: ${adminEmail} / ${adminUsername}`);
        console.log(`Password: ${password}`);
        console.log('Login URL: /admin/login');
        console.log('-----------------------------------');

    } catch (error) {
        console.error('Error seeding admin:', error);
    } finally {
        await database.disconnect();
        process.exit(0);
    }
}

seedAdmin();
