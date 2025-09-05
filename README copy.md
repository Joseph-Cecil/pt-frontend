# 🎨 SwiftGH Deliveries - Frontend

A modern, responsive React frontend for a food delivery platform that connects customers with local shops and delivery personnel in Ghana.

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Components](#components)
- [Pages](#pages)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Key Features Implemented](#key-features-implemented)
- [Future Features](#future-features)

## 🎯 Overview

SwiftGH Deliveries frontend provides an intuitive user interface for:
- **Customer Experience**: Browse shops, place orders, track deliveries
- **Shop Management**: Restaurant owners can manage their shops and menus
- **Delivery Dashboard**: Delivery personnel can manage assigned orders
- **Admin Panel**: Super admin can oversee the entire platform
- **Mobile-First Design**: Optimized for mobile devices with responsive design

## 🛠 Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **State Management**: React Query + Zustand
- **UI Components**: Radix UI + Custom components
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React + Tabler Icons
- **Authentication**: Auth0 integration
- **Charts**: Recharts

## ✨ Features

### 🏠 Customer Features
- **Area-based Search**: Find shops by location
- **Menu Browsing**: View restaurant menus with images
- **Smart Cart**: Add items with quantity controls
- **Custom Orders**: Request items not on the menu
- **Order Tracking**: Real-time order status updates
- **User Profiles**: Manage delivery information
- **Mobile-Responsive**: Optimized for all devices

### 🏪 Shop Owner Features
- **Restaurant Management**: Create and manage restaurant profiles
- **Menu Management**: Add, edit, and organize menu items
- **Order Management**: View and update order status
- **Analytics Dashboard**: Track sales and performance
- **Image Upload**: Cloudinary integration for photos

### 🚚 Delivery Personnel Features
- **Order Dashboard**: View assigned orders
- **Status Updates**: Update delivery progress
- **Area Management**: Work within assigned areas
- **Order History**: Track completed deliveries

### 👑 Admin Features
- **User Management**: Manage all user accounts
- **Restaurant Oversight**: Monitor all restaurants
- **Order Analytics**: System-wide order insights
- **Role Management**: Assign and update user roles

## 📁 Project Structure

```
frontend/src/
├── api/                    # API integration layer
├── auth/                   # Authentication components
├── components/             # Reusable UI components
│   ├── ui/                # Base UI components (Radix UI)
│   ├── charts/            # Chart components
│   └── ...                # Custom components
├── config/                 # Configuration files
├── forms/                  # Form components
├── layouts/                # Layout components
├── pages/                  # Page components
├── types.ts               # TypeScript type definitions
└── utils/                 # Utility functions
```

## 🧩 Key Components

### Core Components
- **MenuItems**: Enhanced menu item display with cart controls
- **OrderSummary**: Cart management with real-time updates
- **SearchBar**: Intelligent search with area filtering
- **CheckoutButton**: Streamlined checkout process
- **RestaurantInfo**: Restaurant details and information

### UI Components
- **Button**: Customizable button component
- **Card**: Content container with variants
- **Dialog**: Modal and popup components
- **Form**: Form components with validation
- **Input**: Input fields with various types

## 📄 Pages

### Public Pages
- **Homepage**: Landing page with hero section
- **LoginPage**: User authentication
- **SearchAreaPage**: Area selection and shop discovery
- **SearchPage**: Restaurant search results
- **DetailPage**: Restaurant menu and ordering
- **StaticDelivery**: Custom order placement

### Protected Pages
- **UserProfilePage**: User profile management
- **OrderStatusPage**: Order tracking
- **ManageRestaurantPage**: Restaurant management
- **DeliveryDashboard**: Delivery personnel interface
- **SuperAdminDashboard**: Admin panel

## 🚀 Setup & Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🔧 Environment Variables

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_AUTH0_DOMAIN=your-auth0-domain
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_AUTH0_AUDIENCE=your-auth0-audience
```

## 🎯 Key Features Implemented

### 🛒 Enhanced Shopping Experience
- **Smart Cart System**: Intuitive add-to-cart with quantity controls
- **Visual Feedback**: Animated success states and loading indicators
- **Mobile Cart**: Floating cart button with modal interface
- **Custom Items**: Add items not on restaurant menus
- **Real-time Updates**: Live cart and order status updates

### 🔍 Advanced Search & Discovery
- **Area-based Search**: Find restaurants by location
- **Auto-results**: Immediate results without search button press
- **Shop Selection**: Direct navigation to restaurant pages
- **Filter System**: Cuisine and category filtering

### 📱 Mobile-First Design
- **Responsive Layout**: Optimized for all screen sizes
- **Touch-friendly**: Large buttons and touch targets
- **Mobile Navigation**: Collapsible navigation and mobile menus
- **Keyboard Handling**: Proper mobile keyboard behavior

## 🔮 Future Features

### 🎯 High Priority
- **Real-time Notifications**: WebSocket integration
- **Payment Integration**: Stripe/Paystack payment gateway
- **Order Tracking Map**: Live delivery tracking
- **Offline Support**: PWA capabilities
- **Dark Mode**: Theme switching

### 🚀 Medium Priority
- **Advanced Search**: Elasticsearch-powered search
- **Recommendation Engine**: ML-based recommendations
- **Social Features**: Reviews and ratings
- **Loyalty Program**: Points and rewards
- **Multi-language**: Localization support

### 💡 Nice to Have
- **AR Menu**: Augmented reality menu viewing
- **Chat Support**: In-app customer support
- **Gamification**: Achievement system
- **Advanced Analytics**: Customer insights
- **Progressive Web App**: Full PWA implementation

## 🎨 Design System

### Color Palette
- **Primary**: Orange (#f97316) - Ghanaian-inspired
- **Secondary**: Green (#10b981) - Success states
- **Accent**: Blue (#3b82f6) - Information
- **Neutral**: Gray scale for text and backgrounds

### Typography
- **Headings**: Bold, clear hierarchy
- **Body**: Readable font sizes
- **Icons**: Lucide React icon system

## 🧪 Testing

```bash
# Run linting
npm run lint

# Type checking
npx tsc --noEmit

# Build verification
npm run build
```

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Joseph Cecil Odoi**

---

*Built with ❤️ for the Ghanaian delivery ecosystem*