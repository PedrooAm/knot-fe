"use client";

import { useState } from "react";
import Dropdown from "@components/dropdown";

export default function Home() {
  // Criamos um estado para guardar a opção selecionada
  const [selected, setSelected] = useState<string | undefined>(undefined);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center gap-10 py-32 px-16 bg-white sm:items-start">
        
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black">
            Knot
          </h1>
        </div>

        <div className="w-full max-w-sm">
          <Dropdown
            placeholder="Dropdown option"
            options={[
              { label: "Dropdown option 1", value: "option1" },
              { label: "Dropdown option 2", value: "option2" },
              { label: "Dropdown option 3", value: "option3" }
            ]}
            selectedValue={selected}
            onChange={(value) => setSelected(value)}
          />
        </div>

      </main>
    </div>
  );
}