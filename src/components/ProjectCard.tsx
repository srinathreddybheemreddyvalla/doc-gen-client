import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, ArrowRight, Pencil, Trash2, Loader2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getProjectStatus } from '../utils/ProjectStatus'; // adjust path as needed

interface ProjectCardProps {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  id,
  name,
  description,
  createdAt,
  onEdit,
  onDelete,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Read persisted status on mount
  const pipelineStatus = getProjectStatus(id);
  const isProcessing = pipelineStatus.status === 'processing';
  const isCompleted = pipelineStatus.status === 'completed';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleCardClick = () => {
    if (isCompleted) {
      // Documents are ready — go straight to selection/results
      navigate(`/selection/${id}`);
    } else {
      // idle or processing — go to upload page (UploadPage will handle resuming)
      navigate(`/upload/${id}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative flex cursor-pointer flex-col border border-gray-200 bg-white p-6 transition-all hover:border-[#007B65] hover:shadow-md"
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{name}</h3>
          <p className="text-xs text-gray-400">Created on {createdAt}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Status badge */}
          {isProcessing && (
            <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-600 border border-amber-200">
              <Loader2 size={11} className="animate-spin" />
              Processing
            </span>
          )}
          {isCompleted && (
            <span className="flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-1 text-xs font-medium text-[#007B65] border border-[#007B65]/20">
              <CheckCircle size={11} />
              Ready
            </span>
          )}

          <div className="relative" ref={menuRef}>
            <button
              onClick={handleMenuClick}
              className="cursor-pointer text-gray-400 hover:text-gray-600"
            >
              <MoreHorizontal size={20} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-full z-10 mt-1 w-48 border border-gray-100 bg-white py-1 shadow-lg">
                <button
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onEdit?.();
                  }}
                >
                  <Pencil size={16} className="text-gray-500" />
                  Edit Project
                </button>

                <button
                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-gray-50"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(false);
                    onDelete?.();
                  }}
                >
                  <Trash2 size={16} className="text-red-500" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mb-8 flex-grow">
        <p className="text-sm text-gray-600">{description}</p>
      </div>

      <div className="mt-auto border-t border-gray-100 pt-4 flex justify-end">
        <ArrowRight
          className="text-gray-300 transition-colors group-hover:text-[#007B65]"
          size={20}
        />
      </div>
    </div>
  );
};