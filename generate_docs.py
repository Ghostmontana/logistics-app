import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('w:top', top), ('w:bottom', bottom), ('w:left', left), ('w:right', right)]:
        node = OxmlElement(m)
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def add_code_block(doc, code_text):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, "1E222D")
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    cell.width = Inches(6.5)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(code_text)
    run.font.name = "Consolas"
    run.font.size = Pt(9)
    run.font.color.rgb = RGBColor(226, 232, 240)
    doc.add_paragraph()

def add_callout(doc, text, title="NOTE"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, "EFF6FF")
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)
    cell.width = Inches(6.5)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    r_title = p.add_run(f"[{title}] ")
    r_title.bold = True
    r_title.font.name = "Segoe UI"
    r_title.font.size = Pt(10)
    r_title.font.color.rgb = RGBColor(37, 99, 235)
    
    r_text = p.add_run(text)
    r_text.font.name = "Segoe UI"
    r_text.font.size = Pt(10)
    r_text.font.color.rgb = RGBColor(30, 41, 59)
    doc.add_paragraph()

doc = Document()

# Page Margins
for sec in doc.sections:
    sec.top_margin = Inches(0.75)
    sec.bottom_margin = Inches(0.75)
    sec.left_margin = Inches(0.75)
    sec.right_margin = Inches(0.75)

# --- Title ---
p_title = doc.add_paragraph()
p_title.paragraph_format.space_before = Pt(10)
p_title.paragraph_format.space_after = Pt(2)
run_title = p_title.add_run("ShopVerse Logistics App")
run_title.bold = True
run_title.font.name = "Segoe UI"
run_title.font.size = Pt(26)
run_title.font.color.rgb = RGBColor(99, 102, 241)

p_sub = doc.add_paragraph()
p_sub.paragraph_format.space_after = Pt(18)
run_sub = p_sub.add_run("Technical Reference & Code Architecture Guide (v2.0 — Roles, Auth & Bargaining Chat)")
run_sub.font.name = "Segoe UI"
run_sub.font.size = Pt(13)
run_sub.font.color.rgb = RGBColor(100, 116, 139)

doc.add_heading("1. System Overview & New Features", level=1)
p_exec = doc.add_paragraph(
    "The ShopVerse Logistics platform includes three core pillars:\n"
    "1. Role-Based Access Control (RBAC): Differentiates between Customer, Sales Person, and Admin. "
    "The Admin panel is completely isolated and hidden from normal users and sales agents.\n"
    "2. Customer-Sales Chatting & Bargaining Engine: Real-time negotiation channel allowing customers to propose "
    "discounted offers on warehouse equipment, with live sales representative approval workflows.\n"
    "3. Live Delivery Tracking Inquiries: Direct connection between customers and dispatchers to query courier van "
    "location, package stages, and delivery estimates."
)
p_exec.style.font.name = "Segoe UI"

add_callout(
    doc,
    "Security Rule: Normal customers cannot sign up as Admin or Sales Rep without entering authenticated credentials keys "
    "(ADMIN2026 for Administrators and SALES2026 for Sales Representatives).",
    title="SECURITY & RBAC"
)

# --- Roles Table ---
doc.add_heading("2. Role Capabilities Matrix", level=1)
tbl_roles = doc.add_table(rows=4, cols=4)
tbl_roles.alignment = WD_TABLE_ALIGNMENT.CENTER
headers = ["Role", "Credentials Key", "Available Tabs / Screens", "Privileges"]
for i, h in enumerate(headers):
    c = tbl_roles.cell(0, i)
    set_cell_background(c, "312E81")
    p = c.paragraphs[0]
    r = p.add_run(h)
    r.bold = True
    r.font.name = "Segoe UI"
    r.font.color.rgb = RGBColor(255, 255, 255)

data_roles = [
    ("Customer", "None (Open)", "Shop, Chat & Deals, Cart, Orders", "Browse hardware, negotiate prices, track deliveries, checkout."),
    ("Sales Person", "SALES2026", "Deals & Chat, Dispatches, Catalog", "Negotiate deals, authorize discount prices, update customers on dispatch."),
    ("Admin", "ADMIN2026", "Admin Dashboard, Shop, Chat Monitor, Orders", "Manage inventory, view security audit logs, full platform control.")
]
for row_idx, data in enumerate(data_roles, start=1):
    for col_idx, val in enumerate(data):
        c = tbl_roles.cell(row_idx, col_idx)
        set_cell_background(c, "F8FAFC" if row_idx % 2 == 1 else "FFFFFF")
        p = c.paragraphs[0]
        r = p.add_run(val)
        r.font.name = "Segoe UI"
        r.font.size = Pt(9.5)

doc.add_paragraph()

# --- Code Explanations ---
doc.add_heading("3. Detailed Code Breakdown", level=1)

# AuthScreen
doc.add_heading("3.1 Authentication & Role Elevation: frontend/src/screens/AuthScreen.tsx", level=2)
doc.add_paragraph(
    "AuthScreen implements a strict registration and elevation hierarchy:\n"
    "• Initial Registration: Users can ONLY register as either a Customer (open) or a Sales Person (requires key SALES2026). "
    "Direct Admin registration is strictly prohibited.\n"
    "• Elevate to Admin Tab: To become an Administrator, an existing user must first have a Customer or Sales Person account. "
    "They then supply their credentials along with the Master Admin Authorization Key (ADMIN2026) to elevate their account.\n"
    "• Customer-Only Demo Preview: All Admin and Sales Person demo buttons have been removed. Only a single Customer Demo button "
    "is provided to quickly test storefront browsing, product bargaining, and parcel tracking."
)

# ChatScreen
doc.add_heading("3.2 Chat & Bargaining Platform: frontend/src/screens/ChatScreen.tsx", level=2)
doc.add_paragraph(
    "ChatScreen powers real-time interactions between customers and sales agents:\n"
    "• Bargain on Products Button: Opens a modal allowing customers to pick warehouse gear, enter an offer price, and submit.\n"
    "• Sales Offer Card: Shows proposed price, status (Pending / Approved / Countered), and a one-tap 'Add at Deal Price' button for approved bargains.\n"
    "• Delivery Status Button: Allows customers to select an active order to query the dispatcher for real-time transit stages.\n"
    "• Topic Filters: Instant filtering by 'All Messages', 'Bargains', and 'Delivery Status'."
)

add_code_block(doc, """// Snippet: Proposing a discounted rate in ChatScreen.tsx
const handleSendBargain = async () => {
  const offer = parseFloat(proposedPrice);
  const bargainMsg: Partial<ChatMessage> = {
    sender_name: user?.username,
    sender_role: user?.role,
    message: `Can you accept $${offer.toFixed(2)} for ${selectedProduct.name}?`,
    topic: 'bargain',
    product: selectedProduct.id,
    offer_price: offer,
    offer_status: 'pending',
  };
  await sendChatMessage(bargainMsg);
};""")

# App.tsx
doc.add_heading("3.3 App Shell & Dynamic Navigation: frontend/App.tsx", level=2)
doc.add_paragraph(
    "• Authentication Guard: If user is null, renders <AuthScreen />.\n"
    "• Role-Based Tabs:\n"
    "  - Customer: 🏠 Shop | 💬 Chat & Deals | 🛒 Cart | 📦 Orders\n"
    "  - Sales Rep: 💬 Deals & Chat | 📦 Dispatches | 🏠 Catalog\n"
    "  - Admin: ⚙️ Admin | 🏠 Shop | 💬 Chat Monitor | 📦 Orders\n"
    "• Admin Panel Isolation: AdminScreen component is completely inaccessible to normal customers and sales reps.\n"
    "• User Status Bar: Displays active role badge (e.g. [Sales Rep] sales_sarah) and a quick Log Out button."
)

# AuthContext.tsx
doc.add_heading("3.4 Authentication Context: frontend/src/context/AuthContext.tsx", level=2)
doc.add_paragraph(
    "Provides global session management:\n"
    "• user: Holds active profile (id, username, email, role, is_staff).\n"
    "• login(username, password): Authenticates with Django /api/auth/login/.\n"
    "• register(...): Validates role security keys with Django /api/auth/register/.\n"
    "• quickLoginAs(role): Fast-tracks testing by loading seeded accounts."
)

# Backend models.py
doc.add_heading("3.5 Backend Models: backend/store/models.py", level=2)
doc.add_paragraph(
    "• UserProfile: Relates 1-to-1 with django.contrib.auth.models.User to store user role ('customer', 'sales', 'admin') and contact info.\n"
    "• ChatMessage: Stores negotiation history: sender, receiver, message, topic ('general', 'bargain', 'delivery'), product relation, order relation, offer_price, and offer_status ('none', 'pending', 'accepted', 'declined').\n"
    "• Product & Order: Core logistics items and dispatch orders."
)

# Backend views.py
doc.add_heading("3.6 Backend API Logic: backend/store/views.py", level=2)
doc.add_paragraph(
    "• register_user(): Creates User and UserProfile, enforcing security key validation for privileged roles.\n"
    "• login_user(): Validates password, logs security events, and returns role permissions.\n"
    "• ChatMessageViewSet: Handles chat persistence and includes smart response rules (accepting bargain offers that meet threshold criteria).\n"
    "• SecurityLogViewSet: Tracks all logins, logouts, and failed attempts."
)

# Running instructions
doc.add_heading("4. How to Test the Entire System", level=1)
doc.add_paragraph(
    "1. Start Django Backend:\n"
    "   cd project/backend\n"
    "   python manage.py runserver\n\n"
    "2. Start Mobile Client:\n"
    "   cd project/frontend\n"
    "   npx expo start\n\n"
    "3. Test Customer Experience:\n"
    "   Tap '👤 Customer' demo login -> Notice Admin tab is gone! Go to 'Chat & Deals', tap 'Bargain on Product', propose an offer, and see the sales response.\n\n"
    "4. Test Sales Experience:\n"
    "   Tap 'Log Out' -> Tap '💼 Sales Rep' demo login -> See customer bargain queues and dispatch orders.\n\n"
    "5. Test Admin Experience:\n"
    "   Tap 'Log Out' -> Tap '⚙️ Admin' demo login -> Access the Admin Operations Dashboard and Security Audit Logs."
)

output_path = r"c:\Users\emman\OneDrive\Desktop\mobile apps\logistics app\project\CODE_EXPLANATION_GUIDE.docx"
doc.save(output_path)
print(f"Updated Word document saved at: {output_path}")
