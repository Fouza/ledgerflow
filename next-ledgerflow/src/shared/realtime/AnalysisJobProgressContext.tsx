import { createContext, useContext } from "react";

export interface AnalysisJobProgress {
  jobId: string;
  progress: number;
  status: string;
  callIds: string[];
}

interface AnalysisJobProgressContextValue {
  currentJob: AnalysisJobProgress | null;
  setCurrentJob: (job: AnalysisJobProgress | null) => void;
}

export const AnalysisJobProgressContext =
  createContext<AnalysisJobProgressContextValue | null>(null);

export function useAnalysisJobProgress() {
  const ctx = useContext(AnalysisJobProgressContext);
  return ctx ?? { currentJob: null, setCurrentJob: () => {} };
}
