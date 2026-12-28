import { DownloadCloud } from "lucide-react";
import React from "react";
import { BrutalButton } from "~/components/ui/brutal-button";

export function ResumeButton({
  dark,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <BrutalButton
      href="/resume.pdf"
      download="Shadrach-Esin-Resume.pdf"
      label="Download resume"
      icon={DownloadCloud}
      dark={dark}
      className={className}
    />
  );
}
