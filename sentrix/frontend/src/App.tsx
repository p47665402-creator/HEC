import { Route, Routes } from 'react-router-dom'

import AuthForm from './components/AuthForm'
import AuthStatus from './components/AuthStatus'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <>
      <AuthStatus />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/register" element={<AuthForm mode="register" />} />
      </Routes>
    </>
  )
}
