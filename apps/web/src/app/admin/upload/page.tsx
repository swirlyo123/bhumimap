import { FileUploader } from '@/components/admin/FileUploader';
import { ToastProvider } from '@/components/ui/Toast';

export default function UploadPage() {
  return (
    <ToastProvider>
      <div className="p-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Upload Data</h1>
          <p className="text-text-secondary text-sm">
            Upload RTC records, mutation registers, encumbrance certificates, or any land record documents.
            AI will automatically extract and structure the data.
          </p>
        </div>
        <FileUploader />
      </div>
    </ToastProvider>
  );
}
