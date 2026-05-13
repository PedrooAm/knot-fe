"use client";
import { RadioGroup } from "@/src/components/radio/RadioGroup";
import RadioButton from "@/src/components/radio/RadioButton";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md space-y-8">
        
        <div className="space-y-4">
          <RadioGroup>
            <RadioButton label="Radio Selection 1" />
            <RadioButton label="Radio Selection 2" />
            <RadioButton label="Radio Selection 3" />
          </RadioGroup>
        </div>
      </main>
    </div>
  );
}