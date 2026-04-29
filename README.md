# 🏢 Hostel Complaint Management System

A modern, secure web application for managing hostel complaints at Universiti Sains Malaysia (USM). Built with React and Supabase, featuring comprehensive security measures and role-based access control.

![React](https://img.shields.io/badge/React-18.x-blue)
![Supabase](https://img.shields.io/badge/Supabase-Latest-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📋 Table of Contents

- [Features](#features)
- [Security Features](#security-features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Security Implementation](#security-implementation)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

### For Students
- 📝 **Submit Complaints** - Easy-to-use form for reporting hostel issues
- 📊 **Track Status** - View all submitted complaints and their current status
- 🔔 **Real-time Updates** - Get notified when complaint status changes
- 👤 **User Dashboard** - Personalized dashboard with complaint history

### For Staff
- 📋 **Manage Complaints** - View and update complaint statuses
- 🔍 **Filter & Search** - Find specific complaints quickly
- 📈 **Analytics** - View complaint statistics and trends

### For Administrators
- 👥 **User Management** - Manage student and staff accounts
- 📊 **Comprehensive Dashboard** - Full system overview and analytics
- 🛠️ **System Configuration** - Configure system settings and categories
- 📈 **Reports** - Generate detailed reports on complaint data

---

## 🔒 Security Features

This application implements **8 robust security measures**:

1. **🤖 Bot Protection** - Cloudflare Turnstile prevents automated attacks
2. **✅ Input Validation** - Client and server-side validation for all inputs
3. **🔐 Strong Password Requirements** - 8+ characters with complexity requirements
4. **🔒 HTTPS Encryption** - All traffic encrypted via Vercel deployment
5. **⏱️ Rate Limiting** - Prevents brute force and spam attacks
6. **🛡️ XSS Protection** - Comprehensive sanitization of user inputs
7. **💉 SQL Injection Prevention** - Parameterized queries and Row Level Security
8. **🚫 CSRF Protection** - JWT-based authentication immune to CSRF

**Additional Security:**
- Session timeout (15 minutes inactivity)
- Password strength indicator
- Email domain restriction (@student.usm.my, @usm.my)
- Bcrypt password hashing
- Content Security Policy headers

---

## 🛠️ Tech Stack

### Frontend
- **React** 18.x - UI framework
- **React Router** - Client-side routing
- **CSS3** - Styling (no frameworks, custom design)

### Backend
- **Supabase** - Backend-as-a-Service
  - PostgreSQL database
  - Authentication
  - Row Level Security (RLS)
  - Real-time subscriptions

### Security
- **Cloudflare Turnstile** - Bot protection
- **JWT Tokens** - Secure authentication
- **bcrypt** - Password hashing

### Deployment
- **Vercel** - Frontend hosting with automatic HTTPS
- **Supabase Cloud** - Database and backend services

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Supabase Account** ([Sign up free](https://supabase.com))
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/fiqbuddy/hostel-complaint-system.git
   cd hostel-complaint-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_SUPABASE_URL=your_supabase_project_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   REACT_APP_TURNSTILE_SITE_KEY=your_turnstile_site_key
   ```

4. **Set up Supabase Database**
   
   Run the following SQL in your Supabase SQL Editor:
   ```sql
   -- Create complaints table
   CREATE TABLE complaints (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     user_email TEXT NOT NULL,
     name TEXT NOT NULL,
     student_id TEXT NOT NULL,
     hostel_block TEXT NOT NULL,
     room_number TEXT NOT NULL,
     category TEXT NOT NULL CHECK (category IN ('electrical', 'plumbing', 'furniture', 'others')),
     description TEXT NOT NULL,
     status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'resolved')),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Create profiles table
   CREATE TABLE profiles (
     id UUID REFERENCES auth.users(id) PRIMARY KEY,
     email TEXT,
     role TEXT DEFAULT 'student' CHECK (role IN ('student', 'staff', 'admin')),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Enable Row Level Security
   ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

   -- Create RLS Policies
   CREATE POLICY "Users can view own complaints"
     ON complaints FOR SELECT
     USING (auth.uid() = user_id);

   CREATE POLICY "Users can insert own complaints"
     ON complaints FOR INSERT
     WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Staff can view all complaints"
     ON complaints FOR SELECT
     USING (
       EXISTS (
         SELECT 1 FROM profiles
         WHERE profiles.id = auth.uid()
         AND profiles.role IN ('staff', 'admin')
       )
     );

   CREATE POLICY "Staff can update complaints"
     ON complaints FOR UPDATE
     USING (
       EXISTS (
         SELECT 1 FROM profiles
         WHERE profiles.id = auth.uid()
         AND profiles.role IN ('staff', 'admin')
       )
     );
   ```

5. **Start the development server**
   ```bash
   npm start
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## ⚙️ Configuration

### Supabase Setup

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Navigate to **Settings > API**
4. Copy your **Project URL** and **anon public** key
5. Add them to your `.env` file

### Email Authentication

1. Go to **Authentication > Settings** in Supabase
2. Enable **Email** provider
3. Configure email templates (optional)
4. For development, disable email confirmation

### Cloudflare Turnstile Setup

1. Sign up at [Cloudflare](https://www.cloudflare.com)
2. Go to Turnstile section
3. Add your domain
4. Copy the **Site Key**
5. Add to `.env` file

---

## 📖 Usage

### For Students

1. **Sign Up**
   - Click "Sign Up" on login page
   - Use your USM email (@student.usm.my)
   - Create a strong password (8+ chars with uppercase, lowercase, number, special char)
   - Verify your email

2. **Submit a Complaint**
   - Click "Submit a Complaint" button
   - Fill in all required fields:
     - Name
     - Student ID
     - Hostel Block
     - Room Number
     - Category (Electrical, Plumbing, Furniture, Others)
     - Description (min 10 chars)
   - Click "Submit"

3. **View Your Complaints**
   - Click "My Complaints" in navigation
   - See all your submitted complaints
   - Check status: Pending, In-Progress, or Resolved

### For Staff/Admin

1. **Login** with staff credentials
2. **Access Staff Dashboard** to view all complaints
3. **Update Complaint Status** as issues are addressed
4. **Generate Reports** (Admin only)

---

## 📁 Project Structure

```
hostel-complaint-system/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Login.js              # Login/Signup page
│   │   ├── Login.css
│   │   ├── Navbar.js             # Navigation bar
│   │   ├── Navbar.css
│   │   ├── Dashboard.js          # Student dashboard
│   │   ├── Dashboard.css
│   │   ├── ComplaintForm.js      # Complaint submission form
│   │   ├── ComplaintForm.css
│   │   ├── MyComplaints.js       # User's complaint list
│   │   ├── MyComplaints.css
│   │   ├── StaffDashboard.js     # Staff interface
│   │   ├── AdminDashboard.js     # Admin interface
│   │   └── ReportDashboard/      # Reporting module
│   ├── utils/
│   │   ├── inputValidator.js     # Input validation utilities
│   │   └── rateLimiter.js        # Rate limiting logic
│   ├── supabaseClient.js         # Supabase configuration
│   ├── App.js                    # Main app component
│   ├── App.css                   # Global styles
│   └── index.js                  # Entry point
├── .env                          # Environment variables (DO NOT COMMIT)
├── .gitignore
├── package.json
└── README.md
```

---

## 🔐 Security Implementation

### Input Validation
All inputs are validated on both client and server side:
```javascript
// Example: Email validation
validators.email = (value) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(value)) return 'Invalid email format';
  
  const validDomains = ['@student.usm.my', '@usm.my'];
  if (!validDomains.some(domain => value.endsWith(domain))) {
    return 'Please use your USM email address';
  }
  return null;
};
```

### XSS Protection
User inputs are sanitized before display:
```javascript
const sanitizeOutput = (text) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  return String(text).replace(/[&<>"'/]/g, (char) => map[char]);
};
```

### Rate Limiting
Prevents abuse with configurable limits:
```javascript
// 5 login attempts per 15 minutes
const loginRateLimiter = new RateLimiter(5, 15 * 60 * 1000);

// 10 complaint submissions per hour
const complaintRateLimiter = new RateLimiter(10, 60 * 60 * 1000);
```

---

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [Vercel](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Add environment variables:
     - `REACT_APP_SUPABASE_URL`
     - `REACT_APP_SUPABASE_ANON_KEY`
     - `REACT_APP_TURNSTILE_SITE_KEY`

3. **Deploy**
   - Click "Deploy"
   - Vercel automatically builds and deploys
   - HTTPS is automatically configured

### Build for Production

```bash
# Create optimized production build
npm run build

# The build folder is ready to be deployed
# Files are minified and optimized
```

---

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Security Testing
Test the following security features:

1. **XSS Protection**
   ```
   Try: <script>alert('XSS')</script> in any input
   Expected: Displayed as text, not executed
   ```

2. **SQL Injection**
   ```
   Try: '; DROP TABLE complaints; --
   Expected: Treated as string, no database changes
   ```

3. **Rate Limiting**
   ```
   Try: 6 failed login attempts
   Expected: Blocked after 5 attempts
   ```

4. **Password Strength**
   ```
   Try: "weak123"
   Expected: Rejected, must meet requirements
   ```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style
- Use meaningful variable names
- Add comments for complex logic
- Follow React best practices
- Maintain consistent indentation (2 spaces)

---

## 📝 Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm test`
Launches the test runner in interactive watch mode

### `npm run build`
Builds the app for production to the `build` folder

### `npm run eject`
**Note: This is a one-way operation!** Ejects from Create React App configuration.

---

## 🐛 Troubleshooting

### Common Issues

**Issue: "Failed to fetch complaints"**
- **Solution**: Check Supabase URL and API key in `.env`

**Issue: "Too many login attempts"**
- **Solution**: Wait 15 minutes or clear browser cache

**Issue: "Invalid email domain"**
- **Solution**: Use @student.usm.my or @usm.my email

**Issue: "Build fails"**
- **Solution**: Delete `node_modules` and run `npm install` again

---

## 📚 Documentation

- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Create React App Documentation](https://create-react-app.dev)
- [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Authors

- **Your Name** - *Initial work* - [fiqbuddy](https://github.com/fiqbuddy)

---

## 🙏 Acknowledgments

- Universiti Sains Malaysia (USM) for the project opportunity
- Supabase team for excellent documentation
- React community for helpful resources
- Cloudflare for Turnstile bot protection

---

## 📧 Contact

For questions or support, please contact:
- Email: support@usm.my
- GitHub Issues: [Create an issue](https://github.com/fiqbuddy/hostel-complaint-system/issues)

---

## 🔄 Changelog

### Version 1.0.0 (2025-01-15)
- ✨ Initial release
- 🔒 Comprehensive security implementation
- 👥 Role-based access control
- 📊 Dashboard and reporting features
- 🤖 Cloudflare Turnstile integration
- 📝 Full CRUD operations for complaints

---

**Made with ❤️ for Universiti Sains Malaysia**
