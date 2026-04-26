This project is a full-stack prototype of a **Home Services Provider Platform** (similar to Urban Company or TaskRabbit). It was designed and developed to demonstrate real-world system architecture, robust backend logic, and clean user interface design. 

The core problem this system solves is connecting two distinct user roles—**Customers** and **Service Providers**—while managing the complex lifecycle of a digital booking. 

The platform tackles standard CRUD operations but focuses heavily on handling critical business logic constraints:
* **Slot Management:** Customers can dynamically browse available services (like Plumbing or Home Cleaning) and request specific time blocks.
* **Idempotency & Concurrency:** The backend is engineered to handle race conditions where two customers attempt to book the same provider simultaneously. Transactions strictly enforce availability to ensure zero double-booking overlap.
* **Provider Workflow:** Service providers receive real-time visibility into their requested bookings and have the authority to Accept, Reject, or Mark slots as Completed.

## 🌟 Features

* **Multi-Role System**: Distinct user interfaces and data views for `Customers` and `Providers`.
* **Zero Double-Bookings**: Atomic database transactions strictly enforce availability and prevent overlapping bookings.
* **Premium UI**: Custom "Glassmorphism" aesthetic built with Vanilla CSS and responsive design principles.
* **State Tracking**: Track service requests through the full lifecycle: `Requested` &rarr; `Accepted` &rarr; `Completed` (or `Rejected`).

## 🛠️ Technology Stack

* **Frontend:** Next.js (App Router), React, Vanilla CSS.
* **Backend:** Next.js Serverless API Routes.
* **Database:** SQLite (Used for the prototype to easily mock complex relational schemas without requiring Docker or external services).
