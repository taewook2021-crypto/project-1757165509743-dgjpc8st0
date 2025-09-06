'use client'

import React, { useState } from 'react'
import { 
  ChevronRight, 
  ChevronDown,
  Plus,
  Search,
  Settings,
  Book,
  Home,
  Clock,
  Star,
  Trash2,
  MoreHorizontal,
  Hash,
  FileText,
  Calendar
} from 'lucide-react'
import { Subject } from '../lib/types'

interface SidebarProps {
  subjects: Subject[]
  selectedSubject: string | null
  onSelectSubject: (subjectId: string | null) => void
  onAddSubject: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export default function Sidebar({ 
  subjects, 
  selectedSubject, 
  onSelectSubject, 
  onAddSubject,
  isCollapsed,
  onToggleCollapse 
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['subjects']))
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev)
      if (newSet.has(section)) {
        newSet.delete(section)
      } else {
        newSet.add(section)
      }
      return newSet
    })
  }

  const menuItems = [
    { id: 'home', icon: Home, label: '홈', onClick: () => onSelectSubject(null) },
    { id: 'search', icon: Search, label: '검색', onClick: () => {} },
    { id: 'recent', icon: Clock, label: '최근 학습', onClick: () => {} },
    { id: 'favorites', icon: Star, label: '즐겨찾기', onClick: () => {} },
  ]

  if (isCollapsed) {
    return (
      <div className="w-[60px] bg-[#fbfbfa] border-r border-[#e9e9e7] h-screen flex flex-col">
        <div className="p-3 flex justify-center">
          <button
            onClick={onToggleCollapse}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        
        <div className="flex-1 py-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={item.onClick}
              className="w-full p-3 flex justify-center hover:bg-gray-100 transition-colors"
              title={item.label}
            >
              <item.icon className="w-5 h-5 text-gray-600" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-[260px] bg-[#fbfbfa] border-r border-[#e9e9e7] h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#e9e9e7]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Book className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-800">Study Notes</span>
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-500 rotate-180" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="빠른 검색..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:border-blue-400 transition-colors"
          />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-2">
        {/* Quick Access */}
        <div className="px-3 py-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={item.onClick}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              className={`w-full px-3 py-1.5 flex items-center gap-3 rounded-md transition-all ${
                hoveredItem === item.id ? 'bg-gray-100' : ''
              }`}
            >
              <item.icon className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="mx-3 my-2 border-t border-gray-200"></div>

        {/* Subjects Section */}
        <div className="px-3">
          <button
            onClick={() => toggleSection('subjects')}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-gray-100 rounded-md transition-colors group"
          >
            <div className="flex items-center gap-1">
              {expandedSections.has('subjects') ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
              <span className="text-sm font-medium text-gray-600">과목</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddSubject()
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-gray-200 rounded transition-all"
            >
              <Plus className="w-4 h-4 text-gray-500" />
            </button>
          </button>

          {expandedSections.has('subjects') && (
            <div className="mt-1 space-y-0.5">
              {subjects.map(subject => (
                <button
                  key={subject.id}
                  onClick={() => onSelectSubject(subject.id)}
                  onMouseEnter={() => setHoveredItem(subject.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`w-full px-3 py-1.5 flex items-center justify-between rounded-md transition-all ${
                    selectedSubject === subject.id 
                      ? 'bg-blue-50 text-blue-600' 
                      : hoveredItem === subject.id 
                      ? 'bg-gray-100' 
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{subject.emoji}</span>
                    <span className="text-sm">{subject.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-400">{subject.noteCount}</span>
                    {hoveredItem === subject.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle more options
                        }}
                        className="p-0.5 hover:bg-gray-200 rounded"
                      >
                        <MoreHorizontal className="w-3 h-3 text-gray-400" />
                      </button>
                    )}
                  </div>
                </button>
              ))}

              {subjects.length === 0 && (
                <div className="px-3 py-4 text-center">
                  <p className="text-xs text-gray-400 mb-2">과목이 없습니다</p>
                  <button
                    onClick={onAddSubject}
                    className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
                  >
                    첫 과목 추가하기
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Recent Section */}
        <div className="px-3 mt-4">
          <button
            onClick={() => toggleSection('recent')}
            className="w-full px-3 py-1.5 flex items-center gap-1 hover:bg-gray-100 rounded-md transition-colors"
          >
            {expandedSections.has('recent') ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
            <span className="text-sm font-medium text-gray-600">최근 문서</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-[#e9e9e7]">
        <button className="w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-md transition-colors">
          <Settings className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">설정</span>
        </button>
      </div>
    </div>
  )
}