import { Sheet, SheetContent } from "@/shared/ui/sheet";
import { FeedbackForm } from "@/features/feedback/FeedbackForm";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initData: string;
  initialTopicId?: number;
};

export function FeedbackSheet({ open, onOpenChange, initData, initialTopicId }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[90vh] gap-0 overflow-y-auto rounded-t-xl px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <FeedbackForm
          initData={initData}
          initialTopicId={initialTopicId}
          active={open}
          showTitle
          idPrefix="sheet-feedback"
          onSubmitted={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}