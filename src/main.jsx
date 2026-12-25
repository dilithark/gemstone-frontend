import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom'; // HashRouter so refreshes work on GitHub Pages
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
