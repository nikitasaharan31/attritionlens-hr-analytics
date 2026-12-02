import { X } from 'lucide-react';
import { DataDictionaryEntry } from '../types/hr';

interface DataDictionaryModalProps {
  open: boolean;
  onClose: () => void;
  entries: DataDictionaryEntry[];
  datasetName: string;
}

export function DataDictionaryModal({
  open,
  onClose,
  entries,
  datasetName,
}: DataDictionaryModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dict-modal-title"
      className="fixed inset-0 z-50 bg-[#060E1C]/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFCF7] border border-[#E4D9C9] rounded-xl shadow-[0_24px_56px_rgba(41,40,33,0.28)] w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E4D9C9] flex items-center justify-between gap-4">
          <div>
            <h2 id="dict-modal-title" className="font-display text-[18px] font-bold text-[#292821]">
              Data Dictionary &amp; Variable Definitions
            </h2>
            <p className="text-[13px] text-[#82796D] mt-0.5">
              Schema reference for {datasetName} ({entries.length} documented fields)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close data dictionary"
            className="p-2 rounded-lg text-[#82796D] hover:text-[#292821] hover:bg-[#EFE7DA] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto">
          <table className="w-full text-[13px] border-collapse">
            <thead className="sticky top-0 bg-[#FFFCF7]">
              <tr className="border-b border-[#E4D9C9] text-[#82796D]">
                <th className="py-2.5 pr-3 text-left font-semibold">Variable</th>
                <th className="py-2.5 px-3 text-left font-semibold">Category</th>
                <th className="py-2.5 pl-3 text-left font-semibold">Definition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4D6]">
              {entries.map((entry) => (
                <tr key={entry.column} className="hover:bg-[#F5EFE4]/70 transition-colors">
                  <td className="py-2.5 pr-3 font-mono font-medium text-[#292821] whitespace-nowrap">
                    {entry.column}
                  </td>
                  <td className="py-2.5 px-3 text-[#82796D] whitespace-nowrap">{entry.category}</td>
                  <td className="py-2.5 pl-3 text-[#4E493F] leading-relaxed">{entry.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-[#E4D9C9] bg-[#EFE7DA]/70 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-semibold text-[#FFFCF7] bg-[#0B182C] rounded-lg hover:bg-[#142947] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
