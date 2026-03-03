# Hotel POS System - Setup Guide

Your Hotel POS system has been connected to MySQL database! Here's how to set it up:

## Prerequisites
- Node.js installed (download from https://nodejs.org/)
- MySQL Server installed and running (download from https://www.mysql.com/downloads/)

## Setup Steps

### 1. Install Dependencies
Open command prompt/terminal in this folder and run:
```
npm install
```

### 2. Start MySQL Server
Make sure MySQL is running on your system.

### 3. Update Database Credentials (if needed)
If your MySQL has a password, edit `server.js` line 15:
```javascript
password: 'your_mysql_password', // Change this if you have a password
```

Default: username=`root`, password=`` (empty)

### 4. Start the Server
In command prompt, run:
```
npm start
```

You should see:
```
Server running on http://localhost:3000
```

### 5. Open in Browser
Go to: http://localhost:3000

## Features
✓ Add/Delete menu items (recipes) - saves to MySQL
✓ Create bills and checkout - saves to MySQL database
✓ Sales history by date - retrieves from MySQL
✓ Daily sales total - calculated from MySQL
✓ Search items
✓ Print receipts
✓ Admin password protected delete function

## Database Structure
The app creates 2 tables automatically:
- **recipes**: Stores menu items (name, price, category, image)
- **sales**: Stores transaction records (date, time, total, items)

## Troubleshooting

**Error: Cannot connect to server**
- Make sure Node.js is running (you should see "Server running on http://localhost:3000")
- Browser might be serving from cache - try hard refresh (Ctrl+F5)

**Error: Database connection failed**
- Check if MySQL is running
- Verify username/password in server.js
- Make sure you don't have a MySQL password, or update server.js

**Port 3000 already in use**
- Edit server.js line 9 and change PORT to another number like 3001
- Then access http://localhost:3001

## Production Deployment
For deploying to live server:
1. Update MySQL credentials in server.js
2. Use a production database host instead of localhost
3. Set up SSL/HTTPS
4. Deploy to a hosting service (Heroku, AWS, etc.)

## Support
If you need help, check the error messages in:
- Browser console (F12 > Console tab)
- Terminal/Command prompt where server is running
