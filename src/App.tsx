import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ComparisonPage } from './pages/ComparisonPage'
import { RenegotiationPage } from './pages/RenegotiationPage'
import { SimulatorPage } from './pages/SimulatorPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SimulatorPage />} />
        <Route path="comparacao" element={<ComparisonPage />} />
        <Route path="renegociacao" element={<RenegotiationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
