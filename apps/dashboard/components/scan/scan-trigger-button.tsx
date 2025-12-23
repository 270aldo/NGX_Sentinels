"use client";

import { useState } from "react";
import { GlowButton } from "@/components/ngx/glow-button";
import { ScanProgressModal } from "./scan-progress-modal";
import { Scan } from "lucide-react";

interface ScanTriggerButtonProps {
  scanType?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScanTriggerButton({
  scanType = "full_security_scan",
  variant = "primary",
  size = "md",
  className,
}: ScanTriggerButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <GlowButton
        variant={variant}
        size={size}
        className={className}
        onClick={() => setModalOpen(true)}
        leftIcon={<Scan size={size === "sm" ? 14 : size === "lg" ? 20 : 16} />}
      >
        Run Scan
      </GlowButton>

      <ScanProgressModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        scanType={scanType}
      />
    </>
  );
}
