# Jena Verity Store – Shop Management

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Product catalog with fields: name, category, price, quantity, photo, stock status (in stock / out of stock)
- Default products: chocolate, kukura, colddrink, pan, coffee, tea, biscuit, icecream
- Sales recording: each sale records product, quantity sold, amount, payment type (online/offline), timestamp
- Dashboard analytics:
  - Daily total earnings
  - Monthly total sales count and earnings
  - Yearly total sales count and earnings
- Inventory management: add/edit/delete products, update stock
- Payment tracking: online vs offline payment breakdown
- Admin login via authorization component
- Product photo upload via blob-storage component

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: product CRUD (name, category, price, quantity, photo blob ID, inStock), sales recording, analytics queries (daily/monthly/yearly earnings, payment breakdown)
2. Authorization for admin access
3. Blob storage for product photos
4. Frontend pages: Dashboard (analytics), Inventory (product list + add/edit modal), Sales (record sale, history), Payments (breakdown)
5. Sample products seeded in frontend
