import { createContext, useContext } from 'react'

export type Tool = 'select' | 'draw'

export const ToolContext = createContext<{
  tool: Tool
  setTool: (t: Tool) => void
  addNote: () => void
}>({ tool: 'select', setTool: () => {}, addNote: () => {} })

export const useTool = () => useContext(ToolContext)
