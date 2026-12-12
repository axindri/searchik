import { ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FeedbackForm } from "@/features/feedback/FeedbackForm";
import { copy } from "@/shared/config/copy";
import { iconMonoClass } from "@/shared/ui/app-icon";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { PageLayout } from "@/shared/ui/page-layout";

type Props = {
  initData: string;
};

export function FeedbackPage({ initData }: Props) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const topicParam = searchParams.get("topic_id");
  const initialTopicId =
    topicParam && !Number.isNaN(Number(topicParam)) ? Number(topicParam) : undefined;

  return (
    <PageLayout className="gap-4 py-6">
      <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(-1)}>
        <ArrowLeft data-icon="inline-start" className={iconMonoClass} />
        {copy.back}
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{copy.feedbackTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <FeedbackForm
            initData={initData}
            initialTopicId={initialTopicId}
            active
            idPrefix="page-feedback"
            onSubmitted={() => navigate("/topics")}
          />
        </CardContent>
      </Card>
    </PageLayout>
  );
}