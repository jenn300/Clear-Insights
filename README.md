# AI KPI Dashboard

A modern, executive-facing dashboard for analyzing business KPIs with AI-powered insights and recommendations.

## Features

- **File Upload**: Drag & drop Excel (.xlsx) or CSV files
- **Data Processing**: Automatic calculation of key metrics (ARR, MRR, CAC, Burn Rate, etc.)
- **Interactive Charts**: Revenue vs costs, MRR trends, and profit/loss visualization
- **AI Insights**: Gemini AI powered executive summary and actionable recommendations
- **Business Context**: Onboarding form to tailor insights to your business model
- **Modern UI**: Clean, professional design built with TailwindCSS
- **Responsive**: Works on desktop and mobile devices

## Expected Data Format

Your Excel/CSV file should contain these columns:
- **Customer**: Customer identifier
- **Month**: Date in YYYY-MM format
- **Revenue**: Revenue amount (assume price per seat model)
- **Seats**: Number of seats/licenses
- **Marketing Spend**: Marketing expenses
- **Fixed Costs**: Fixed operational costs
- **New Customers**: Number of new customers acquired
- **Employees** (Optional): Number of employees

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and add your API key:

```bash
cp env.example .env.local
```

Edit `.env.local` and add your Gemini API key:
```
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### 4. Configure Business Context (Optional)

1. Click "Configure Business Context" in the header
2. Fill out the onboarding form with your business details
3. This will tailor AI insights to your specific industry and model

### 5. Upload Your Data

1. Upload an Excel or CSV file with the expected columns
2. View calculated KPIs and charts
3. Get AI-generated insights and recommendations

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Manual Deployment

```bash
npm run build
npm start
```

## API Endpoints

- `POST /api/insights` - Generate AI insights from KPI data (when implemented)

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: TailwindCSS
- **Charts**: Recharts
- **File Processing**: Papaparse (CSV)
- **AI**: Google Gemini AI (gemini-1.5-flash)

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Your Google Gemini API key | Yes (for AI insights) |

## AI Integration

The dashboard uses Google Gemini AI to generate business insights:

- **Model**: gemini-1.5-flash
- **Features**: Executive summaries, actionable recommendations
- **Context**: Tailored to your business model from onboarding
- **Fallback**: Graceful degradation when API keys aren't configured

## Sample Data

For testing, you can create a simple CSV file with sample data:

| Customer | Month | Revenue | Seats | Marketing Spend | Fixed Costs | New Customers | Employees |
|----------|-------|---------|-------|-----------------|-------------|---------------|-----------|
| Customer A | 2024-01 | 1000 | 10 | 500 | 2000 | 2 | 5 |
| Customer B | 2024-01 | 2000 | 20 | 300 | 2000 | 1 | 5 |
| Customer A | 2024-02 | 1200 | 12 | 600 | 2000 | 3 | 6 |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your business needs. 