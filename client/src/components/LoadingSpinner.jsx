export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#c8e6c9] border-t-[#2e7d32]" />
      <p className="text-sm font-medium text-gray-600">{label}</p>
    </div>
  );
}
