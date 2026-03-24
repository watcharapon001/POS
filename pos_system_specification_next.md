# 🧾 POS System Specification (Next.js + Supabase)

## 1. Project Overview

### 1.1 Objective
Develop a web-based Point of Sale (POS) system using Next.js and Supabase that enables retail businesses to efficiently manage sales, inventory, and reporting.

### 1.2 Target Users
- Small to medium retail businesses
- Coffee shops / restaurants
- Convenience stores

### 1.3 Key Goals
- Fast and intuitive selling interface
- Real-time inventory tracking
- Accurate financial reporting
- Scalable architecture for future enhancements

---

## 2. Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Zustand (State Management)

### Backend
- Supabase (Backend-as-a-Service)
  - PostgreSQL Database
  - Supabase Auth
  - Supabase Storage
  - Supabase Realtime

---

## 3. System Architecture

### 3.1 High-Level Architecture
- Client: Next.js (SSR + CSR hybrid)
- API Layer: Supabase Client SDK
- Database: PostgreSQL (managed by Supabase)

### 3.2 Architecture Pattern
- Feature-based folder structure
- Separation of concerns:
  - UI Layer
  - State Layer
  - Service Layer
  - Data Layer

---

## 4. User Roles & Permissions

### 4.1 Admin
- Manage products
- View reports
- Manage users
- Configure system settings

### 4.2 Cashier
- Create orders
- Process payments
- View basic sales history

---

## 5. Functional Requirements

### 5.1 Authentication & Authorization

#### Features
- User login/logout
- Role-based access control (RBAC)

#### Requirements
- Use Supabase Auth
- JWT-based session handling
- Protect routes based on role

---

### 5.2 Product Management

#### Features
- Create product
- Update product
- Delete product
- List products

#### Fields
- id (UUID)
- name (string)
- price (decimal)
- stock (integer)
- barcode (string)
- category_id (UUID)
- image_url (string)
- created_at (timestamp)

#### Optional
- Product variants (size, add-ons)

---

### 5.3 Category Management

#### Features
- Create category
- Update category
- Delete category
- List categories

#### Fields
- id
- name

---

### 5.4 POS Selling Module

#### Features
- Search products (name / barcode)
- Add product to cart
- Update quantity
- Remove item from cart
- Calculate total price

#### Requirements
- Real-time UI updates
- Optimized for speed (low latency)

---

### 5.5 Cart Management

#### Fields
- product_id
- quantity
- price
- subtotal

#### Logic
- subtotal = price * quantity
- total = sum(subtotals)

---

### 5.6 Payment Module

#### Payment Methods
- Cash
- QR Payment (PromptPay)

#### Features
- Input received amount
- Calculate change
- Mark order as paid

#### Fields
- payment_method
- paid_amount
- change_amount
- status (paid/unpaid)

---

### 5.7 Order Management

#### Features
- Create order
- Store order items
- View order history

#### Fields (Orders)
- id
- total_amount
- payment_method
- status
- created_at

#### Fields (OrderItems)
- id
- order_id
- product_id
- quantity
- price

---

### 5.8 Receipt Generation

#### Features
- Display receipt after payment
- Download as PDF (optional)

#### Content
- Store name
- Order ID
- Date/Time
- Items list
- Total
- Payment method

---

### 5.9 Inventory Management

#### Features
- Deduct stock after sale
- Track stock levels
- Low stock alert

#### Logic
- stock = stock - quantity_sold

---

### 5.10 Reporting Module

#### Reports
- Daily sales
- Monthly sales
- Top-selling products

#### Metrics
- total revenue
- number of orders
- average order value

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Page load < 2 seconds
- POS interaction latency < 200ms

### 6.2 Usability
- Simple UI
- Mobile/tablet responsive

### 6.3 Reliability
- Data consistency
- Error handling

### 6.4 Security
- Role-based access control
- Secure API calls

---

## 7. Database Design (Supabase)

### Tables

#### users
- id (UUID)
- email
- role

#### products
- id
- name
- price
- stock
- barcode
- category_id

#### categories
- id
- name

#### orders
- id
- total_amount
- payment_method
- status
- created_at

#### order_items
- id
- order_id
- product_id
- quantity
- price

---

## 8. API Design (Supabase)

### Example Queries

#### Get Products
- SELECT * FROM products

#### Create Order
- Insert into orders
- Insert into order_items

#### Update Stock
- UPDATE products SET stock = stock - qty

---

## 9. Folder Structure (Next.js)

```
/app
  /pos
  /products
  /orders
/components
/features
  /pos
  /products
  /orders
/services
/lib
  supabaseClient.ts
/store
  useCartStore.ts
```

---

## 10. Development Phases

### Phase 1 (MVP)
- Authentication
- Product CRUD
- POS Screen
- Cash Payment

### Phase 2
- Inventory
- Reports
- QR Payment

### Phase 3
- Multi-branch support
- Advanced analytics
- Offline mode

---

## 11. Future Enhancements

- Loyalty system
- Discount / promotion engine
- Integration with external ERP
- Mobile app version

---

## 12. Advanced System Design

---

# 🔥 12.1 ER Diagram (Database Design)

## Entities & Relationships

```
users (1) ────< (many) orders
orders (1) ────< (many) order_items
products (1) ────< (many) order_items
categories (1) ────< (many) products
```

## Detailed Schema

### users
- id (UUID, PK)
- email
- role (admin, cashier)

### categories
- id (UUID, PK)
- name

### products
- id (UUID, PK)
- name
- price
- stock
- barcode
- category_id (FK → categories.id)

### orders
- id (UUID, PK)
- user_id (FK → users.id)
- total_amount
- payment_method
- status
- created_at

### order_items
- id (UUID, PK)
- order_id (FK → orders.id)
- product_id (FK → products.id)
- quantity
- price

---

# 🔥 12.2 API Specification (REST)

## Auth

### POST /api/auth/login
Request:
```
{
  "email": "test@mail.com",
  "password": "123456"
}
```

Response:
```
{
  "access_token": "jwt",
  "user": { "id": "uuid", "role": "admin" }
}
```

---

## Products

### GET /api/products
Response:
```
[
  { "id": "1", "name": "Coffee", "price": 50 }
]
```

### POST /api/products
Request:
```
{
  "name": "Coffee",
  "price": 50,
  "stock": 100
}
```

---

## Orders

### POST /api/orders
Request:
```
{
  "items": [
    { "product_id": "1", "qty": 2 }
  ],
  "payment_method": "cash"
}
```

Response:
```
{
  "order_id": "uuid",
  "total": 100,
  "status": "paid"
}
```

---

# 🔥 12.3 UI Flow (POS Screen)

## Main Flow

1. Login
2. Open POS Screen
3. Search / Click Product
4. Add to Cart
5. Adjust Quantity
6. Click "Pay"
7. Select Payment Method
8. Confirm Payment
9. Show Receipt

## POS Layout

```
----------------------------------
| Product List | Cart            |
|--------------|----------------|
| Coffee       | Coffee x2      |
| Tea          | Total: 100     |
|              | [Pay Button]   |
----------------------------------
```

---

# 🔥 12.4 Clean Architecture (Next.js)

## Layers

### 1. Presentation (UI)
- React Components
- Pages (App Router)

### 2. Application (Use Cases)
- CreateOrder
- GetProducts

### 3. Domain
- Entities (Order, Product)
- Business Logic

### 4. Infrastructure
- Supabase Client
- API Calls

## Folder Structure

```
/src
  /app
  /modules
    /pos
      /application
      /domain
      /infrastructure
      /presentation
```

---

# 🔥 12.5 Supabase RLS (Production)

## Enable RLS

```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
```

## Policy: Users see only their orders

```sql
CREATE POLICY "Users can view own orders"
ON orders
FOR SELECT
USING (auth.uid() = user_id);
```

## Policy: Admin full access

```sql
CREATE POLICY "Admin full access"
ON orders
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  )
);
```

## Policy: Insert Order

```sql
CREATE POLICY "Insert own order"
ON orders
FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

---

## 13. Conclusion

This specification now includes production-level architecture, database design, API contracts, UI flow, and security policies ready for real-world implementation.

