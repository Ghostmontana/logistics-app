# ShopVerse Logistics App — Technical Code Reference Guide (v2.0)

> **Document Type:** Microsoft Word (`.docx`) & Markdown Technical Documentation  
> **Word Document File:** [`CODE_EXPLANATION_GUIDE.docx`](./CODE_EXPLANATION_GUIDE.docx)  
> **Platform:** React Native (TypeScript + Expo) & Django REST Framework (Python + SQLite)

---

## 1. System Overview & Core Capabilities

1. **Role-Based Access Control (RBAC)**:
   - Three distinct roles: **Customer**, **Sales Person**, and **Admin**.
   - Admin credential key required: `ADMIN2026`.
   - Sales credential key required: `SALES2026`.
   - **The Admin Panel is completely removed from the navigation bar for normal customers and sales persons.**
2. **Customer-Sales Chat & Bargaining Engine**:
   - Customers can chat with their assigned logistics sales representative.
   - **Bargain on Price**: Customers can select equipment and submit proposed discount offers.
   - Sales reps can review, approve, or counter-offer.
   - Approved offers provide a one-tap button to add the item to cart at the negotiated deal price!
3. **Real-time Delivery Inquiries**:
   - Customers can select an active dispatch order and ask the dispatcher for the courier's real-time stage.

---

## 2. Role Permissions & Screen Matrix

| Role | Required Key | Visible Navigation Tabs | Permissions & Actions |
| :--- | :--- | :--- | :--- |
| **Customer** | *None (Open signup)* | 🏠 **Shop** \| 💬 **Chat & Deals** \| 🛒 **Cart** \| 📦 **Orders** | Browse catalog, propose bargain deals, track deliveries, checkout. **Admin panel is hidden.** |
| **Sales Person** | `SALES2026` | 💬 **Deals & Chat** \| 📦 **Dispatches** \| 🏠 **Catalog** | Review bargain offers, authorize discount deals, update customers on dispatch stages. |
| **Admin** | `ADMIN2026` | ⚙️ **Admin** \| 🏠 **Shop** \| 💬 **Chat Monitor** \| 📦 **Orders** | Full warehouse operations, add products to database, monitor security audit logs. |

---

## 3. Frontend Architecture (`frontend/`)

### 3.1 [`App.tsx`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/frontend/App.tsx)
- **Authentication Guard**: If `user == null`, displays `<AuthScreen />`.
- **Role-Based Bottom Tabs**: Dynamically renders navigation buttons corresponding strictly to the authenticated user's role.
- **Admin Isolation**: Enforces an explicit role check guarding `AdminScreen` so unauthorized users cannot access it.
- **User Header**: Displays the active role pill (`👤 Customer`, `💼 Sales Rep`, `⚙️ Admin`), current username, and **Log Out** button.

### 3.2 [`src/screens/AuthScreen.tsx`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/frontend/src/screens/AuthScreen.tsx)
- Provides **Sign In** and **Create Account** modes.
- Role Picker during registration: Customer, Sales Person, or Admin.
- Security Key field: Validates `SALES2026` or `ADMIN2026` for staff registration.
- **One-Tap Quick Demo Logins**: Includes instant test buttons for Customer (`john_customer`), Sales Rep (`sales_sarah`), and Admin (`admin`).

### 3.3 [`src/screens/ChatScreen.tsx`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/frontend/src/screens/ChatScreen.tsx)
- **Live Chat Stream**: Real-time message bubbles differentiated by role colors.
- **🤝 Bargain on Product**: Modal picker allowing customers to pick equipment and enter a proposed purchase price.
- **Bargain Card**: Renders proposed offer, approval status (`APPROVED BY SALES`), and a button: `Add at Deal Price`.
- **🚚 Ask Delivery Status**: Modal picker allowing customers to query the dispatcher on order transit progress.
- **Topic Filter Tabs**: Instant filtering by **All Messages**, **Bargains**, or **Delivery Status**.

### 3.4 [`src/context/AuthContext.tsx`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/frontend/src/context/AuthContext.tsx)
- Stores active session (`user`), `login()`, `register()`, `logout()`, and `quickLoginAs()`.

### 3.5 [`src/types/index.ts`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/frontend/src/types/index.ts)
- Adds `UserRole`, `AuthUser`, and `ChatMessage` interfaces.

---

## 4. Backend Architecture (`backend/`)

### 4.1 [`store/models.py`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/backend/store/models.py)
- **`UserProfile`**: 1-to-1 extension of Django's `User` model storing `role` (`'customer'`, `'sales'`, `'admin'`) and contact info.
- **`ChatMessage`**: Database entity tracking conversation history, `topic` (`'general'`, `'bargain'`, `'delivery'`), `offer_price`, and `offer_status` (`'none'`, `'pending'`, `'accepted'`, `'declined'`).

### 4.2 [`store/views.py`](file:///c:/Users/emman/OneDrive/Desktop/mobile%20apps/logistics%20app/project/backend/store/views.py)
- **`register_user()`**: Creates user profile and enforces credential key checks (`ADMIN2026` / `SALES2026`).
- **`login_user()`**: Validates password, logs security events, and returns role permissions.
- **`ChatMessageViewSet`**: REST API for messages with auto-response negotiation logic.

---

## 5. How to Test All Roles

1. Open the app in your phone or simulator.
2. Tap **`👤 Customer`** demo button:
   - Notice the **Admin tab is completely gone!**
   - Tap **`Chat & Deals`** -> Tap **`🤝 Bargain on Product`** -> Choose a scanner and offer $215.00 -> Submit!
   - Tap **`🚚 Ask Delivery Status`** -> Select an order to query dispatch.
3. Tap **`Log Out`** at the top right.
4. Tap **`💼 Sales Rep`** demo button:
   - Notice the sales portal: view customer bargains and dispatch queues.
5. Tap **`Log Out`** -> Tap **`⚙️ Admin`** demo button:
   - Full Operations Dashboard, inventory management, and security audit logs!
it is ghost_5 username
Password GHOST123yh
