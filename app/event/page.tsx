"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Dropzone from "@components/dropzone/Dropzone";
import Input from "@components/input/Input";
import Toggle from "@components/toggle/Toggle";
import Button from "@/src/components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import { createEvent, uploadEventImage } from "@/src/api/eventService";
import Navbar from "@components/navbar"; // Importada igual à página Home

export default function Event() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    isPrivate: false,
    canGuestsInvite: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };
  
  const handleToggle = (field: "isPrivate" | "canGuestsInvite") => {
    setFormData((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const createdEvent = await createEvent({
        title: formData.title,
        description: formData.description,
        date: `${formData.date}T${formData.time}:00.000Z`,
        location: formData.location,
        isPrivate: formData.isPrivate,
        canGuestsInvite: formData.canGuestsInvite,
      });
      
      const createdEventId = createdEvent?.id;
      if (imageFile) {
        if (!createdEventId) {
          throw new Error("Evento criado com sucesso, mas o ID não foi retornado pelo servidor.");
        }
        await uploadEventImage(createdEventId, imageFile);
      }
      router.push("/main");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao criar evento");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Estrutura de fundo e Navbar idênticas à tua página principal (Home)
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar />

      <main className="p-8 max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-2xl border border-slate-200 shadow-sm text-secondary">
          <h1 className="text-center text-4xl font-semibold">Create a new Event</h1>
          <p className="mt-2 text-center text-sm text-gray">Plan and organize your events details below</p>
          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-primary"></div>
          
          {error && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-500">
              {error}
            </div>
          )}

          <div className="mt-16 space-y-16">
            <section>
              <div className="mb-8 flex items-center gap-2">
                <Image src="/pen.svg" alt="Edit icon" width={24} height={24} />
                <h2 className="text-[20px] font-semibold text-secondary">Basic Information</h2>
              </div>
              <div className="space-y-10">
                <Input
                  label="Event Title*"
                  placeholder="Enter the event title"
                  id="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Description*"
                  placeholder="Enter event description"
                  id="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="h-32 pt-2 resize-none"
                  required
                />
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <img src="/image.svg" alt="Image Icon" className="h-7 w-7" />
                    <h2 className="text-[20px] font-semibold text-secondary">Cover Image</h2>
                  </div>
                  <Dropzone label="Drop image or browse" onFileSelect={setImageFile} />
                </div>
              </div>
            </section>

            <section>
              <div className="space-y-10">
                <div className="flex items-end gap-4">
                  <div className="relative flex-1 h-[68px]">
                    <span className="block text-sm font-medium mb-2 text-secondary">Date*</span>
                    <div className="relative border border-grey rounded-xl h-[48px] flex items-center px-3 bg-transparent">
                      <span className="text-sm text-secondary">
                        {formData.date ? new Date(formData.date).toLocaleDateString('pt-PT') : "dd/mm/aaaa"}
                      </span>
                      <input
                        type="date"
                        id="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className="absolute inset-0 w-full h-full opacity-0 text-transparent cursor-pointer bg-transparent appearance-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                      />
                      <div className="absolute right-[12px] pointer-events-none">
                        <img src="/calendar.svg" alt="Calendar Icon" className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-5 h-2 w-2 flex-shrink-0 rounded-full bg-grey/30"></div>
                  
                  <div className="relative flex-1 h-[68px]">
                    <span className="block text-sm font-medium mb-2 text-secondary">Time*</span>
                    <div className="relative border border-grey rounded-xl h-[48px] flex items-center px-3 bg-transparent">
                      <span className="text-sm text-secondary">
                        {formData.time ? formData.time : "--:--"}
                      </span>
                      <input
                        type="time"
                        id="time"
                        value={formData.time}
                        onChange={handleChange}
                        required
                        className="absolute inset-0 w-full h-full opacity-0 text-transparent cursor-pointer bg-transparent appearance-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                      />
                      <div className="absolute right-[12px] pointer-events-none">
                        <img src="/clock.svg" alt="Clock Icon" className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <Input
                    label="Location*"
                    placeholder="Location"
                    id="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full pr-10"
                  />
                  <div className="pointer-events-none absolute right-[12px] bottom-[6px]">
                    <img src="/location.svg" alt="Location Icon" className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-8 flex items-center gap-2">
                <img src="/tool.svg" alt="tool Icon" className="h-7 w-7" />
                <h2 className="text-[20px] font-semibold">Privacy Settings</h2>
              </div>
              <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2">
                <div className="flex items-center justify-between gap-4 select-none">
                  <div>
                    <h3 className="text-[17px] font-medium">Private event</h3>
                    <p className="text-xs text-gray">Only people with invitations can see this event</p>
                  </div>
                  <div>
                    <Toggle 
                      label="" 
                      checked={formData.isPrivate} 
                      onChange={() => handleToggle("isPrivate")} 
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 select-none">
                  <div>
                    <h3 className="text-[17px] font-medium">Invitations allow</h3>
                    <p className="text-xs text-gray">Guest can invite other people</p>
                  </div>
                  <div>
                    <Toggle 
                      label="" 
                      checked={formData.canGuestsInvite} 
                      onChange={() => handleToggle("canGuestsInvite")} 
                    />
                  </div>
                </div>
              </div>
            </section>

            <div className="mt-12 flex w-full items-center justify-end gap-4">
              <Button
                type="button"
                variant={ButtonVariants.Secondary}
                className="h-[48px] min-w-[160px] rounded-xl text-[17px]"
                onClick={() => router.push("/main")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={ButtonVariants.Primary}
                className="h-[48px] min-w-[160px] rounded-xl text-[17px] shadow-md"
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}