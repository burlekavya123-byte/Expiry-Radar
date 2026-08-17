import React, { useState } from "react";
import { X, Check, Image as ImageIcon } from "lucide-react";

interface AvatarPickerModalProps {
  isOpen: boolean;
  currentAvatar: string;
  onClose: () => void;
  onSelectAvatar: (url: string) => void;
}

const presetAvatars = [
  {
    name: "Eleanor Vance (Current)",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Executive Portrait 2",
    url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Executive Portrait 3",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Executive Portrait 4",
    url: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Professional Portrait 5",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Professional Portrait 6",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  },
];

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  currentAvatar,
  onClose,
  onSelectAvatar,
}) => {
  const [customUrl, setCustomUrl] = useState("");

  if (!isOpen) return null;

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      onSelectAvatar(customUrl.trim());
      onClose();
    }
  };

  return (
    <div
      id="avatar-picker-overlay"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Choose Profile Avatar
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Presets Grid */}
        <div className="grid grid-cols-3 gap-3">
          {presetAvatars.map((av, idx) => {
            const isSelected = currentAvatar === av.url;
            return (
              <button
                key={idx}
                onClick={() => {
                  onSelectAvatar(av.url);
                  onClose();
                }}
                className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer group ${
                  isSelected
                    ? "border-[#0b2b80] ring-2 ring-blue-600/30 scale-105"
                    : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <img
                  src={av.url}
                  alt={av.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                />
                {isSelected && (
                  <div className="absolute inset-0 bg-[#0b2b80]/40 flex items-center justify-center text-white">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Custom URL Option */}
        <form onSubmit={handleApplyCustom} className="pt-3 border-t border-slate-100 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Or Paste Custom Avatar Image URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://..."
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#0b2b80] text-white text-xs font-semibold rounded-lg hover:bg-[#081e5b] cursor-pointer"
            >
              Apply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
