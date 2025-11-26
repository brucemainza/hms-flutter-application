import { CalendarIcon } from "lucide-react";
import {
  Button,
  DatePicker,
  Dialog,
  Group,
  Label,
  Popover,
} from "react-aria-components";
import { parseDate } from "@internationalized/date";

import { Calendar } from "./ui/calendar-rac";
import { DateInput } from "./ui/datefield-rac";

export default function DatePickerComponent({ name, label, value, onChange }) {
  // `react-aria-components` DatePicker needs a DateValue, not a string.
  // We parse the string value from the parent form.
  const dateValue = value ? parseDate(value) : null;

  // When the date changes, the component gives us a DateValue.
  // We convert it to a string so it can be stored in the parent form state.
  const handleDateChange = (newDate) => {
    const dateString = newDate ? newDate.toString() : null;
    // We mimic the standard event object to use the generic parent handler.
    onChange({
      target: {
        name: name,
        value: dateString,
      },
    });
  };

  return (
    <DatePicker
      className="*:not-first:mt-2"
      value={dateValue}
      onChange={handleDateChange}
    >
      <Label className="text-sm font-medium text-foreground">{label}</Label>
      <div className="flex">
        <Group className="w-full">
          <DateInput className="pe-9" />
        </Group>
        <Button className="z-10 -ms-9 -me-px flex w-9 items-center justify-center rounded-e-md text-muted-foreground/80 transition-[color,box-shadow] outline-none hover:text-foreground data-focus-visible:border-ring data-focus-visible:ring-[3px] data-focus-visible:ring-ring/50">
          <CalendarIcon size={16} />
        </Button>
      </div>
      <Popover
        className="z-50 rounded-lg border bg-background text-popover-foreground shadow-lg outline-hidden data-entering:animate-in data-exiting:animate-out data-[entering]:fade-in-0 data-[entering]:zoom-in-95 data-[exiting]:fade-out-0 data-[exiting]:zoom-out-95 data-[placement=bottom]:slide-in-from-top-2 data-[placement=left]:slide-in-from-right-2 data-[placement=right]:slide-in-from-left-2 data-[placement=top]:slide-in-from-bottom-2"
        offset={4}
      >
        <Dialog className="max-h-[inherit] overflow-auto p-2">
          <Calendar />
        </Dialog>
      </Popover>
    </DatePicker>
  );
}
