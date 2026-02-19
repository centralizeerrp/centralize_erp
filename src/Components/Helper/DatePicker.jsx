import React, { useState, useRef } from "react";

const DatePicker = ({
  disablePast = false,
  disableFuture = false,
  value,
  onChange,
}) => {
  const [displayText, setDisplayText] = useState(value || "");
  const [isFocused, setIsFocused] = useState(false);
  const dateInputRef = useRef(null);

  const today = new Date().toISOString().split("T")[0];

  const handleDateChange = (e) => {
    setIsFocused(false);
    const rawDate = e.target.value;
    if (!rawDate) return;

    const dateObj = new Date(rawDate);
    const formattedDate = dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    setDisplayText(formattedDate);

    if (onChange) {
      onChange(rawDate);
    }
  };

  return (
    <div className="flex flex-col gap-2 mt-4 max-w-md">
      <div
        className="relative group"
        onClick={() => dateInputRef.current?.showPicker()}
      >
        <input
          type="text"
          placeholder="Select Date"
          readOnly
          value={displayText}
          className={`w-full p-4 rounded-xl border ...`}
        />

        <input
          ref={dateInputRef}
          type="date"
          min={disablePast ? today : undefined}
          max={disableFuture ? today : undefined}
          onChange={handleDateChange}
          className="absolute inset-0 opacity-0 pointer-events-none"
        />
      </div>
    </div>
  );
};

export default DatePicker;
