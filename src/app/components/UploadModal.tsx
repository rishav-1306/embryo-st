import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Upload,
  FileImage,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X
} from "lucide-react";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export function UploadModal({ open, onClose }: UploadModalProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [embryoId, setEmbryoId] = useState("");
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles(Array.from(e.target.files));
      setUploadStatus('idle');
    }
  };

  const handleUpload = () => {
    if (uploadedFiles.length === 0) {
      setUploadStatus('error');
      return;
    }

    setUploadStatus('uploading');
    
    // Simulate upload process
    setTimeout(() => {
      setUploadStatus('success');
      setTimeout(() => {
        handleReset();
        onClose();
      }, 2000);
    }, 1500);
  };

  const handleReset = () => {
    setUploadedFiles([]);
    setEmbryoId("");
    setUploadStatus('idle');
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Embryo Data</DialogTitle>
          <DialogDescription>
            Upload time-lapse imaging sequences or embryo development data for AI analysis.
            All data must comply with HIPAA/GDPR requirements and institutional protocols.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="images" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="images">
              <FileImage className="w-4 h-4 mr-2" />
              Time-Lapse Images
            </TabsTrigger>
            <TabsTrigger value="data">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Data Files
            </TabsTrigger>
          </TabsList>

          <TabsContent value="images" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="embryo-id">Embryo ID (Required)</Label>
              <Input
                id="embryo-id"
                placeholder="e.g., EMB-2026-001"
                value={embryoId}
                onChange={(e) => setEmbryoId(e.target.value)}
              />
              <p className="text-xs text-slate-500">
                Enter a unique identifier for this embryo case
              </p>
            </div>

            <div className="space-y-2">
              <Label>Time-Lapse Image Sequence</Label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*,.dcm,.dicom"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                  <div className="text-sm font-medium text-slate-900 mb-1">
                    Click to upload or drag and drop
                  </div>
                  <div className="text-xs text-slate-500">
                    Supported formats: PNG, JPEG, TIFF, DICOM
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Maximum 1000 frames per embryo
                  </div>
                </label>
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Files ({uploadedFiles.length})</Label>
                <div className="border rounded-lg max-h-48 overflow-y-auto">
                  {uploadedFiles.slice(0, 10).map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between px-3 py-2 border-b last:border-b-0 text-sm"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <FileImage className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate text-slate-700">{file.name}</span>
                        <span className="text-slate-500 text-xs flex-shrink-0">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-slate-400 hover:text-red-600 ml-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {uploadedFiles.length > 10 && (
                    <div className="px-3 py-2 text-xs text-slate-500 text-center">
                      + {uploadedFiles.length - 10} more files
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <div className="font-semibold mb-1">Image Sequence Requirements</div>
                  <ul className="space-y-1 text-blue-800">
                    <li>• Images must be ordered chronologically</li>
                    <li>• Consistent time intervals between frames (recommended: 10-15 min)</li>
                    <li>• Minimum 100 frames for reliable AI analysis</li>
                    <li>• All images from same embryo and imaging session</li>
                  </ul>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="embryo-id-data">Embryo ID (Required)</Label>
              <Input
                id="embryo-id-data"
                placeholder="e.g., EMB-2026-001"
                value={embryoId}
                onChange={(e) => setEmbryoId(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Data File Upload</Label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition-colors">
                <input
                  type="file"
                  accept=".csv,.json,.xml"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="data-upload"
                />
                <label htmlFor="data-upload" className="cursor-pointer">
                  <FileSpreadsheet className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                  <div className="text-sm font-medium text-slate-900 mb-1">
                    Click to upload data file
                  </div>
                  <div className="text-xs text-slate-500">
                    Supported formats: CSV, JSON, XML
                  </div>
                </label>
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Selected File</Label>
                <div className="border rounded-lg">
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <FileSpreadsheet className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="truncate text-slate-700">{file.name}</span>
                        <span className="text-slate-500 text-xs flex-shrink-0">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-slate-400 hover:text-red-600 ml-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <div className="font-semibold mb-1">Expected Data Format</div>
                  <div className="text-blue-800 space-y-1">
                    <p><strong>CSV/JSON must include:</strong></p>
                    <ul className="ml-4 space-y-1">
                      <li>• Frame index or timestamp</li>
                      <li>• Time in hours post-fertilization</li>
                      <li>• Development stage annotations (optional)</li>
                      <li>• Image file paths or references</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-900">
                  <div className="font-semibold mb-1">Data Security Notice</div>
                  <div className="text-amber-800">
                    Ensure all patient identifiers are removed. Data must be anonymized 
                    according to institutional IRB protocols. EmbryogenAI processing occurs 
                    on secure, HIPAA-compliant infrastructure.
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Upload status */}
        {uploadStatus === 'success' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="font-semibold">Upload Successful</span>
            </div>
            <p className="text-sm text-emerald-800 mt-1">
              Data uploaded successfully. AI analysis will begin processing.
            </p>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-900">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="font-semibold">Upload Failed</span>
            </div>
            <p className="text-sm text-red-800 mt-1">
              Please select files and provide an embryo ID before uploading.
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={uploadStatus === 'uploading'}
          >
            Reset
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={uploadStatus === 'uploading'}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={uploadStatus === 'uploading' || uploadedFiles.length === 0 || !embryoId}
            >
              {uploadStatus === 'uploading' ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload & Analyze
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
