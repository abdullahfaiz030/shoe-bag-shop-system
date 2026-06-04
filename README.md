# 👟👜 Shoe & Bag Shop - POS & Inventory Management System

A state-of-the-art, premium Point of Sale (POS) and Inventory Management System customized for retail shoe and bag businesses. This system empowers shop owners with a visual real-time dashboard, fast POS checkout, integrated camera barcode scanning, customer profiles, and analytics reports.

---

## ✨ Key Features

- 📊 **Real-Time Dashboard**: Monitor today's sales, total products, low stock notifications, recent invoices, and customer metrics at a glance.
- 🛒 **Interactive Point of Sale (POS)**: Add products via click, live text search, or camera barcode scan. Apply percentage discounts, set custom payment methods (Cash, Card, Online), and print formatted, shop-branded invoices.
- 📷 **Integrated Barcode Scanning**: 
  - **Desktop/Laptop**: Supports standard USB hardware scanners.
  - **Mobile/Tablet**: Fully functional camera barcode scanning utilizing the device's back camera for direct item scanning without additional hardware.
- 📦 **Smart Inventory & Stock Movements**: Comprehensive product tracking including categories, colors, sizes, barcodes, buy prices, sell prices, and automatic stock deduction during checkout with stock movement logs.
- 👥 **Customer Management**: Build a customer directory with phone records, billing addresses, and order histories to personalize marketing and service.
- 📈 **Reports & Analytics**: Full analysis of earnings, profit margins, top-selling items, category distributions, and daily transaction details.
- 🌓 **Dynamic Theme Engine**: Smooth toggle between clean light mode and premium dark mode interfaces.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React (v18) | Component-based modern UI |
| **Styling** | Tailwind CSS | Sleek, harmonized utility-first styling |
| **Icons** | Lucide React | Clean, scalable vector outline icons |
| **Analytics** | Recharts | Smooth SVG charts for sales performance |
| **Backend** | Node.js + Express | Fast, asynchronous REST API service |
| **Database** | MySQL / MariaDB | Reliable relational database with transactions |
| **Auth** | JWT | Secure token-based user authentication |

---

## ⚙️ Prerequisites

Before installing the system, make sure you have:
1. **Node.js** (v16.x or newer) installed.
2. **MySQL Server** or **MariaDB** installed and running.
3. A web browser (Chrome, Edge, or Safari).

---

## 🚀 Quick Setup & Installation

### Step 1: Database Setup
1. Log into your MySQL instance (e.g. via phpMyAdmin, MySQL Workbench, or Command Line):
   ```sql
   CREATE DATABASE IF NOT EXISTS shoe_bag_shop;
   ```
2. Import the database schema from the root of this project:
   - Command Line:
     ```bash
     mysql -u your_username -p shoe_bag_shop < schema.sql
     ```
   - Or open [schema.sql](file:///e:/MY%20PROJECT/shoe-bag-shop/schema.sql) in your database administrator tool and execute the script.
   
*Note: The schema will automatically pre-populate the **Admin** user account and default product categories (Men Shoes, Women Shoes, Bags).*

---

### Step 2: Backend Server Configuration
1. Open the [server](file:///e:/MY%20PROJECT/shoe-bag-shop/server) folder and install the dependencies:
   ```bash
   cd server
   npm install
   ```
2. Verify or create your environment file [server/.env](file:///e:/MY%20PROJECT/shoe-bag-shop/server/.env):
   ```ini
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=shoe_bag_shop
   JWT_SECRET=mysecretkey12345
   ```
3. **Seed Initial Products** (Optional): Add mock high-quality shoe products to get started immediately:
   ```bash
   npm run seed
   ```
4. Start the server in Development mode:
   ```bash
   npm run dev
   ```

---

### Step 3: Frontend Client Configuration
1. Open the [client](file:///e:/MY%20PROJECT/shoe-bag-shop/client) folder and install the dependencies:
   ```bash
   cd ../client
   npm install
   ```
2. Start the React development server:
   ```bash
   npm start
   ```
3. The application will open automatically at [http://localhost:3000](http://localhost:3000).

---

## ⚡ One-Click Windows Launcher (Easiest Method)

To start both the client and server instantly without opening terminal windows or typing commands:
1. Ensure your local MySQL server is running.
2. Double-click the **`start-shop.bat`** file located in the project's root directory.
3. It will automatically run the backend API server, launch the frontend server, and open your web browser directly to the shop system within 6 seconds!

---

## 🔑 Default Login Credentials

Use the following pre-seeded credentials to log into the administrator dashboard:

- 👤 **Email**: `admin@shop.com`
- 🔑 **Password**: `admin123`

---

## 📱 Mobile Camera Barcode Scanning Setup

This application supports scanning barcodes directly via a smartphone or tablet camera.
To configure this:
1. Ensure your backend server and database are running on your computer.
2. The server script automatically listens on `0.0.0.0` (all network interfaces). When the server starts, note the **Network Access** IP printed in the terminal (e.g. `http://192.168.1.10:5000`).
3. Connect your mobile device to the **same Wi-Fi network** as your computer.
4. On your mobile browser, open `http://<your-computer-ip>:3000` (e.g. `http://192.168.1.10:3000`).
5. Tap **Scan** in the POS interface and grant camera permissions to start scanning product barcodes instantly!

---

## 📦 Production Deployment

To package and compile the system for a shop production environment:
1. **Frontend compilation**:
   ```bash
   cd client
   npm run build
   ```
   This generates a static optimized `build` folder that can be served via Nginx, Apache, or Node.js.
2. **Backend deployment**:
   Ensure `NODE_ENV` is set to `production` and serve using a process manager like **PM2**:
   ```bash
   cd server
   npm install -g pm2
   pm2 start server.js --name "shoe-bag-shop-backend"
   ```
