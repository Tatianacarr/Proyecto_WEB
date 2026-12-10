import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/base.css'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

AOS.init({ duration: 700, once: true, offset: 80, startEvent: 'DOMContentLoaded' })

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <AuthProvider>
      <App />
      <ToastContainer position="bottom-right" theme="colored" autoClose={3500} />
    </AuthProvider>
  </ThemeProvider>,
)