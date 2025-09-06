'use client'

import React, { useState, useCallback } from 'react'
import { Upload, FileText, X } from 'lucide-react'

interface PDFUploaderProps {
  onUpload: (file: File) => void
  isLoading?: boolean
}

export default function PDFUploader({ onUpload, isLoading }: PDFUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/pdf') {
        setSelectedFile(file)
        onUpload(file)
      } else {
        alert('PDF 파일만 업로드 가능합니다.')
      }
    }
  }, [onUpload])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.type === 'application/pdf') {
        setSelectedFile(file)
        onUpload(file)
      } else {
        alert('PDF 파일만 업로드 가능합니다.')
      }
    }
  }, [onUpload])

  const removeFile = () => {
    setSelectedFile(null)
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <form
        onDragEnter={handleDrag}
        onSubmit={(e) => e.preventDefault()}
        className="relative"
      >
        <input
          type="file"
          id="pdf-upload"
          accept=".pdf"
          onChange={handleChange}
          className="hidden"
          disabled={isLoading}
        />
        
        <label
          htmlFor="pdf-upload"
          className={`${
            dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
          } ${
            isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'
          } border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition-all duration-200`}
        >
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className="w-full h-full flex flex-col items-center justify-center"
          >
            {selectedFile ? (
              <div className="flex items-center gap-3">
                <FileText className="w-12 h-12 text-blue-500" />
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                {!isLoading && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      removeFile()
                    }}
                    className="p-1 hover:bg-gray-100 rounded-full"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                )}
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  PDF 파일을 드래그하거나 클릭하여 업로드
                </p>
                <p className="text-sm text-gray-500">
                  최대 10MB까지 업로드 가능합니다
                </p>
              </>
            )}
          </div>
        </label>
      </form>
      
      {isLoading && (
        <div className="mt-4 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-sm text-gray-600">PDF를 처리하는 중...</p>
        </div>
      )}
    </div>
  )
}