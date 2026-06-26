# Quiz Web Application

A full-stack Quiz Web Application built with React (Frontend) and Node.js/Express (Backend).

## Project Structure

```text
├── backend/          # Express server with MongoDB integration
├── frontend/         # React application built with Vite
└── README.md         # Project documentation
```

## Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed.

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file and configure your MongoDB connection string and port:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_uri
   ```
4. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## License

This project is open-source. Feel free to use and customize it!
