# 🧠 MarketMind AI 🚀

**Transforming raw market data into strategic brilliance through the power of Advanced AI.**

MarketMind AI is a comprehensive suite designed for modern founders and marketing teams to synthesize complex market signals, customer feedback, and financial data into actionable growth strategies. (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧

---

## ✨ Key Features

### 📊 Strategic Dashboard
Get a high-level overview of your market positioning, ongoing research, and key performance indicators in a stunning, glassmorphism-inspired interface.

### 📄 Specialized PDF Intelligence
Upload any industry report, financial statement, or customer feedback document. Our specialized AI extraction engines will parse them with surgical precision:
*   **💰 Revenue Forecasting**: Extract MRR, growth rates, and key drivers to predict your company's trajectory.
*   **🗣️ Feedback Synthesis**: Analyze sentiment scores, theme clusters, and AI-generated action items from customer reviews.
*   **🎯 Lead Scoring**: Rank prospects dynamically based on industry fit, funding signals, and intent.
*   **🛤️ Journey Prediction**: Visualize your conversion funnel and get "Next Best Action" recommendations to minimize churn.

### 🤖 Context-Aware AI Analyst
An interactive chat experience that doesn't just talk—it understands. The AI Analyst references your uploaded documents and global market context to provide deep, reliable insights. (◕‿◕✿)

### 📢 Outreach & Campaign Generation
Generate high-converting email templates and pitch decks tailored to the specific industry insights gathered during your research.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React](https://reactjs.org/) (Vite)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Components**: Framer Motion, Spotlight Cards

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
- **Validation**: [Pydantic](https://docs.pydantic.dev/)
- **PDF Processing**: [pypdf](https://pypi.org/project/pypdf/)

### AI & LLMs
- **Synthesis Engine**: [Google Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/)
- **Inference**: [Groq](https://groq.com/) (Llama 3.3 70B)

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js** and **Python 3.9+** installed.

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
# Create a .env file with your GEMINI_API_KEY and GROQ_API_KEY
uvicorn main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`. (｡♥‿♥｡)

---

## 🔒 Data & Privacy
MarketMind AI prioritizes your data. AI-extracted insights are persisted locally in `localStorage` for seamless sessions, and documents are processed using industry-leading AI safety standards.

---

**Built with ❤️ for the Hackathon by Sir & Aika** (✿◠‿◠)
