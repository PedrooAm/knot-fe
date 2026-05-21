"use client";

import { useState } from "react";
import RadioButton from "@/src/components/radio/RadioButton";

export default function Home() {
  const [selected, setSelected] = useState("Radio Selection 1");

  const options = [
    "Radio Selection 1",
    "Radio Selection 2",
    "Radio Selection 3",
  ];

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col gap-3">
        {options.map((option) => (
          <RadioButton
            key={option}
            label={option}
            checked={selected === option}
            onChange={() => setSelected(option)}
          />
        ))}
      </div>
    </main>
  );
}