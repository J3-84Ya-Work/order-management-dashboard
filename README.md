# Order Management Dashboard

**Live demo:** [order-management-dashboard-seven.vercel.app](https://order-management-dashboard-seven.vercel.app)

Sales-order and production tracking for a packaging-tape manufacturer: sales reps book orders, production sets need dates, management reads the numbers.

> Showcase build. Every company, customer, person and number is invented. It runs in the browser on demo data; nothing is sent to a server.

## What it does

- **Login by role** (admin, sales, production) with demo accounts on the sign-in screen.
- **Orders**: create multi-line orders against customer and product masters, track status from booked to dispatched, and generate a **branded order PDF** (jsPDF + autotable).
- **Production board**: pending lines with need dates set by production.
- **Masters**: customers and products with add, edit and delete.
- **Reports**: order status distribution, sales team performance by value, top clients and top products by value and quantity.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · jsPDF

## Run locally

```bash
npm install
npm run dev
```

---

Built by [Jatin Chourasiya](https://jatinchourasiya.com).
