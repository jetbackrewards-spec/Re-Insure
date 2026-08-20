# Re-Insure - Travel Insurance Cashback Platform

A full-stack web application that helps travelers get cashback on travel insurance purchases.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jetbackrewards-spec/Re-Insure.git
   cd Re-Insure
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - React frontend on `http://localhost:3000`

## 📁 Project Structure

```
Re-Insure/
├── server.js              # Express backend server
├── package.json           # Root dependencies
├── .env.example           # Environment template
├── data.db                # SQLite database (auto-created)
└── client/                # React frontend
    ├── public/
    ├── src/
    │   ├── App.jsx        # Main app component
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── SubmitRefund.jsx
    │   │   └── MyRequests.jsx
    │   └── index.js
    └── package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login user (to be implemented)

### Refunds
- `POST /api/refunds/submit` - Submit a refund request
- `GET /api/refunds/:userId` - Get all refund requests for user

### Cashback
- `GET /api/cashback/:userId` - Get cashback balance

## 🎯 Features

✅ User authentication (signup/login)
✅ Submit refund requests with booking details
✅ Track refund request status
✅ View cashback balance
✅ EKTA insurance partner integration
✅ SQLite database for persistence

## 📦 Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React + Tailwind CSS
- **Database**: SQLite3
- **File Upload**: Multer

## 🚢 Deployment

### Deploy to Vercel (Frontend)
1. Push to GitHub
2. Connect to Vercel: https://vercel.com
3. Set root directory to `client`

### Deploy Backend (Heroku, Railway, or Render)
1. Create account on platform
2. Connect GitHub repository
3. Set environment variables
4. Deploy

## 📝 Next Steps

- [ ] Implement JWT authentication
- [ ] Add file upload for confirmation documents
- [ ] Create admin dashboard for approving refunds
- [ ] Integrate PayPal for cashback payouts
- [ ] Add email notifications
- [ ] Implement rate limiting
- [ ] Add payment processing
- [ ] Create mobile app version

## 💬 Support

For questions or issues, contact: support@re-insure.com
