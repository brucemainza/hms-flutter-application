import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTrigger,
} from "./ui/stepper";

const steps = [1, 2, 3];

export default function StepperComponent() {
  return (
    <div className="mx-auto w-full max-w-xl space-y-8 text-center">
      <Stepper defaultValue={1}>
        {steps.map((step) => (
          <StepperItem key={step} step={step} className="not-last:flex-1">
            <StepperTrigger>
              <StepperIndicator />
            </StepperTrigger>
            {step < steps.length && <StepperSeparator />}
          </StepperItem>
        ))}
      </Stepper>
    </div>
  );
}
