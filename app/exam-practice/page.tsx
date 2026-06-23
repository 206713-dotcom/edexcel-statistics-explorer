import { ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ExamPractice } from "@/components/ExamPractice";

export default function ExamPracticePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Deliberate practice"
        title="Exam practice generator"
        description="Work through 390 distinct Edexcel-style questions across the full distribution syllabus, with progressive hints and complete worked solutions."
        icon={ClipboardCheck}
      />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-7 lg:py-12">
        <ExamPractice />
      </div>
    </div>
  );
}
