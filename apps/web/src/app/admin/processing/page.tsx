import { ProcessingQueue } from '@/components/admin/ProcessingQueue';
import { ToastProvider } from '@/components/ui/Toast';

export default function ProcessingPage() {
  return (
    <ToastProvider>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Processing Queue</h1>
          <p className="text-text-secondary text-sm">
            Review AI-extracted data before approving it into the database.
          </p>
        </div>
        <ProcessingQueue />
      </div>
    </ToastProvider>
  );
}
