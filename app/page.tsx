"use client";
import RadioButton, { RadioGroup } from "@components/radio/RadioButton";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center gap-10 bg-white px-16 py-32 sm:items-start">
        
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="text-3xl font-semibold text-black">Knot</h1>
        </div>
        <RadioGroup>
          <RadioButton label="Radio Selection 1" />
          <RadioButton label="Radio Selection 2" />
          <RadioButton label="Radio Selection 3" />
        </RadioGroup>

      </main>
    </div>
  );
}