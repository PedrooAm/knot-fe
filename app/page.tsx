"use client";

import { useState } from "react";
import { RadioGroup } from "@/src/components/radio/RadioGroup";
import RadioButton from "@/src/components/radio/RadioButton";

export default function Home() {
  const [selected, setSelected] = useState("Radio Selection 1");

  return (
    <main className="flex min-h-screen items-center justify-center">

      <RadioGroup>

        <RadioButton
          label="Radio Selection 1"
          checked={selected === "Radio Selection 1"}
          onChange={() => setSelected("Radio Selection 1")}
        />

        <RadioButton
          label="Radio Selection 2"
          checked={selected === "Radio Selection 2"}
          onChange={() => setSelected("Radio Selection 2")}
        />

         <RadioButton
          label="Radio Selection 3"
          checked={selected === "Radio Selection 3"}
          onChange={() => setSelected("Radio Selection 3")}
        />

      </RadioGroup>

    </main>
  );
}