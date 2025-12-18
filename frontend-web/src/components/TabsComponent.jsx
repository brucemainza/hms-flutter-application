import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * A reusable Tabs component wrapper for use in forms.
 * It uses a fixed border-based style for the triggers and content.
 * * @param {object[]} tabs - An array of tab objects: { value: string, label: string, content: React.ReactNode }
 * @param {string} value - The currently active tab value (controlled component).
 * @param {(value: string) => void} onValueChange - Callback function when a tab is clicked.
 * @param {string} [className] - Optional class names for the main Tabs container.
 */
export default function TabsComponent({
  tabs,
  value,
  onValueChange,
  className = "w-full",
}) {
  // Custom styling extracted from the original StepTwoPayment.jsx
  const customTabsListClass = "bg-transparent";
  const customTabsTriggerClass =
    "after:-mb-1 relative after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 hover:bg-accent hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:hover:bg-accent data-[state=active]:after:bg-primary";
  const customTabsContentClass =
    "text-xs p-4 mt-0 rounded-b-lg rounded-tr-lg space-y-4";

  if (!tabs || tabs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No tab configuration provided.
      </p>
    );
  }

  return (
    <Tabs value={value} onValueChange={onValueChange} className={className}>
      {/* Tab Triggers */}
      <TabsList className={customTabsListClass}>
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={customTabsTriggerClass}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Tab Contents */}
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className={customTabsContentClass}
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
