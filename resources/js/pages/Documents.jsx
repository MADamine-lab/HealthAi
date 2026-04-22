import { useApi, usePost, useDelete } from '../hooks/useApi'
import { useState, useRef } from 'react'
import { TrashIcon, DocumentArrowUpIcon } from '@heroicons/react/24/outline'

function Documents() {
  const { data: documentsData, loading: documentsLoading } = useApi('/documents?per_page=20')
  const { execute: uploadDocument, loading: uploading } = usePost('/documents')
  const { execute: deleteDocument } = useDelete('/documents/{id}')
  const [searchQuery, setSearchQuery] = useState('')
  const [uploadError, setUploadError] = useState(null)
  const [uploadSuccess, setUploadSuccess] = useState(null)
  const fileInputRef = useRef(null)

  const documents = documentsData?.data || []

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError(null)
    setUploadSuccess(null)

    const formData = new FormData()
    formData.append('title', file.name)
    formData.append('content', 'File: ' + file.name)
    formData.append('category', 'general')
    formData.append('source', 'file-upload')

    try {
      // Note: In production, you'd handle file uploads differently
      await uploadDocument(Object.fromEntries(formData))
      setUploadSuccess('Document uploaded successfully!')
      setTimeout(() => window.location.reload(), 1500)
    } catch (error) {
      setUploadError('Failed to upload document')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return

    try {
      await deleteDocument(id)
      setUploadSuccess('Document deleted successfully!')
      setTimeout(() => window.location.reload(), 1500)
    } catch (error) {
      setUploadError('Failed to delete document')
    }
  }

  const filteredDocuments = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600 mt-1">Manage your medical documents and knowledge base</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
        >
          <DocumentArrowUpIcon className="w-5 h-5" />
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          accept=".pdf,.doc,.docx,.txt"
          className="hidden"
        />
      </div>

      {/* Messages */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          {uploadError}
        </div>
      )}
      {uploadSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
          {uploadSuccess}
        </div>
      )}

      {/* Search */}
      <input
        type="text"
        placeholder="Search documents..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documentsLoading ? (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500">Loading documents...</p>
          </div>
        ) : filteredDocuments.length > 0 ? (
          filteredDocuments.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{doc.title}</h3>
                  <span className="inline-block mt-2 px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded">
                    {doc.category}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                  title="Delete document"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
              <p className="text-gray-600 text-sm line-clamp-3 mb-4">{doc.content}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{doc.language}</span>
                <span>{new Date(doc.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <DocumentArrowUpIcon className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-lg">No documents found</p>
            <p className="text-gray-400 text-sm">Upload your first document to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Documents
