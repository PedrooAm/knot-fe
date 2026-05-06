"use client";

import { useState } from "react";
import RadioButton from "@components/radio";

export default function Home() {
  const [selectedOption, setSelectedOption] = useState("Radio Selection 1");

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center gap-10 py-32 px-16 bg-white sm:items-start">
        
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black">
            Knot
          </h1>
        </div>

        <div className="flex flex-col gap-3">
          <RadioButton
            label="Radio Selection 1"
            checked={selectedOption === "Radio Selection 1"}
            onChange={() => setSelectedOption("Radio Selection 1")}
          />
          <RadioButton
            label="Radio Selection 2"
            checked={selectedOption === "Radio Selection 2"}
            onChange={() => setSelectedOption("Radio Selection 2")}
          />
          <RadioButton
            label="Radio Selection 3"
            checked={selectedOption === "Radio Selection 3"}
            onChange={() => setSelectedOption("Radio Selection 3")}
          />
        </div>

      </main>
    </div>
  );
}