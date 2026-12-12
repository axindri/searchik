import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { FeedbackSheet } from "@/features/feedback/FeedbackSheet";

type FeedbackContextValue = {
  openFeedback: (topicId?: number) => void;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

type ProviderProps = {
  initData: string;
  children: ReactNode;
};

export function FeedbackProvider({ initData, children }: ProviderProps) {
  const [open, setOpen] = useState(false);
  const [initialTopicId, setInitialTopicId] = useState<number | undefined>();

  const openFeedback = useCallback((topicId?: number) => {
    setInitialTopicId(topicId);
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openFeedback }), [openFeedback]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <FeedbackSheet
        open={open}
        onOpenChange={setOpen}
        initData={initData}
        initialTopicId={initialTopicId}
      />
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }
  return ctx;
}