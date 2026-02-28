import React, { useState } from 'react';
import { storage } from './firebaseConfig.js'; // Added .js extension
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Upload, CheckCircle, Loader2 } from 'lucide-react';

/**
 * Asset Image Uploader
 * Path: src/components/ImageUploader.jsx
 */
const ImageUploader = ({ assetId, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null); 

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !assetId) return;

    setUploading(true);
    setStatus(null);

    const timestamp = Date.now();
    const storageRef = ref(storage, `assets/${assetId}/${timestamp}_${file.name}`);

    try {
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      setStatus('success');
      if (onUploadSuccess) onUploadSuccess(url);
    } catch (error) {
      console.error("Upload failed:", error);
      setStatus('error');
    } finally {
      setUploading(false);
      setTimeout(() => setStatus(null), 3000);
    }
  };

  return (
    <div className="mt-4">
      <label className={`
        flex items-center justify-center gap-2 p-3 rounded-lg border-2 border-dashed 
        transition-all cursor-pointer
        ${status === 'success' ? 'border-emerald-500 bg-emerald-900/20' : 'border-slate-700 hover:border-slate-500 bg-slate-900'}
      `}>
        {uploading ? (
          <Loader2 className="animate-spin text-emerald-500" size={20} />
        ) : status === 'success' ? (
          <CheckCircle className="text-emerald-500" size={20} />
        ) : (
          <Upload className="text-slate-400" size={20} />
        )}
        
        <span className="text-sm font-medium text-slate-300">
          {uploading ? 'Uploading...' : status === 'success' ? 'Uploaded!' : 'Upload Growth Photo'}
        </span>
        
        <input 
          type="file" 
          className="hidden" 
          onChange={handleFileChange} 
          disabled={uploading}
          accept="image/*"
        />
      </label>
    </div>
  );
};

export default ImageUploader;
