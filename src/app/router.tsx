import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { Builder } from '../features/builder/Builder'
import { Landing } from '../features/landing/Landing'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/builder" element={<Builder />} />
      </Routes>
    </BrowserRouter>
  )
}
