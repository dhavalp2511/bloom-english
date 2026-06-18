import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Vocabulary from './pages/Vocabulary'
import ListenSpeak from './pages/ListenSpeak'
import Reading from './pages/Reading'
import Writing from './pages/Writing'
import Games from './pages/Games'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="words" element={<Vocabulary />} />
        <Route path="speak" element={<ListenSpeak />} />
        <Route path="read" element={<Reading />} />
        <Route path="write" element={<Writing />} />
        <Route path="play" element={<Games />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
