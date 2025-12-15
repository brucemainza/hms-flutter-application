// src/components/ui/chart.jsx

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils"; // Ensure this path is correct: src/lib/utils.js

/**
 * ChartContext provides the chart's configuration, including colors defined via CSS variables.
 * This is crucial for matching the chart's appearance to the Shadcn theme.
 */
const ChartContext = React.createContext(null);

const chartVariants = cva("h-full w-full", {
  variants: {
    padding: {
      default: "p-6",
      none: "p-0",
    },
  },
  defaultVariants: {
    padding: "default",
  },
});

/**
 * ChartContainer is the main wrapper for Recharts components.
 * It reads configuration and applies styles.
 */
const ChartContainer = React.forwardRef(
  ({ id, className, children, config, padding = "default", ...props }, ref) => {
    const chartId = React.useId() || id;

    if (!config || Object.keys(config).length === 0) {
      console.warn(
        "ChartContainer requires a 'config' prop for color mapping."
      );
    }

    return (
      <ChartContext.Provider value={{ config }}>
        <div
          data-chart={chartId}
          ref={ref}
          className={cn(chartVariants({ padding }), "flex flex-col", className)}
          {...props}
        >
          <style
            dangerouslySetInnerHTML={{
              __html: [
                `[data-chart="${chartId}"] {`,
                Object.entries(config)
                  .map(([key, value]) => `  --color-${key}: ${value.color};`)
                  .join("\n"),
                "}",
              ].join("\n"),
            }}
          />
          {children}
        </div>
      </ChartContext.Provider>
    );
  }
);
ChartContainer.displayName = "ChartContainer";

/**
 * ChartTooltipContext holds data for custom tooltips, often used by the chart components themselves.
 */
const ChartTooltipContext = React.createContext(null);

/**
 * ChartTooltipProvider is typically used to manage tooltip state across a Recharts graph.
 * We'll use a simplified version here.
 */
function ChartTooltipProvider({ children, disabled }) {
  const [content, setContent] = React.useState(null);
  const [open, setOpen] = React.useState(false);

  const value = React.useMemo(
    () => ({
      content,
      setContent,
      open,
      setOpen,
      disabled,
    }),
    [content, open, disabled]
  );

  return (
    <ChartTooltipContext.Provider value={value}>
      {children}
    </ChartTooltipContext.Provider>
  );
}

/**
 * ChartCrosshair is a placeholder for custom crosshair rendering (usually used with Recharts).
 */
function ChartCrosshair(props) {
  return <div {...props} />;
}

/**
 * ChartLegend is a utility to render a custom legend.
 */
function ChartLegend(props) {
  return <div {...props} />;
}

/**
 * ChartPrimitive is a utility to simplify rendering different chart types (e.g., BarChart, LineChart).
 */
function ChartPrimitive({ className, ...props }) {
  const { config } = useChart();
  const { theme } = config;

  return (
    <div
      className={cn(
        "flex aspect-video items-center justify-center p-0",
        className
      )}
      style={{
        ["--color-grid"]: `hsl(var(--${theme}-chart-grid))`,
        ["--color-axis)"]: `hsl(var(--${theme}-chart-axis))`,
      }}
      {...props}
    />
  );
}

/**
 * useChart hook to access chart configuration (colors).
 */
function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }

  return context;
}

export {
  ChartContainer,
  ChartTooltipProvider,
  ChartPrimitive,
  ChartCrosshair,
  ChartLegend,
  useChart,
};
