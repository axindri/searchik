import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { copy } from "@/shared/config/copy";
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
        className="max-h-[90vh] overflow-y-auto rounded-t-xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <SheetHeader className="text-left">
          <SheetTitle>{copy.feedbackTitle}</SheetTitle>
        </SheetHeader>
        <div className="pt-4">
          <FeedbackForm
            initData={initData}
            initialTopicId={initialTopicId}
            active={open}
            idPrefix="sheet-feedback"
            onSubmitted={() => onOpenChange(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}