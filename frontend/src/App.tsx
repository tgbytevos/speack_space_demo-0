import { useEffect } from 'react'
import { useChatStore } from './store/chatStore'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import ChatPanel from './components/ChatPanel'
import WorkspacePanel from './components/WorkspacePanel'

export default function App() {
  const { loadConversations, loadProviders } = useChatStore()

  useEffect(() => {
    loadConversations()
    loadProviders()
  }, [])

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      <Header />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <ChatPanel />
        <WorkspacePanel />
      </div>
    </div>
  )
}
