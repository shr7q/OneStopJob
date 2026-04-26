This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


# OneStopJob
OneStopJob is an AI-powered job application assistant designed to streamline your job search process. By simply providing your resume and a job description (or a link to the job posting), OneStopJob leverages advanced AI to provide personalized fit scores, resume optimizations, tailored cover letters, and outreach messages.

## 🚀 Features
- **Job Posting Scraper**: Automatically fetch job descriptions from platforms like LinkedIn, Indeed, Greenhouse, Lever, Workday, and more, just by pasting the URL.
- **AI-Powered Analysis**: Uses advanced AI (Google Gemini & Claude) to compare your resume against a job description.
- **Fit Score & Resume Optimizer**: Get an instant compatibility score and actionable suggestions to tailor your resume for the specific role.
- **Automated Cover Letters**: Generate personalized, high-quality cover letters based on your profile and the job requirements.
- **Recruiter Outreach**: Discover the best ways to reach out to recruiters and generate customized cold-email or LinkedIn connection messages.
- **Q&A Assistant**: Get help answering complex job application questions or preparing for interviews based on your specific background.
- **GitHub Integration**: Connect your GitHub profile to factor your repositories and coding experience into the analysis.
- **Export to PDF**: Generate clean, professional PDFs of your optimized materials.
## 🛠️ Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Frontend**: React 19, TailwindCSS v4
- **Backend/Database**: [Firebase](https://firebase.google.com/)
- **AI Integration**: Google Gemini (`@google/generative-ai`) and Anthropic Claude (`@anthropic-ai/sdk`)
- **Rich Text Editing**: TipTap
- **Data Visualization**: Recharts
- **PDF Generation**: React-PDF
## 📂 Project Structure
```text
├── app/
│   ├── api/            # Next.js API routes (analyze, github, outreach, qa, scrape)
│   ├── analyze/        # Analysis results and dashboard pages
│   ├── lib/            # Utility functions and external service integrations (firebase, gemini)
│   ├── page.tsx        # Main landing page and input form
│   ├── layout.tsx      # Root layout
│   └── globals.css     # Global styles
├── public/             # Static assets
├── package.json        # Project dependencies and scripts
└── README.md           # Project documentation
```
## 💻 Getting Started
### Prerequisites
Ensure you have Node.js installed on your machine.
### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd onestopjob2
   ```
2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```
3. Set up environment variables:
   Create a `.env.local` file in the root directory and add your API keys and Firebase configuration:
   ```env
   # Example environment variables
   GEMINI_API_KEY=your_gemini_api_key
   ANTHROPIC_API_KEY=your_claude_api_key
   FIREBASE_PROJECT_ID=your_project_id
   # Add other required Firebase or API keys
   ```
4. Run the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
