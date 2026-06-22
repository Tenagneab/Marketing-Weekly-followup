import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { UserFile, User } from '../types';
import { 
  FileUp, 
  Trash2, 
  Download, 
  Eye, 
  FileText, 
  Image as ImageIcon, 
  FileArchive, 
  FileCode, 
  File, 
  Lock, 
  Search, 
  Clock, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface FileStorageSectionProps {
  currentUser: User;
}

export default function FileStorageSection({ currentUser }: FileStorageSectionProps) {
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Secure Preview Modal State
  const [previewFile, setPreviewFile] = useState<UserFile | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loadingPreview, setLoadingPreview] = useState<boolean>(false);

  // Fetch file metadata
  const loadFiles = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getFiles();
      setFiles(data.files);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch uploaded files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  // Format file sizes
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get dynamic icons based on mimeType
  const getFileIcon = (mimeType: string) => {
    const mt = mimeType.toLowerCase();
    if (mt.includes('image/')) return <ImageIcon className="text-amber-500" size={24} />;
    if (mt.includes('pdf')) return <FileText className="text-rose-500" size={24} />;
    if (mt.includes('zip') || mt.includes('tar') || mt.includes('rar') || mt.includes('gz')) return <FileArchive className="text-orange-500" size={24} />;
    if (mt.includes('json') || mt.includes('javascript') || mt.includes('typescript') || mt.includes('html') || mt.includes('css')) return <FileCode className="text-sky-500" size={24} />;
    return <File className="text-slate-400" size={24} />;
  };

  // Trigger file upload API
  const handleUploadFile = async (file: File) => {
    try {
      setError('');
      setSuccess('');
      setLoading(true);
      await api.uploadFile(file);
      setSuccess(`File "${file.name}" uploaded securely to your drive!`);
      loadFiles();
    } catch (err: any) {
      setError(err?.message || 'Error occurred during secure upload.');
    } finally {
      setLoading(false);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  // Safe file downloader with authentication headers
  const handleDownloadFile = async (f: UserFile) => {
    try {
      setError('');
      const blob = await api.downloadFileBlob(f.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || 'Authentication restriction: Download denied.');
    }
  };

  // Safe file preview utilizing secure object URLs
  const handlePreviewFile = async (f: UserFile) => {
    try {
      setError('');
      setPreviewFile(f);
      setLoadingPreview(true);
      const objectUrl = await api.getFileObjectUrl(f.id);
      setPreviewUrl(objectUrl);
    } catch (err: any) {
      setError(err?.message || 'Failed to render file preview.');
      setPreviewFile(null);
    } finally {
      setLoadingPreview(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
    }
    setPreviewFile(null);
    setPreviewUrl('');
  };

  // Safe file deleter
  const handleDeleteFile = async (f: UserFile) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${f.name}"? This action cannot be undone.`)) {
      return;
    }
    try {
      setError('');
      setSuccess('');
      await api.deleteFile(f.id);
      setSuccess(`"${f.name}" deleted successfully.`);
      loadFiles();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete file.');
    }
  };

  // Filter files dynamically based on search box
  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.mimeType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="file-storage-root" className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 mb-8 mt-2">
      {/* Title & Badge Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5 mb-6 gap-4">
        <div>
          <h3 className="text-xl font-display font-bold text-slate-800 flex items-center gap-2">
            Secure Files Drive
          </h3>
          <p className="text-xs text-slate-400 font-mono tracking-tight mt-1">
            Enterprise class encrypted storage, strictly enforced by role-based authorization parameters.
          </p>
        </div>
        <div className="flex items-center gap-2 py-1.5 px-3 bg-slate-900 border border-slate-800 rounded-full font-mono text-[10px] text-orange-400 font-bold self-start">
          <Lock size={12} />
          <span>ZERO-TRUST STRICT SECURITY ENFORCED</span>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-2xl flex items-center gap-2 animate-fade-in">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-2xl flex items-center gap-2 animate-fade-in">
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      {/* Upload Drag and Drop Frame */}
      <div 
        id="file-drop-target"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition duration-300 relative flex flex-col items-center justify-center ${
          isDragging 
            ? 'border-orange-500 bg-orange-50/50 scale-[0.99]' 
            : 'border-slate-200 hover:border-orange-500 hover:bg-slate-50/30'
        }`}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={onFileInputChange} 
          className="hidden" 
        />
        <div className="p-4 bg-orange-100/50 text-orange-600 rounded-2xl mb-3">
          <FileUp size={28} />
        </div>
        <h4 className="text-sm font-bold text-slate-700">Drag & drop your files here</h4>
        <p className="text-xs text-slate-400 mt-1">
          Or <span className="text-orange-600 font-bold decoration-orange-600/30 decoration-wavy decoration-2">browse files</span> from your computer (Max size 15MB)
        </p>
        <p className="text-[10px] text-slate-400 font-mono mt-3 select-none">
          🔐 Locked to user-id: {currentUser.id}
        </p>
      </div>

      {/* List Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-8 mb-5 gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search files by name or index type..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:ring-1 focus:ring-orange-500 hover:border-slate-300 outline-none h-10 transition-colors"
          />
        </div>
        <button 
          onClick={loadFiles}
          className="px-4 py-2 border border-slate-200 hover:border-slate-300 bg-white rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-800 transition cursor-pointer self-start sm:self-auto h-10 shadow-xs"
        >
          🔄 Reload Drive
        </button>
      </div>

      {/* Loading Indicator */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-orange-500 mb-2"></div>
          <p className="text-xs text-slate-400 font-mono">Verifying authorization and pulling metadata...</p>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="text-center py-16 border border-slate-100 rounded-3xl bg-slate-50/20">
          <File size={36} className="text-slate-300 mx-auto mb-3" />
          <h5 className="text-sm font-bold text-slate-700">Your Drive is Empty</h5>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchTerm ? 'No matches found. Try another query.' : 'Upload creative mockups, blueprints, or branding documentation securely to view and download anytime.'}
          </p>
        </div>
      ) : (
        /* Files Grid Table */
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-mono text-[10px] uppercase font-bold tracking-wider">
                <th className="pb-3 pl-2">Name & Format</th>
                <th className="pb-3">File Size</th>
                <th className="pb-3">Uploaded Date</th>
                <th className="pb-3">Security Level</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/60 font-sans text-xs">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50/50 transition duration-150">
                  <td className="py-3.5 pl-2 font-medium text-slate-800 max-w-xs truncate">
                    <div className="flex items-center gap-3">
                      {getFileIcon(file.mimeType)}
                      <div className="truncate">
                        <div className="font-bold text-slate-800 truncate" title={file.name}>{file.name}</div>
                        <div className="text-[10px] font-mono text-slate-400 uppercase tracking-tight mt-0.5">{file.mimeType}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 font-bold font-mono text-slate-500">
                    {formatSize(file.size)}
                  </td>
                  <td className="py-3.5 text-slate-400 font-mono font-medium">
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} />
                      <span>{new Date(file.uploadDate).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-orange-50 text-orange-700 rounded-full font-mono text-[9px] font-bold border border-orange-100">
                      <Lock size={10} strokeWidth={2.5} />
                      <span>Private Owner Access Only</span>
                    </span>
                  </td>
                  <td className="py-3.5 text-right pr-2">
                    <div className="inline-flex gap-2">
                      <button 
                        onClick={() => handlePreviewFile(file)}
                        className="p-1.5 text-slate-500 hover:text-orange-600 bg-slate-50 hover:bg-orange-50 rounded-lg hover:border-orange-100 border border-slate-100 transition cursor-pointer"
                        title="View File Inline"
                      >
                        <Eye size={14} />
                      </button>
                      <button 
                        onClick={() => handleDownloadFile(file)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 bg-slate-50 hover:bg-emerald-50 rounded-lg hover:border-emerald-100 border border-slate-100 transition cursor-pointer"
                        title="Download File"
                      >
                        <Download size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteFile(file)}
                        className="p-1.5 text-slate-405 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 rounded-lg hover:border-rose-100 border border-slate-100 transition cursor-pointer"
                        title="Delete File Permanently"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Secure File Preview Overlay Modal */}
      {previewFile && (
        <div id="preview-overlay-modal" className="fixed inset-0 min-h-screen bg-slate-900/60 flex items-center justify-center p-4 z-999 backdrop-blur-xs select-none">
          <div className="bg-white rounded-3xl w-full max-w-3xl flex flex-col h-[80vh] overflow-hidden border border-slate-200 shadow-2xl animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="truncate pr-4">
                <span className="text-[10px] font-mono font-bold text-orange-600 uppercase tracking-widest block">SECURED LIVE STREAM PREVIEW</span>
                <span className="text-sm font-bold text-slate-800 block truncate" title={previewFile.name}>{previewFile.name}</span>
              </div>
              <button 
                onClick={closePreview}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Sandbox Preview Container */}
            <div className="flex-1 bg-slate-100 flex items-center justify-center p-4 overflow-hidden relative">
              {loadingPreview ? (
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-200 border-t-orange-500 mb-2"></div>
                  <p className="text-xs text-slate-400 font-mono">Decrypting file bytes...</p>
                </div>
              ) : previewFile.mimeType.toLowerCase().startsWith('image/') ? (
                <img 
                  src={previewUrl} 
                  alt={previewFile.name} 
                  className="max-w-full max-h-full object-contain rounded-xl select-none"
                  onContextMenu={(e) => e.preventDefault()}
                  referrerPolicy="no-referrer"
                />
              ) : previewFile.mimeType.toLowerCase().includes('pdf') || previewFile.mimeType.toLowerCase().includes('text') ? (
                <iframe 
                  src={previewUrl} 
                  title={previewFile.name} 
                  className="w-full h-full border-0 bg-white rounded-xl"
                />
              ) : (
                <div className="text-center p-8 max-w-md bg-white rounded-2xl border border-slate-200/50 shadow-sm">
                  {getFileIcon(previewFile.mimeType)}
                  <h6 className="text-sm font-bold text-slate-700 mt-3 mb-1">Preview Unavailable for this Format</h6>
                  <p className="text-xs text-slate-400">
                    File of format "{previewFile.mimeType}" cannot be rendered natively in browser sandboxed iframe. Please download the file to inspect the contents.
                  </p>
                  <button 
                    onClick={() => handleDownloadFile(previewFile)}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition cursor-pointer h-10 shadow-sm"
                  >
                    <Download size={14} />
                    <span>Download {formatSize(previewFile.size)}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
              <button 
                onClick={closePreview}
                className="px-4 py-2 border border-slate-200 text-slate-600 bg-white rounded-xl text-xs font-bold hover:text-slate-800 hover:bg-slate-50 transition cursor-pointer h-10 select-none"
              >
                Dismiss
              </button>
              <button 
                onClick={() => {
                  closePreview();
                  handleDownloadFile(previewFile);
                }}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition cursor-pointer h-10 flex items-center gap-1.5 select-none"
              >
                <Download size={14} />
                <span>Save Offline</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
