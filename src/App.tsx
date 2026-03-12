import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon, RefreshCw, Download, User, History, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { restorePhoto, mergeToCouple, enhancePhotoHD, swapBackground, type PhotoOptions } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PhotoUploadProps {
  label: string;
  description: string;
  image: string | null;
  onUpload: (base64: string) => void;
  icon: React.ReactNode;
  id: string;
}

const PhotoUpload = ({ label, description, image, onUpload, icon, id }: PhotoUploadProps) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  } as any);

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">{label}</label>
      <div
        {...getRootProps()}
        id={id}
        className={cn(
          "relative aspect-square rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden group",
          isDragActive ? "border-emerald-500 bg-emerald-50/50" : "border-zinc-200 hover:border-zinc-300 bg-zinc-50",
          image && "border-solid border-zinc-200"
        )}
      >
        <input {...getInputProps()} />
        {image ? (
          <div className="relative w-full h-full">
            <img src={image} alt={label} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <p className="text-white text-sm font-medium">Change Photo</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center gap-3">
            <div className="p-3 rounded-full bg-white shadow-sm text-zinc-400 group-hover:text-zinc-600 transition-colors">
              {icon}
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-700">{description}</p>
              <p className="text-xs text-zinc-400 mt-1">Drag & drop or click</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface MultiPhotoUploadProps {
  label: string;
  description: string;
  images: string[];
  onUpload: (base64: string) => void;
  onRemove: (index: number) => void;
  icon: React.ReactNode;
  id: string;
}

const MultiPhotoUpload = ({ label, description, images, onUpload, onRemove, icon, id }: MultiPhotoUploadProps) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true,
  } as any);

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 ml-1">{label}</label>
      <div className="grid grid-cols-2 gap-3">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200 group">
            <img src={img} alt={`Ref ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            <button
              onClick={() => onRemove(idx)}
              className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <RefreshCw size={12} className="rotate-45" />
            </button>
          </div>
        ))}
        <div
          {...getRootProps()}
          id={id}
          className={cn(
            "relative aspect-square rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden group flex flex-col items-center justify-center p-2 text-center",
            isDragActive ? "border-emerald-500 bg-emerald-50/50" : "border-zinc-200 hover:border-zinc-300 bg-zinc-50"
          )}
        >
          <input {...getInputProps()} />
          <div className="text-zinc-400 group-hover:text-zinc-600 mb-1">
            {icon}
          </div>
          <p className="text-[10px] font-medium text-zinc-500">{description}</p>
        </div>
      </div>
    </div>
  );
};

const STYLES = [
  { id: 'classic', name: 'Classic Portrait', description: 'Timeless studio look', image: 'https://picsum.photos/seed/portrait1/400/400' },
  { id: 'candid', name: 'Candid Moment', description: 'Natural and spontaneous', image: 'https://picsum.photos/seed/candid1/400/400' },
  { id: 'studio', name: 'Studio Setup', description: 'Professional lighting', image: 'https://picsum.photos/seed/studio1/400/400' },
  { id: 'outdoor', name: 'Outdoor Scenery', description: 'Natural background', image: 'https://picsum.photos/seed/outdoor1/400/400' },
  { id: 'formal', name: 'Formal Event', description: 'Elegant and structured', image: 'https://picsum.photos/seed/formal1/400/400' },
];

interface StyleGalleryProps {
  selectedStyle: string;
  onSelect: (style: string) => void;
}

const StyleGallery = ({ selectedStyle, onSelect }: StyleGalleryProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 ml-1">Output Style & Pose</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {STYLES.map((style) => (
          <button
            key={style.id}
            onClick={() => onSelect(style.name)}
            className={cn(
              "relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all duration-300 group text-left",
              selectedStyle === style.name ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-transparent hover:border-zinc-300"
            )}
          >
            <img src={style.image} alt={style.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
            <div className={cn(
              "absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity",
              selectedStyle === style.name ? "opacity-100" : "opacity-60 group-hover:opacity-80"
            )} />
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <p className="text-[10px] font-bold text-white uppercase tracking-wider">{style.name}</p>
              <p className="text-[8px] text-white/70 mt-0.5 line-clamp-1">{style.description}</p>
            </div>
            {selectedStyle === style.name && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                <Sparkles size={10} className="text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

const BACKGROUNDS = [
  { id: 'studio', name: 'Classic Studio', description: 'Plain professional backdrop', image: 'https://picsum.photos/seed/studio-bg/400/400', type: 'classic' },
  { id: 'canvas', name: 'Textured Canvas', description: 'Vintage painted texture', image: 'https://picsum.photos/seed/canvas-bg/400/400', type: 'classic' },
  { id: 'interior', name: 'Retro Interior', description: '70s style living room', image: 'https://picsum.photos/seed/interior-bg/400/400', type: 'classic' },
  { id: 'garden', name: 'Scenic Garden', description: 'Classic outdoor setting', image: 'https://picsum.photos/seed/garden-bg/400/400', type: 'classic' },
  { id: 'palace', name: 'Royal Palace', description: 'Elegant luxury hall', image: 'https://picsum.photos/seed/palace-bg/400/400', type: 'classic' },
  { id: 'city', name: 'Modern City', description: 'Urban skyline view', image: 'https://picsum.photos/seed/city-bg/400/400', type: 'modern' },
  { id: 'beach', name: 'Tropical Beach', description: 'Sunny ocean shore', image: 'https://picsum.photos/seed/beach-bg/400/400', type: 'modern' },
  { id: 'office', name: 'Modern Office', description: 'Clean workspace', image: 'https://picsum.photos/seed/office-bg/400/400', type: 'modern' },
  { id: 'mountain', name: 'Mountain Peak', description: 'Snowy landscape', image: 'https://picsum.photos/seed/mountain-bg/400/400', type: 'modern' },
  { id: 'cafe', name: 'Cozy Cafe', description: 'Warm coffee shop', image: 'https://picsum.photos/seed/cafe-bg/400/400', type: 'modern' },
];

const PRESET_COLORS = [
  '#FFFFFF', '#F3F4F6', '#E5E7EB', '#D1D5DB', '#9CA3AF', '#4B5563', '#1F2937', '#111827',
  '#FEE2E2', '#FECACA', '#FCA5A5', '#F87171', '#EF4444', '#DC2626', '#B91C1C', '#991B1B',
  '#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24', '#F59E0B', '#D97706', '#B45309', '#92400E',
  '#ECFDF5', '#D1FAE5', '#A7F3D0', '#6EE7B7', '#34D399', '#10B981', '#059669', '#047857',
  '#EFF6FF', '#DBEAFE', '#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8',
  '#F5F3FF', '#EDE9FE', '#DDD6FE', '#C4B5FD', '#A78BFA', '#8B5CF6', '#7C3AED', '#6D28D9',
];

interface BackgroundGalleryProps {
  selectedBg: string;
  selectedType: 'classic' | 'modern' | 'color';
  onSelect: (bg: string, type: 'classic' | 'modern' | 'color') => void;
  onColorSelect: (color: string) => void;
  selectedColor: string;
}

const BackgroundGallery = ({ selectedBg, selectedType, onSelect, onColorSelect, selectedColor }: BackgroundGalleryProps) => {
  const [category, setCategory] = useState<'classic' | 'modern' | 'color'>(selectedType);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between ml-1">
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Background Selection</h3>
        <div className="flex gap-1 bg-zinc-100 p-0.5 rounded-lg">
          {(['classic', 'modern', 'color'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "px-2 py-1 rounded-md text-[10px] font-bold uppercase transition-all",
                category === cat ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {category === 'color' ? (
        <div className="space-y-4 p-4 bg-white border border-zinc-200 rounded-xl">
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-lg border border-zinc-200 shadow-inner"
              style={{ backgroundColor: selectedColor }}
            />
            <div className="flex-1">
              <input 
                type="color" 
                value={selectedColor}
                onChange={(e) => onColorSelect(e.target.value)}
                className="w-full h-8 cursor-pointer rounded-md border-none bg-transparent"
              />
              <p className="text-[10px] text-zinc-400 mt-1 font-mono uppercase">{selectedColor}</p>
            </div>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onColorSelect(color)}
                className={cn(
                  "aspect-square rounded-md border border-zinc-200 transition-transform active:scale-90",
                  selectedColor === color && "ring-2 ring-indigo-500 ring-offset-1"
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {BACKGROUNDS.filter(bg => bg.type === category).map((bg) => (
            <button
              key={bg.id}
              onClick={() => onSelect(bg.name, category)}
              className={cn(
                "relative aspect-square rounded-xl overflow-hidden border-2 transition-all duration-300 group text-left",
                selectedBg === bg.name && selectedType === category ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-transparent hover:border-zinc-300"
              )}
            >
              <img src={bg.image} alt={bg.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
              <div className={cn(
                "absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity",
                selectedBg === bg.name && selectedType === category ? "opacity-100" : "opacity-60 group-hover:opacity-80"
              )} />
              <div className="absolute bottom-0 left-0 right-0 p-2">
                <p className="text-[9px] font-bold text-white uppercase tracking-wider">{bg.name}</p>
              </div>
              {selectedBg === bg.name && selectedType === category && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                  <Sparkles size={8} className="text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState<'restore' | 'merge' | 'enhance' | 'bg-change'>('restore');
  const [mergeStep, setMergeStep] = useState<1 | 2>(1);
  const [oldPhoto, setOldPhoto] = useState<string | null>(null);
  const [refPhotos, setRefPhotos] = useState<string[]>([]);
  const [mergePhoto1, setMergePhoto1] = useState<string | null>(null);
  const [mergePhoto2, setMergePhoto2] = useState<string | null>(null);
  const [restoredPhoto, setRestoredPhoto] = useState<string | null>(null);
  const [multiResults, setMultiResults] = useState<{ style: string, image: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStyle, setProcessingStyle] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<PhotoOptions>({
    removeBeard: false,
    removeMustache: false,
    smoothSkin: false,
    removeWatermark: false,
    enhancePhoto: false,
    removeScratches: false,
    aspectRatio: 'square',
    size: 'half',
    era: '70s',
    style: 'Classic Portrait',
    background: 'Classic Studio',
    backgroundType: 'classic',
    backgroundColor: '#FFFFFF',
  });

  const handleAction = async () => {
    if (mode === 'restore') {
      if (!oldPhoto || refPhotos.length === 0) return;
      setIsProcessing(true);
      setMultiResults([]);
      setError(null);
      try {
        const result = await restorePhoto(oldPhoto, refPhotos, options);
        setRestoredPhoto(result);
      } catch (err) {
        console.error(err);
        setError("Failed to restore photo. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    } else if (mode === 'merge') {
      if (!mergePhoto1 || !mergePhoto2) return;
      setIsProcessing(true);
      setMultiResults([]);
      setError(null);
      try {
        if (mergeStep === 1) {
          const result = await mergeToCouple(mergePhoto1, mergePhoto2, options);
          setRestoredPhoto(result);
          setMergeStep(2);
        } else {
          if (!restoredPhoto) return;
          const result = await swapBackground(restoredPhoto, options);
          setRestoredPhoto(result);
        }
      } catch (err) {
        console.error(err);
        setError(mergeStep === 1 ? "Failed to merge photos. Please try again." : "Failed to swap background. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    } else if (mode === 'bg-change') {
      if (!oldPhoto) return;
      setIsProcessing(true);
      setMultiResults([]);
      setError(null);
      try {
        const result = await swapBackground(oldPhoto, options);
        setRestoredPhoto(result);
      } catch (err) {
        console.error(err);
        setError("Failed to change background. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    } else {
      if (!oldPhoto) return;
      setIsProcessing(true);
      setMultiResults([]);
      setError(null);
      try {
        const result = await enhancePhotoHD(oldPhoto, options);
        setRestoredPhoto(result);
      } catch (err) {
        console.error(err);
        setError("Failed to enhance photo. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleGenerateAll = async () => {
    const isValid = mode === 'restore' 
      ? (oldPhoto && refPhotos.length > 0) 
      : mode === 'merge' 
        ? (mergePhoto1 && mergePhoto2)
        : !!oldPhoto;
    
    if (!isValid) return;

    setIsProcessing(true);
    setRestoredPhoto(null);
    setMultiResults([]);
    setError(null);

    try {
      const results: { style: string, image: string }[] = [];
      const items = mode === 'bg-change' ? BACKGROUNDS.filter(b => b.type === options.backgroundType) : STYLES;
      
      for (const item of items) {
        setProcessingStyle(item.name);
        let result: string;
        if (mode === 'restore') {
          result = await restorePhoto(oldPhoto!, refPhotos, { ...options, style: item.name });
        } else if (mode === 'merge') {
          result = await mergeToCouple(mergePhoto1!, mergePhoto2!, { ...options, style: item.name });
        } else if (mode === 'bg-change') {
          result = await swapBackground(oldPhoto!, { ...options, background: item.name });
        } else {
          result = await enhancePhotoHD(oldPhoto!, { ...options, style: item.name });
        }
        results.push({ style: item.name, image: result });
        setMultiResults([...results]); // Update incrementally
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate some styles. Please try again.");
    } finally {
      setIsProcessing(false);
      setProcessingStyle(null);
    }
  };

  const handleDownload = () => {
    if (!restoredPhoto) return;
    const link = document.createElement('a');
    link.href = restoredPhoto;
    link.download = mode === 'restore' ? 'restored-photo.png' : mode === 'merge' ? 'merged-couple.png' : mode === 'bg-change' ? 'bg-changed.png' : 'enhanced-hd.png';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
    }, 100);
  };

  const handleShare = async () => {
    if (!restoredPhoto) return;
    try {
      const response = await fetch(restoredPhoto);
      const blob = await response.blob();
      const file = new File([blob], 'photo.png', { type: 'image/png' });
      
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My AI Photo',
          text: 'Check out this photo I created with CoupleRestorer AI!',
        });
      } else {
        handleDownload();
      }
    } catch (err) {
      handleDownload();
    }
  };

  const reset = () => {
    setOldPhoto(null);
    setRefPhotos([]);
    setMergePhoto1(null);
    setMergePhoto2(null);
    setRestoredPhoto(null);
    setMultiResults([]);
    setError(null);
    setMergeStep(1);
    setOptions({
      removeBeard: false,
      removeMustache: false,
      smoothSkin: false,
      removeWatermark: false,
      enhancePhoto: false,
      removeScratches: false,
      aspectRatio: 'square',
      size: 'half',
      era: '70s',
      style: 'Classic Portrait',
      background: 'Classic Studio',
      backgroundType: 'classic',
      backgroundColor: '#FFFFFF',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans selection:bg-emerald-100">
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <h1 className="font-bold text-lg tracking-tight">CoupleRestorer AI</h1>
          </div>
          <button 
            onClick={reset}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw size={14} />
            Reset
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex justify-center mb-12">
          <div className="bg-zinc-100 p-1 rounded-xl flex gap-1">
            <button
              onClick={() => { setMode('restore'); reset(); }}
              className={cn(
                "px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all",
                mode === 'restore' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              Restore Couple
            </button>
            <button
              onClick={() => { setMode('merge'); reset(); }}
              className={cn(
                "px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all",
                mode === 'merge' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              Merge to Couple
            </button>
            <button
              onClick={() => { setMode('enhance'); reset(); }}
              className={cn(
                "px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all",
                mode === 'enhance' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              HD Enhancer
            </button>
            <button
              onClick={() => { setMode('bg-change'); reset(); }}
              className={cn(
                "px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all",
                mode === 'bg-change' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              )}
            >
              Change Background
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Uploads */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight">
                {mode === 'restore' ? "Restore your couple photos" : mode === 'merge' ? "Create a 70s retro couple portrait" : mode === 'bg-change' ? "Change Photo Background" : "Old Photo Enhancer to HD"}
              </h2>
              <p className="text-zinc-500 text-sm leading-relaxed">
                {mode === 'restore' 
                  ? "Upload an old photo of a couple and clear reference photos of the same people. Our AI will map the clear faces onto the original pose in a 70s retro style."
                  : mode === 'merge'
                    ? "Upload two separate photos of individuals. Our AI will merge them into a single, unified 70s retro couple portrait."
                    : mode === 'bg-change'
                      ? "Upload a photo and swap its background with a classic, modern, or solid color backdrop while keeping the people identical."
                      : "Upload an old, blurry, or low-quality photo. Our AI will enhance it to high definition while preserving all original facial details."
                }
              </p>
            </div>

            <div className="flex flex-col gap-6">
              {mode === 'restore' ? (
                <>
                  <PhotoUpload
                    id="old-photo-upload"
                    label="Step 1: Old Couple Photo"
                    description="Upload the blurry couple photo"
                    image={oldPhoto}
                    onUpload={setOldPhoto}
                    icon={<History size={24} />}
                  />
                  <MultiPhotoUpload
                    id="ref-photo-upload"
                    label="Step 2: Clear References"
                    description="Add clear face photos"
                    images={refPhotos}
                    onUpload={(base64) => setRefPhotos(prev => [...prev, base64])}
                    onRemove={(index) => setRefPhotos(prev => prev.filter((_, i) => i !== index))}
                    icon={<User size={20} />}
                  />
                </>
              ) : mode === 'merge' ? (
                <>
                  <PhotoUpload
                    id="merge-photo-1"
                    label="Male Portrait"
                    description="Upload male subject's photo"
                    image={mergePhoto1}
                    onUpload={setMergePhoto1}
                    icon={<User size={24} />}
                  />
                  <PhotoUpload
                    id="merge-photo-2"
                    label="Female Portrait"
                    description="Upload female subject's photo"
                    image={mergePhoto2}
                    onUpload={setMergePhoto2}
                    icon={<User size={24} />}
                  />
                </>
              ) : mode === 'bg-change' ? (
                <PhotoUpload
                  id="bg-change-photo-upload"
                  label="Target Photo"
                  description="Upload photo to change background"
                  image={oldPhoto}
                  onUpload={setOldPhoto}
                  icon={<ImageIcon size={24} />}
                />
              ) : (
                <PhotoUpload
                  id="enhance-photo-upload"
                  label="Old Photo to Enhance"
                  description="Upload any blurry or old photo"
                  image={oldPhoto}
                  onUpload={setOldPhoto}
                  icon={<History size={24} />}
                />
              )}
            </div>

            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Face Fidelity & Tuning</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="col-span-full p-2 bg-emerald-50 border border-emerald-100 rounded-lg mb-1">
                    <p className="text-[10px] text-emerald-700 font-medium flex items-center gap-1.5">
                      <Sparkles size={10} />
                      High Fidelity Mode: 0% facial changes enforced by default.
                    </p>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={options.removeBeard}
                      onChange={(e) => setOptions(prev => ({ ...prev, removeBeard: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">Remove Beard</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={options.removeMustache}
                      onChange={(e) => setOptions(prev => ({ ...prev, removeMustache: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">Remove Mustache</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group col-span-full">
                    <input
                      type="checkbox"
                      checked={options.smoothSkin}
                      onChange={(e) => setOptions(prev => ({ ...prev, smoothSkin: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">Smooth Skin (Optional)</span>
                  </label>
                </div>
              </div>

              <StyleGallery 
                selectedStyle={options.style || 'Classic Portrait'} 
                onSelect={(style) => setOptions(prev => ({ ...prev, style }))} 
              />

              {mode === 'bg-change' && (
                <BackgroundGallery
                  selectedBg={options.background || 'Classic Studio'}
                  selectedType={options.backgroundType || 'classic'}
                  selectedColor={options.backgroundColor || '#FFFFFF'}
                  onSelect={(background, backgroundType) => setOptions(prev => ({ ...prev, background, backgroundType }))}
                  onColorSelect={(backgroundColor) => setOptions(prev => ({ ...prev, backgroundColor, backgroundType: 'color' }))}
                />
              )}

              {mode === 'merge' && restoredPhoto && mergeStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                    <h4 className="text-xs font-bold uppercase text-indigo-600 mb-2">Step 2: Background Selection</h4>
                    <p className="text-[10px] text-indigo-500 mb-4">The couple is merged! Now choose a background to place them in.</p>
                    <BackgroundGallery
                      selectedBg={options.background || 'Classic Studio'}
                      selectedType={options.backgroundType || 'classic'}
                      selectedColor={options.backgroundColor || '#FFFFFF'}
                      onSelect={(background, backgroundType) => setOptions(prev => ({ ...prev, background, backgroundType }))}
                      onColorSelect={(backgroundColor) => setOptions(prev => ({ ...prev, backgroundColor, backgroundType: 'color' }))}
                    />
                  </div>
                </motion.div>
              )}

              <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Enhancements</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={options.removeWatermark}
                      onChange={(e) => setOptions(prev => ({ ...prev, removeWatermark: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">Remove Watermark</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={options.enhancePhoto}
                      onChange={(e) => setOptions(prev => ({ ...prev, enhancePhoto: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">AI Enhancer (Optional)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group col-span-full">
                    <input
                      type="checkbox"
                      checked={options.removeScratches}
                      onChange={(e) => setOptions(prev => ({ ...prev, removeScratches: e.target.checked }))}
                      className="w-4 h-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">Scratch Remover</span>
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Output Settings</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-zinc-400">Era & Style</label>
                    <div className="flex gap-2">
                      {(['70s', '80s', 'grayscale'] as const).map((era) => (
                        <button
                          key={era}
                          onClick={() => setOptions(prev => ({ ...prev, era }))}
                          className={cn(
                            "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                            options.era === era 
                              ? "bg-zinc-900 text-white border-zinc-900" 
                              : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                          )}
                        >
                          {era === '70s' ? '70s Retro' : era === '80s' ? '80s Vintage' : 'Grayscale'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-zinc-400">Aspect Ratio</label>
                      <select
                        value={options.aspectRatio}
                        onChange={(e) => setOptions(prev => ({ ...prev, aspectRatio: e.target.value as any }))}
                        className="w-full p-2 rounded-lg border border-zinc-200 text-xs font-medium bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="square">Square (1:1)</option>
                        <option value="portrait">Portrait (3:4)</option>
                        <option value="landscape">Landscape (4:3)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-zinc-400">Framing Size</label>
                      <select
                        value={options.size}
                        onChange={(e) => setOptions(prev => ({ ...prev, size: e.target.value as any }))}
                        className="w-full p-2 rounded-lg border border-zinc-200 text-xs font-medium bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="half">Half Size (Portrait)</option>
                        <option value="full">Full Size (Body)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                id="action-button"
                disabled={
                  (mode === 'restore' && (!oldPhoto || refPhotos.length === 0)) ||
                  (mode === 'merge' && (!mergePhoto1 || !mergePhoto2)) ||
                  (mode === 'enhance' && !oldPhoto) ||
                  (mode === 'bg-change' && !oldPhoto) ||
                  isProcessing
                }
                onClick={handleAction}
                className={cn(
                  "w-full py-4 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm",
                  ((mode === 'restore' && (!oldPhoto || refPhotos.length === 0)) ||
                  (mode === 'merge' && (!mergePhoto1 || !mergePhoto2)) ||
                  (mode === 'enhance' && !oldPhoto) ||
                  (mode === 'bg-change' && !oldPhoto) ||
                  isProcessing)
                    ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                    : mode === 'merge' && mergeStep === 2 
                      ? "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98]"
                      : "bg-zinc-900 text-white hover:bg-zinc-800 active:scale-[0.98]"
                )}
              >
                {isProcessing && !processingStyle ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    {mode === 'restore' ? "Restoring..." : mode === 'merge' ? (mergeStep === 1 ? "Merging..." : "Swapping BG...") : mode === 'bg-change' ? "Changing BG..." : "Enhancing..."}
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    {mode === 'restore' ? "Restore Photo" : mode === 'merge' ? (mergeStep === 1 ? "Step 1: Merge to Couple" : "Step 2: Swap Background") : mode === 'bg-change' ? "Change Background" : "Enhance to HD"}
                  </>
                )}
              </button>

              {mode === 'merge' && mergeStep === 2 && !isProcessing && (
                <button
                  onClick={() => setMergeStep(1)}
                  className="w-full py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  ← Back to Step 1 (Re-merge)
                </button>
              )}

              <button
                id="generate-all-button"
                disabled={
                  (mode === 'restore' && (!oldPhoto || refPhotos.length === 0)) ||
                  (mode === 'merge' && (!mergePhoto1 || !mergePhoto2)) ||
                  (mode === 'enhance' && !oldPhoto) ||
                  (mode === 'bg-change' && !oldPhoto) ||
                  isProcessing
                }
                onClick={handleGenerateAll}
                className={cn(
                  "w-full py-3 rounded-2xl font-semibold text-xs transition-all flex items-center justify-center gap-2 border-2",
                  ((mode === 'restore' && (!oldPhoto || refPhotos.length === 0)) ||
                  (mode === 'merge' && (!mergePhoto1 || !mergePhoto2)) ||
                  (mode === 'enhance' && !oldPhoto) ||
                  (mode === 'bg-change' && !oldPhoto) ||
                  isProcessing)
                    ? "bg-white text-zinc-300 border-zinc-100 cursor-not-allowed"
                    : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-900 hover:text-zinc-900 active:scale-[0.98]"
                )}
              >
                {isProcessing && processingStyle ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Generating {processingStyle}...
                  </>
                ) : (
                  <>
                    <ImageIcon size={14} />
                    Generate All Styles
                  </>
                )}
              </button>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-red-600">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </div>

          {/* Right Column: Result */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-zinc-200 p-4 min-h-[500px] flex flex-col shadow-sm">
              <div className="flex items-center justify-between mb-4 px-2">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Result</span>
                {restoredPhoto && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleShare}
                      className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-600"
                      title="Share Photo"
                    >
                      <Upload size={18} className="rotate-0" />
                    </button>
                    <button
                      onClick={handleDownload}
                      className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-600"
                      title="Download Result"
                    >
                      <Download size={20} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 relative rounded-2xl overflow-hidden bg-zinc-50 border border-zinc-100 flex items-center justify-center">
                {restoredPhoto && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full pointer-events-none sm:hidden">
                    <p className="text-[10px] text-white font-medium">Long press image to save</p>
                  </div>
                )}
                <AnimatePresence mode="wait">
                  {multiResults.length > 0 ? (
                    <motion.div
                      key="multi-results"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="w-full h-full p-4 overflow-y-auto"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {multiResults.map((res, idx) => (
                          <div key={idx} className="space-y-2 group">
                            <div className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200 shadow-sm bg-white">
                              <img src={res.image} alt={res.style} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <button
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = res.image;
                                  link.download = `${res.style.toLowerCase().replace(/\s+/g, '-')}.png`;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Download size={14} />
                              </button>
                            </div>
                            <p className="text-[10px] font-bold uppercase text-zinc-500 text-center">{res.style}</p>
                          </div>
                        ))}
                        {isProcessing && processingStyle && (
                          <div className="aspect-square rounded-xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center gap-3 bg-zinc-50/50">
                            <RefreshCw size={24} className="animate-spin text-zinc-300" />
                            <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-widest">Generating {processingStyle}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ) : restoredPhoto ? (
                    <motion.img
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      src={restoredPhoto}
                      alt="Restored"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : isProcessing ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-zinc-200 border-t-indigo-600 rounded-full animate-spin" />
                        <Sparkles className="absolute inset-0 m-auto text-indigo-600 animate-pulse" size={24} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-zinc-900">
                          {mode === 'restore' ? "Enhancing details..." : mode === 'merge' ? "Merging portraits..." : mode === 'bg-swap' ? "Swapping background..." : "Upscaling to HD..."}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">This may take a few seconds</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center gap-3 text-zinc-300"
                    >
                      <ImageIcon size={64} strokeWidth={1} />
                      <p className="text-sm font-medium">
                        {mode === 'restore' ? "Restored photo will appear here" : mode === 'merge' ? "Merged couple will appear here" : mode === 'bg-swap' ? "New background photo will appear here" : "Enhanced HD photo will appear here"}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {restoredPhoto && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4"
                >
                  <button
                    onClick={handleShare}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
                  >
                    <Upload size={18} />
                    Share or Save Photo
                  </button>
                </motion.div>
              )}
            </div>
            
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                <h4 className="text-xs font-bold uppercase text-zinc-400 mb-2">How it works</h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {mode === 'enhance' 
                    ? "Our AI analyzes your low-quality photo and intelligently reconstructs missing pixels to create a high-definition version while strictly preserving original facial features."
                    : mode === 'bg-swap'
                      ? "Our AI segments the subjects from the original photo and places them into a new classic retro environment with matching lighting and shadows."
                      : "Our AI maps high-resolution facial features from your reference photo onto the target pose with 0% modification to unique details like jewelry, moles, or facial structure."
                  }
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-sm">
                <h4 className="text-xs font-bold uppercase text-zinc-400 mb-2">Best Results</h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {mode === 'enhance'
                    ? "Ensure the original photo has at least some visible facial structure. The AI works best when it can identify the key features to upscale."
                    : "Use a reference photo with similar lighting and head angle as the original for the most realistic restoration."
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-zinc-200 mt-12">
        <p className="text-center text-xs text-zinc-400">
          Powered by Gemini AI • Built for high-quality photo restoration
        </p>
      </footer>
    </div>
  );
}
