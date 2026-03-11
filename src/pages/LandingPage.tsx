import React, { useEffect, useState, useRef } from 'react';
import { Search, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';
import { clearProjectStatus } from '../utils/ProjectStatus';
import { getProjects, createProject, updateProject, deleteProject, Project } from '../api/projects';

export const LandingPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const sliderRef = useRef<HTMLDivElement>(null);

  const itemsPerPage = 3;
  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);

  useEffect(() => {
    const handleScroll = () => {
      if (sliderRef.current) {
        const { scrollLeft, clientWidth } = sliderRef.current;
        const newPage = Math.round(scrollLeft / clientWidth) + 1;
        if (newPage !== currentPage && newPage > 0 && newPage <= totalPages) {
          setCurrentPage(newPage);
        }
      }
    };

    const slider = sliderRef.current;
    if (slider) {
      slider.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (slider) {
        slider.removeEventListener('scroll', handleScroll);
      }
    };
  }, [currentPage, totalPages]);

  // Fetch projects from API
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (error) {
        console.error('Failed to fetch projects', error);
      }
    };
    fetchProjects();
  }, []);

  
  

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;

    try {
      const created = await createProject(newProject);
      setProjects([created, ...projects]);
      setNewProject({ name: '', description: '' });
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to create project', error);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.name.trim()) return;

    try {
      const updated = await updateProject(editingProject.id, editingProject);
      setProjects(projects.map(p => p.id === updated.id ? updated : p));
      setIsEditModalOpen(false);
      setEditingProject(null);
    } catch (error) {
      console.error('Failed to update project', error);
    }
  };

  const handleDeleteProject = async (id: string) => {
  if (window.confirm('Are you sure you want to delete this project?')) {
    try {
      await deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
      
      clearProjectStatus(id);
    } catch (error) {
      console.error('Failed to delete project', error);
    }
  }
};

  const scroll = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const { scrollLeft, clientWidth } = sliderRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      sliderRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };


  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Projects</h2>
          <p className="text-gray-500">Select a project to view</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-64 border border-gray-200 pl-10 pr-4 text-sm focus:border-[#007B65] focus:outline-none"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
           className="flex h-10 cursor-pointer items-center gap-2 bg-[#007B65] px-4 text-sm font-medium text-white hover:bg-[#006654]"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>
      </div>

      <div className="relative group">
        {filteredProjects.length > 0 && (
          <>
            <button 
              onClick={() => scroll('left')}
              className={`absolute -left-6 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center cursor-pointer border border-gray-200 bg-white text-gray-600 shadow-md transition-opacity hover:bg-gray-50 ${currentPage === 1 ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100'}`}
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => scroll('right')}
              className={`absolute -right-6 top-1/2 z-10 -translate-y-1/2 flex h-10 w-10 items-center justify-center cursor-pointer border border-gray-200 bg-white text-gray-600 shadow-md transition-opacity hover:bg-gray-50 ${currentPage === totalPages ? 'opacity-0 pointer-events-none' : 'opacity-0 group-hover:opacity-100'}`}
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}

        <div 
          ref={sliderRef}
          className="flex gap-6 overflow-x-auto scroll-smooth pb-4 scrollbar-hide snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filteredProjects.map((project) => (
            <div key={project.id} className="min-w-[calc(33.333%-16px)] flex-shrink-0 snap-start">
              <ProjectCard 
                {...project} 
                onEdit={() => {
                  setEditingProject({ ...project });
                  setIsEditModalOpen(true);
                }}
                onDelete={() => handleDeleteProject(project.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {filteredProjects.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-gray-500">No projects found matching your search.</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => {
                if (sliderRef.current) {
                  const { clientWidth } = sliderRef.current;
                  sliderRef.current.scrollTo({ left: (page - 1) * clientWidth, behavior: 'smooth' });
                  setCurrentPage(page);
                }
              }}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center text-sm transition-all ${
                currentPage === page
                  ? 'bg-[#007B65] text-white shadow-sm'
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      {/* New Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md  bg-white p-8 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">Create New Project</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <p className="mb-8 text-sm text-[#007B65]/70">
              Start a new documentation project by defining your project details below.
            </p>
            
            <form onSubmit={handleCreateProject} className="space-y-6">
              <div>
                <label className="mb-2 block text-base font-bold text-gray-900">Project Name</label>
                <input
                  type="text"
                  required
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  placeholder="e.g. System Audit 2026"
                  className="w-full  border-2 border-[#007B65]/30 px-4 py-3 text-sm focus:border-[#007B65] focus:outline-none placeholder:text-gray-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-base font-bold text-gray-900">Description</label>
                <textarea
                  rows={4}
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="Describe the scope and goals..."
                  className="w-full  border border-gray-200 px-4 py-3 text-sm focus:border-[#007B65] focus:outline-none placeholder:text-gray-400"
                />
              </div>
              <div className="mt-10 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className=" border border-gray-200 px-8 py-2.5 text-base font-bold text-gray-900 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#007B65] px-8 py-2.5 text-base font-bold text-white hover:bg-[#006654]"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Project Modal */}
      {isEditModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md  bg-white p-8 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-900">Edit Project</h3>
              <button 
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingProject(null);
                }} 
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <p className="mb-8 text-sm text-[#007B65]/70">
              Update your project details below.
            </p>
            
            <form onSubmit={handleUpdateProject} className="space-y-6">
              <div>
                <label className="mb-2 block text-base font-bold text-gray-900">Project Name</label>
                <input
                  type="text"
                  required
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  placeholder="e.g. System Audit 2026"
                  className="w-full  border-2 border-[#007B65]/30 px-4 py-3 text-sm focus:border-[#007B65] focus:outline-none placeholder:text-gray-400"
                />
              </div>
              <div>
                <label className="mb-2 block text-base font-bold text-gray-900">Description</label>
                <textarea
                  rows={4}
                  value={editingProject.description}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  placeholder="Describe the scope and goals..."
                  className="w-full  border border-gray-200 px-4 py-3 text-sm focus:border-[#007B65] focus:outline-none placeholder:text-gray-400"
                />
              </div>
              <div className="mt-10 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingProject(null);
                  }}
                  className=" border border-gray-200 px-8 py-2.5 text-base font-bold text-gray-900 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className=" bg-[#007B65] px-8 py-2.5 text-base font-bold text-white hover:bg-[#006654]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
