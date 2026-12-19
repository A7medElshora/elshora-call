# Call Connect Live

Build a cloud-based full-stack application for real-time incoming phone call tracking and customer information display.

System Overview:
- Mobile app sends incoming call data to the backend.
- Web dashboard instantly displays customer information in real-time without page refresh.
- Backend must be always-on and cloud deployed.


Backend Requirements:
1. REST API Endpoints:
   - POST /api/logCall
     - Receives: phone number (string) and callTime (ISO datetime).
     - Logic:
       - Check if a customer exists by phone number.
       - If not, create a new customer with empty name, address, and notes.
       - Save call log linked to the customer.
       - Immediately emit a real-time event to connected web clients.
     - Response: success status and customerId.

   - GET /api/callInfo?phone=XXXX
     - Returns customer details:
       - phone, name, address, notes
       - call history
       - order history (if exists)
       - last call time

   - PUT /api/callInfo/{customerId}
     - Updates customer name, address, and notes.

2. Database:
   - Customers table:
     - id (UUID)
     - phone (unique)
     - name
     - address
     - notes
     - createdAt
   - Calls table:
     - id
     - customerId (FK)
     - callTime
     - createdAt
   - Orders table (optional):
     - id
     - customerId
     - orderDate
     - total

3. Real-Time:
   - Use WebSockets or SignalR.
   - When POST /api/logCall is called, broadcast an "incomingCall" event with full customer data to the web dashboard.

Web Dashboard:
- Modern responsive UI.
- Listens for real-time "incomingCall" events.
- Displays a popup or highlighted panel with:
  - Customer name (or "New Customer")
  - Phone number
  - Address
  - Notes
  - Previous orders
- Allows editing customer data and saving via PUT endpoint.

Authentication:
- Simple admin authentication for the web dashboard.

Deployment:
- Cloud hosted, always running.
- Use managed database.
- Production-ready configuration.

Design Preferences:
- Clean, professional dashboard UI.
- Fast real-time updates.
- Suitable for call centers, restaurants, clinics, or delivery systems.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://elshora-call.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/96682f90-9cd6-4f42-878a-38fa0a29dc98).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
