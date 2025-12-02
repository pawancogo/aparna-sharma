# Dynamic Portfolio Website

A modern, responsive portfolio website that dynamically fetches content from Google Sheets. Update your portfolio by simply editing a spreadsheet - no coding required!

## 🏗️ Modular Framework

This project now includes a **generic, modular, reusable, vendor-agnostic, and configurable** framework that can be used across multiple projects. The framework supports:

- **Multiple Data Sources**: Google Sheets, REST APIs, JSON files, or custom implementations
- **Configuration System**: Environment variables, JSON files, or composite configurations
- **Dynamic Components**: Register and map components dynamically
- **Configurable Routing**: Generate routes from data or custom logic
- **Theme Management**: Configurable themes with CSS variable support
- **Plugin System**: Extend functionality through plugins


## 🚀 Features

- **Dynamic Content Management**: Update your portfolio by editing Google Sheets
- **Modern UI/UX**: Beautiful, responsive design with animated backgrounds
- **Multiple Sections**: About, Skills, Experience, Projects, Achievements, Services, Contacts
- **Portfolio Card**: Downloadable/shareable portfolio card feature
- **Fast Performance**: Optimized for speed and SEO
- **Mobile-First**: Responsive design that works on all devices
- **Type-Safe**: Built with TypeScript for reliability

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **Data Source**: Google Sheets API
- **Deployment**: Vercel (or any static hosting)

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js**: Version 20.x or higher
- **npm**: Version 10.0.0 or higher
- **Google Account**: For accessing Google Sheets
- **Gmail Account** (optional): For the website inquiry form - requires Gmail app password for SMTP

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Google Sheets

1. Create a Google Sheet with your portfolio data
2. Make the sheet publicly accessible (View permissions)
3. Get the sheet ID from the URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
4. Update the sheet ID in your code or environment variables

### 4. Configure Environment Variables

Create a `.env` file in the root directory (copy from `.env.example` if available) and add:

```env
# Google Sheets Configuration (Optional - if not set, uses dummy data)
VITE_MASTER_SHEET_ID=your_master_sheet_id
VITE_MASTER=true

# Sheet Format Preference: 'xlsx' (default) or 'csv'
# XLSX is faster and more reliable, CSV is a fallback
VITE_SHEET_FORMAT=xlsx

# Sheet Cache TTL in seconds (default: 3600 = 1 hour)
VITE_SHEET_CACHE_TTL=3600

# Contact Form Configuration
VITE_ADMIN_EMAIL=your-email@example.com

# Optional: Backend API URL for contact form
# If set, form will POST to this URL instead of using mailto:
VITE_API_URL=https://your-api.com/contact
```

**Note:** If `VITE_MASTER_SHEET_ID` is not set, the app will use dummy data from `src/data/*.ts` files. This is perfect for development and static builds.

**Backend API Setup (for Website Inquiry Form):**
- **Option 1 (Recommended)**: Add your backend API URL to `VITE_API_URL`
  - The form will POST to: `POST /contact` with JSON body:
    ```json
    {
      "name": "string",
      "email": "string",
      "phone": "string",
      "message": "string",
      "budget": "string"
    }
    ```
- **Option 2 (Fallback)**: If no API URL is set, it will use `mailto:` link
  - Simply add your email to `VITE_ADMIN_EMAIL`
  - Opens the user's email client with pre-filled message

### 5. Configure Your Data

Use the `COPY_PASTE_DATA.txt` file to quickly populate your Google Sheets with the required structure.

### 6. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
portfolio/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── services/       # Data fetching services
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript type definitions
│   └── hooks/          # Custom React hooks
├── public/             # Static assets
└── COPY_PASTE_DATA.txt # Dummy data for Google Sheets
```

## 🎨 Customization

### Updating Content

Simply edit your Google Sheets to update the portfolio content. The changes will reflect automatically when the page is refreshed.

### Styling

The project uses Tailwind CSS. Modify styles in:
- Component files (inline Tailwind classes)
- `src/index.css` (global styles)

### Adding New Sections

1. Create a new page component in `src/pages/`
2. Add a corresponding sheet in your Google Sheets
3. Update routing in `src/App.tsx`
4. Add navigation item in `src/components/Navbar.tsx`

## 📝 Available Sheets

The portfolio supports the following Google Sheets:

- **Meta**: Navigation and site configuration
- **About**: Personal information and profile
- **Skills**: Technical skills grouped by category
- **Experience**: Work experience and employment history
- **Projects**: Portfolio projects and work samples
- **Services**: Services offered
- **Achievements**: Awards and accomplishments
- **Contacts**: Contact information and social links
- **Biodata**: Additional personal information

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Configure environment variables if needed
4. Deploy!

The site will be live at `https://your-project.vercel.app`

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Support

For support, please open an issue in the repository.

---

Built with ❤️ using React and TypeScript

