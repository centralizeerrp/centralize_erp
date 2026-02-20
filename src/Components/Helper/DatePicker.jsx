import React, { useState, useRef, useEffect } from "react"; // Added useEffect here

const DatePicker = ({
  disablePast = false,
  disableFuture = false,
  min,
  max,
  value,
  onChange,
}) => {
  const [displayText, setDisplayText] = useState("");
  const dateInputRef = useRef(null);
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!value) {
      setDisplayText("");
      return;
    }
    const dateObj = new Date(value);
    setDisplayText(
      dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    );
  }, [value]);

  const handleDateChange = (e) => {
    const rawDate = e.target.value;
    if (onChange) onChange(rawDate);
  };

  return (
    <div
      className="relative group w-full"
      onClick={() => dateInputRef.current?.showPicker()}
    >
      <input
        type="text"
        placeholder="Select Date"
        readOnly
        value={displayText}
        className="w-full p-4 rounded-xl border border-gray-200 focus:border-purple-500 outline-none transition-all cursor-pointer bg-white"
      />
      <input
        ref={dateInputRef}
        type="date"
        min={min || (disablePast ? today : undefined)}
        max={max || (disableFuture ? today : undefined)}
        value={value || ""}
        onChange={handleDateChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
    </div>
  );
};

export default DatePicker;
