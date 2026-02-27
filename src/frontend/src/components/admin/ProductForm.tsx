import React, { useState, useEffect, useRef } from 'react';
import { useAddNewProduct, useUpdateProduct } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  ArrowLeft, Package, AlertCircle, ImageIcon, Upload, Camera,
  X, RefreshCw, ZapOff, CheckCircle2, FileImage,
} from 'lucide-react';
import type { Product } from '../../backend';
import { useCamera } from '../../camera/useCamera';

const CATEGORIES = [
  'Groceries', 'Vegetables', 'Fruits', 'Dairy', 'Beverages',
  'Snacks', 'Bakery', 'Household', 'Personal Care',
];

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const COMPRESS_MAX_DIMENSION = 1200;
const COMPRESS_QUALITY = 0.85;

/**
 * Compress an image File using a canvas, targeting a max dimension and JPEG quality.
 * Returns a base64 data URL of the compressed image.
 */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;

      // Scale down if either dimension exceeds the max
      if (width > COMPRESS_MAX_DIMENSION || height > COMPRESS_MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height / width) * COMPRESS_MAX_DIMENSION);
          width = COMPRESS_MAX_DIMENSION;
        } else {
          width = Math.round((width / height) * COMPRESS_MAX_DIMENSION);
          height = COMPRESS_MAX_DIMENSION;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', COMPRESS_QUALITY));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image for compression'));
    };

    img.src = objectUrl;
  });
}

interface ProductFormProps {
  product?: Product | null;
  onClose: () => void;
}

function CameraModal({
  open,
  onClose,
  onCapture,
}: {
  open: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}) {
  const {
    isActive,
    isSupported,
    error: cameraError,
    isLoading: cameraLoading,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    videoRef,
    canvasRef,
  } = useCamera({ facingMode: 'environment', quality: 0.85, format: 'image/jpeg' });

  useEffect(() => {
    try {
      if (open) {
        startCamera().catch(() => {
          // Camera start failed — error state handled inside useCamera
        });
      } else {
        stopCamera().catch(() => {
          // Camera stop failed — not critical
        });
      }
    } catch {
      // Prevent any synchronous errors from crashing the component
    }
  }, [open, startCamera, stopCamera]);

  const handleCapture = async () => {
    const file = await capturePhoto();
    if (!file) return;
    try {
      // Compress the captured photo too
      const compressed = await compressImage(file);
      onCapture(compressed);
    } catch {
      // Fallback: read as-is
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) onCapture(result);
      };
      reader.readAsDataURL(file);
    }
    stopCamera();
    onClose();
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            Capture Product Photo
          </DialogTitle>
        </DialogHeader>

        <div className="relative bg-black" style={{ minHeight: 280 }}>
          {isSupported === false && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-white px-4 text-center">
              <ZapOff className="h-10 w-10 text-destructive" />
              <p className="text-sm">Camera is not supported in this browser.</p>
            </div>
          )}

          {isSupported !== false && cameraError && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-white px-4 text-center">
              <AlertCircle className="h-10 w-10 text-destructive" />
              <p className="text-sm">{cameraError.message}</p>
              <Button size="sm" variant="outline" onClick={() => startCamera()}>
                <RefreshCw className="h-4 w-4 mr-1" /> Retry
              </Button>
            </div>
          )}

          {isSupported !== false && !cameraError && (
            <>
              {cameraLoading && !isActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-10">
                  <span className="animate-spin h-8 w-8 border-4 border-white border-t-transparent rounded-full" />
                </div>
              )}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full"
                style={{ minHeight: 280, objectFit: 'cover', display: 'block' }}
              />
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <DialogFooter className="flex flex-row gap-2 px-4 py-3 bg-background">
          <Button variant="outline" onClick={handleClose} className="flex-1">
            <X className="h-4 w-4 mr-1" /> Cancel
          </Button>
          <Button
            variant="outline"
            onClick={() => switchCamera()}
            disabled={cameraLoading || !isActive}
            className="hidden sm:flex"
          >
            <RefreshCw className="h-4 w-4 mr-1" /> Flip
          </Button>
          <Button
            onClick={handleCapture}
            disabled={!isActive || cameraLoading}
            className="flex-1"
          >
            <Camera className="h-4 w-4 mr-1" />
            {cameraLoading ? 'Starting...' : 'Capture'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ProductForm({ product, onClose }: ProductFormProps) {
  const addProduct = useAddNewProduct();
  const updateProduct = useUpdateProduct();

  const [name, setName] = useState('');
  const [priceAmount, setPriceAmount] = useState('');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState('kg');
  const [imageUrl, setImageUrl] = useState('');
  const [available, setAvailable] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [stockQuantity, setStockQuantity] = useState('0');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [imageSizeWarning, setImageSizeWarning] = useState('');
  const [isCompressing, setIsCompressing] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [imageInputMode, setImageInputMode] = useState<'url' | 'upload' | 'camera'>('url');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = !!product;

  useEffect(() => {
    if (product) {
      setName(product.name);
      setPriceAmount(Number(product.priceAmount).toString());
      setWeight(product.weight.toString());
      setWeightUnit(product.weightUnit);
      setImageUrl(product.imageUrl);
      setAvailable(product.available);
      setSelectedCategories(product.categories);
      setStockQuantity(Number(product.stockQuantity).toString());
      setNotes(product.notes || '');
    }
  }, [product]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageSizeWarning('');

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setImageSizeWarning(
        `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — images larger than ${MAX_FILE_SIZE_MB} MB will be automatically compressed.`,
      );
    }

    setIsCompressing(true);
    try {
      const compressed = await compressImage(file);
      setImageUrl(compressed);
    } catch {
      // Fallback: read as-is
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (result) setImageUrl(result);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsCompressing(false);
    }

    e.target.value = '';
  };

  const handleCameraCapture = (dataUrl: string) => {
    setImageUrl(dataUrl);
    setImageSizeWarning('');
  };

  const clearImage = () => {
    setImageUrl('');
    setImageSizeWarning('');
  };

  const validate = () => {
    if (!name.trim()) return 'Product name is required.';
    const price = parseFloat(priceAmount);
    if (isNaN(price) || price < 0) return 'Enter a valid price.';
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return 'Enter a valid weight.';
    const stock = parseInt(stockQuantity, 10);
    if (isNaN(stock) || stock < 0) return 'Enter a valid stock quantity (0 or more).';
    if (selectedCategories.length === 0) return 'Select at least one category.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const params = {
      name: name.trim(),
      categories: selectedCategories,
      priceAmount: BigInt(Math.round(parseFloat(priceAmount))),
      priceCurrency: 'INR',
      imageURL: imageUrl.trim(),
      available,
      weight: parseFloat(weight),
      weightUnit,
      stockQuantity: BigInt(parseInt(stockQuantity, 10)),
      notes: notes.trim(),
    };

    try {
      if (isEditing && product) {
        await updateProduct.mutateAsync({ id: product.id, ...params });
      } else {
        await addProduct.mutateAsync(params);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save product. Please try again.');
    }
  };

  const isPending = addProduct.isPending || updateProduct.isPending;
  const isBase64Image = imageUrl.startsWith('data:image/');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onClose} className="h-9 w-9">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Package className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isEditing ? 'Update product details below.' : 'Fill in the details to add a new product.'}
            </p>
          </div>
        </div>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Product Details</CardTitle>
          <CardDescription>All fields marked with * are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="product-name">Product Name *</Label>
              <Input
                id="product-name"
                placeholder="e.g. Basmati Rice"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
              />
            </div>

            {/* Price & Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="product-price">Price (₹) *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₹</span>
                  <Input
                    id="product-price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(e.target.value)}
                    className="pl-7"
                    disabled={isPending}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="product-stock">Stock Quantity *</Label>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Weight */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="product-weight">Weight / Quantity *</Label>
                <Input
                  id="product-weight"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="product-unit">Unit *</Label>
                <select
                  id="product-unit"
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value)}
                  disabled={isPending}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="L">L</option>
                  <option value="ml">ml</option>
                  <option value="pcs">pcs</option>
                  <option value="pack">pack</option>
                  <option value="dozen">dozen</option>
                </select>
              </div>
            </div>

            {/* Product Image — enhanced section */}
            <div className="space-y-2">
              <Label>Product Image</Label>

              {/* Mode selector tabs */}
              <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  disabled={isPending}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    imageInputMode === 'url'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  disabled={isPending}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    imageInputMode === 'upload'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('camera')}
                  disabled={isPending}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    imageInputMode === 'camera'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  Camera
                </button>
              </div>

              {/* URL input */}
              {imageInputMode === 'url' && (
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="product-image"
                    placeholder="https://example.com/image.jpg"
                    value={isBase64Image ? '' : imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="pl-9"
                    disabled={isPending}
                  />
                </div>
              )}

              {/* File upload */}
              {imageInputMode === 'upload' && (
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={isPending || isCompressing}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isPending || isCompressing}
                    className="w-full border-dashed h-12 gap-2"
                  >
                    {isCompressing ? (
                      <>
                        <span className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                        Compressing image…
                      </>
                    ) : (
                      <>
                        <FileImage className="h-4 w-4" />
                        {imageUrl ? 'Change Image File' : 'Choose Image File'}
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Supports JPG, PNG, WebP, GIF · Large images are automatically compressed
                  </p>

                  {/* Size warning */}
                  {imageSizeWarning && (
                    <Alert className="py-2 border-amber-500/40 bg-amber-50 dark:bg-amber-950/20">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
                        {imageSizeWarning}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}

              {/* Camera capture */}
              {imageInputMode === 'camera' && (
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCameraOpen(true)}
                    disabled={isPending}
                    className="w-full border-dashed h-12 gap-2"
                  >
                    <Camera className="h-4 w-4" />
                    {imageUrl ? 'Retake Photo' : 'Open Camera'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    Use your device camera to capture a product photo
                  </p>
                </div>
              )}

              {/* Image preview */}
              {imageUrl && !isCompressing && (
                <div className="relative mt-2 rounded-lg overflow-hidden border border-border bg-muted/30 flex items-center gap-3 p-2">
                  <div className="h-20 w-20 rounded-md overflow-hidden shrink-0 bg-background border border-border">
                    <img
                      src={imageUrl}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                      <p className="text-sm font-medium text-foreground">Image Preview</p>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {isBase64Image ? 'Uploaded / captured image (compressed)' : imageUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearImage}
                    disabled={isPending}
                    className="shrink-0 p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Compressing placeholder */}
              {isCompressing && (
                <div className="mt-2 rounded-lg border border-border bg-muted/30 flex items-center gap-3 p-3">
                  <span className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full shrink-0" />
                  <p className="text-sm text-muted-foreground">Compressing image, please wait…</p>
                </div>
              )}
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <Label>Categories *</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    disabled={isPending}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      selectedCategories.includes(cat)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="flex items-center justify-between rounded-lg border border-border p-3 bg-muted/20">
              <div>
                <Label htmlFor="product-available" className="text-sm font-medium cursor-pointer">
                  Available for Purchase
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Toggle off to hide this product from customers
                </p>
              </div>
              <Switch
                id="product-available"
                checked={available}
                onCheckedChange={setAvailable}
                disabled={isPending}
              />
            </div>

            {/* Notes / Messages */}
            <div className="space-y-1.5">
              <Label htmlFor="product-notes">Notes / Messages</Label>
              <Textarea
                id="product-notes"
                placeholder="Enter any additional product notes, messages, or details (e.g. allergen info, storage instructions, special offers)…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={isPending}
                rows={3}
                className="resize-y min-h-[80px]"
              />
              <p className="text-xs text-muted-foreground">
                Optional — these notes will be visible to customers on the product card.
              </p>
            </div>

            {/* Error */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isPending}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || isCompressing}
                className="flex-1 bg-primary hover:bg-primary/90"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    {isEditing ? 'Updating…' : 'Adding…'}
                  </span>
                ) : (
                  isEditing ? 'Update Product' : 'Add Product'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </div>
  );
}
