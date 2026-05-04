"use client";
import { useState } from "react";
import RadioButton from "@components/radio-button";
<<<<<<< HEAD
import Input from "@components/input"
=======
import Dropdown from "@components/dropdown";
import Input from "@components/input";
>>>>>>> feat/dropdown

export default function Home() {
  const [selectedOption, setSelectedOption] = useState("Radio Selection 1");

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6">
      <main className="w-full max-w-md space-y-8">
        <div className="space-y-3">
          <Input
            label="Input Text Label"
            placeholder="Type Here"
          />
        </div>

        <div className="space-y-3">
          <Input
            label="Input Text Label"
            placeholder="Typing |"
            error={true}
            errorMessage="Error message informing me of a problemss"
          />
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
<<<<<<< HEAD
          
=======

        <Dropdown
          placeholder="Dropdown option"
          options={[
            { label: "Dropdown option 1", value: "Dropdown option 1" },
            { label: "Dropdown option 2", value: "Dropdown option 2" },
            { label: "Dropdown option 3", value: "Dropdown option 3" }
          ]}
        />
>>>>>>> feat/dropdown
      </main>
    </div>
  );
}