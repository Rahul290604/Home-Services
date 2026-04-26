# Home Services Provider Platform Prototype

The local development Server is currently running at **http://localhost:3000**. 

## Changes Made

1. **System Layout:** Configured a modern Next.js 15+ environment under `C:\Users\Vipul\.gemini\antigravity\scratch\urban-company-clone`.
2. **Database:** Implemented an SQLite-backed data schema encompassing Users, Services, and Bookings.
3. **Concurrency Safety:** Added Database Transaction controls matching start and end times to prevent users from double-booking slots. 
4. **UI Design:** Created a glassmorphism-themed dual-dashboard in Vanilla CSS that allows switching between Customer actions (browsing and booking slots) and Provider actions (viewing incoming bookings and accepting/rejecting them).

## Verification Results

The automated system visually navigated through the dashboards and tested the end-to-end workflow successfully. 

![Automated UI booking verification test](/C:/Users/Vipul/.gemini/antigravity/brain/42c72ca6-7caf-4dac-bd13-bc15b76e6f33/urban_company_final_test_1777194886908.webp)

> [!TIP]
> You can visit `http://localhost:3000` to interact with the dashboards directly and try booking a time-slot to test the features!

## Scaling Architecture Strategy (Requested Document for 10,000+ users)
To support 10,000 simultaneous users (growth scaling), the system design must transition beyond the SQLite prototype:
1. **Vertical / Horizontal DB Scaling:** Migrate from local file SQLite to a distributed PostgreSQL cluster.
2. **Read-Replicas:** Customer Service browsing accounts for 90% of requests. Offloading `SELECT` operations to read-replicas ensures that the central primary database handles just the `INSERT/UPDATE` operations for booking conflict transactions, drastically increasing capacity safely.
3. **Queueing System:** Introduce a message queue (Kafka/RabbitMQ) for booking generation. Instead of dropping high-frequency concurrent traffic, the queue serializes booking requests and issues failure notifications to users safely if overlaps happen downstream.
