import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {App} from './App.tsx'
import {createRepository} from '../storage/repository.ts'
import './desk.css'

const repo = createRepository(typeof indexedDB === 'undefined' ? undefined : indexedDB)
createRoot(document.getElementById('root')!).render(<StrictMode><App repo={repo} /></StrictMode>)
