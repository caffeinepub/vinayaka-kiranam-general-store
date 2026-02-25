# Specification

## Summary
**Goal:** Build a full-stack online delivery web app for "Vinayaka Kiranam & General Store" with customer, delivery partner, and admin panels, using a warm saffron-orange and deep green Indian kirana theme.

**Planned changes:**

### Visual Theme
- Saffron-orange and deep green color palette applied across all panels
- Card-based layouts, bold Hindi/English dual typography
- Store name "Vinayaka Kiranam & General Store" displayed prominently throughout

### Customer Panel
- Mobile number + simulated OTP registration and login; session persistence
- Product catalog with category grouping, search bar, and filters (category, price range, availability)
- Product cards showing name, image, price in ₹, unit, and Add to Cart button
- Shopping cart with real-time itemized totals, subtotal, delivery fee, and grand total in ₹
- Checkout flow: delivery address selection/entry, COD payment, immediate or scheduled delivery (date/time picker), order confirmation with order ID
- Real-time order tracking screen with status timeline (Pending → Confirmed → Preparing → Out for Delivery → Delivered) with timestamps and simulated map/route view
- Ratings and reviews prompt after delivery (1–5 stars + optional text for store and delivery partner)
- In-app notification bell with unread badge showing order status updates and promotions

### Delivery Partner Panel
- Mobile number + simulated OTP login
- Online/Offline availability toggle
- Active order view with customer address and simulated route display
- Order status update buttons: Accept → Picked Up → Delivered
- Earnings dashboard showing today's, this week's, and all-time earnings in ₹ with completed order counts and per-order breakdown

### Admin Panel
- Email or mobile number login (password-based)
- Product catalog management: add, edit, delete products (name, category, price in ₹, unit, image URL, availability toggle)
- Order management: view new/active orders, set prep time estimate, assign delivery partner, update order status
- Dashboard showing today's total orders and revenue in ₹
- Store settings: editable store name, logo URL, and tagline (persisted to backend and reflected on customer home screen)
- Create promotional notification/banner messages

### Backend
- Customer, delivery partner, and admin user models with authentication
- Product, category, order, cart, review, notification, and store settings data models
- All monetary values stored and served in ₹
- Simulated OTP flow (no external SMS service)
- Store settings endpoint consumed by customer home screen dynamically

**User-visible outcome:** Customers can browse the Vinayaka Kiranam product catalog, add items to cart, place COD orders with scheduled delivery, track orders in real time, and leave reviews. Delivery partners can manage availability, accept orders, and track earnings. Admins can manage products, orders, store branding, and send promotions — all within a vibrant Indian kirana-themed web app.
