import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './layout.jsx';
import Dashboard from './Pages/Dashboard.jsx';
import Store from './Pages/Store.jsx';
import Badges from './Pages/Badges.jsx';
import Goals from './Pages/Goals.jsx';
import './index.css';
import AuthSuccess from './Pages/AuthSuccess.jsx';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="/Pages/Dashboard.jsx" element={<Dashboard />} />
            <Route path="/Pages/Store.jsx" element={<Store />} />
            <Route path="/Pages/Badges.jsx" element={<Badges />} />
            <Route path="/Pages/Goals.jsx" element={<Goals />} />
            <Route path="/auth-success" element={<AuthSuccess />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)