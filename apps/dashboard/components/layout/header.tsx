"use client";

import { useState } from "react";
import { Play, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const scanTypes = [
  { value: "full", label: "Full Scan", description: "All agents" },
  { value: "quick", label: "Quick Scan", description: "Health + Deps" },
  { value: "security", label: "Security", description: "GUARDIAN only" },
  { value: "quality", label: "Quality", description: "AUDITOR only" },
];

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedScan, setSelectedScan] = useState(scanTypes[0]);

  const handleScan = (): void => {
    // TODO: Implement scan trigger
    console.log("Starting scan:", selectedScan.value);
    setIsOpen(false);
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {/* Scan Button with Dropdown */}
      <div className="relative">
        <div className="flex">
          <button
            onClick={handleScan}
            className="flex items-center gap-2 rounded-l-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Play className="h-4 w-4" />
            {selectedScan.label}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-r-lg border-l border-primary-foreground/20 bg-primary px-2 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
          </button>
        </div>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg border border-border bg-card shadow-lg">
            {scanTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => {
                  setSelectedScan(type);
                  setIsOpen(false);
                }}
                className={cn(
                  "flex w-full flex-col px-4 py-2 text-left text-sm transition-colors hover:bg-accent",
                  selectedScan.value === type.value && "bg-accent"
                )}
              >
                <span className="font-medium">{type.label}</span>
                <span className="text-xs text-muted-foreground">{type.description}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
