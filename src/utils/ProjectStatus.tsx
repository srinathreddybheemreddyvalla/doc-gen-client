
export type PipelineStatus = {
  stage: number;
  status: 'idle' | 'processing' | 'completed' | 'failed';
};

const KEY = (projectId: string) => `pipeline_status_${projectId}`;

export const getProjectStatus = (projectId: string): PipelineStatus => {
  try {
    const raw = localStorage.getItem(KEY(projectId));
    if (raw) return JSON.parse(raw);
  } catch {}
  return { stage: 0, status: 'idle' };
};

export const setProjectStatus = (projectId: string, update: PipelineStatus) => {
  try {
    localStorage.setItem(KEY(projectId), JSON.stringify(update));
  } catch {}
};

export const clearProjectStatus = (projectId: string) => {
  try {
    localStorage.removeItem(KEY(projectId));
  } catch {}
};