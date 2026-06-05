"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Dropzone from "@components/dropzone/Dropzone";
import Input from "@components/input/Input";
import Toggle from "@components/toggle/Toggle";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import { createEvent, uploadEventImage } from "@/src/api/eventService";
import Navbar from "@components/navbar";
import { useUserContext } from "@context/UserContext";

export default function Event() {
  const router = useRouter();
  const { refreshData } = useUserContext(); 
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    isPrivate: false,
    canGuestsInvite: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleToggle = (field: "isPrivate" | "canGuestsInvite") => {
    setFormData((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const openNativePicker = (input: HTMLInputElement | null) => {
    if (!input) return;

    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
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

<<<<<<< HEAD
      const createdEventId = createdEvent?.id;

      if (imageFile) {
        if (!createdEventId) {
          throw new Error(
            "Evento criado com sucesso, mas o ID não foi retornado pelo servidor."
          );
        }

=======
      const createdEventId = createdEvent?.id ?? createdEvent?.Id ?? createdEvent?._id;

      if (imageFile) {
        if (!createdEventId) throw new Error("Event Created without ID reference.");
>>>>>>> 5ca6d552846dfb31c2977a50dbf07c1ec68abe8c
        await uploadEventImage(createdEventId, imageFile);
      }

      await new Promise((resolve) => setTimeout(resolve, 800));
      await refreshData();
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error creating event");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <Navbar />
      
      <main className="mx-auto max-w-[1440px] px-6 py-8 md:px-16">
        
        <div className="mb-8 flex justify-start">
          <Button 
            type="button" 
            variant={ButtonVariants.Tertiary} 
            onClick={() => router.back()} 
            className="flex items-center gap-2 p-0 text-base font-medium text-secondary hover:opacity-80 transition-opacity"
          >
            <span className="text-lg">←</span> Back
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="text-secondary mx-auto max-w-3xl w-full">
          <h1 className="text-center text-4xl font-semibold">Create a new Event</h1>
          <p className="mt-2 text-center text-sm text-gray">Plan and organize your events details below</p>
          
          <div className="mx-auto mt-4 h-[6px] w-32 rounded-full bg-[#4f8eff]"></div>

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
                <Input label="Event Title*" placeholder="Enter the event title" id="title" value={formData.title} onChange={handleChange} required className="w-full text-[15px]" />
                <Input label="Description*" placeholder="Enter event description" id="description" value={formData.description} className="h-32 pt-2 resize-none w-full text-[15px]" onChange={handleChange} required />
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
              <div className="mb-8 flex items-center gap-2">
                <img src="/calendar.svg" alt="Calendar Title Icon" className="h-6 w-6" />
                <h2 className="text-[20px] font-semibold text-secondary">Date and Location</h2>
              </div>

              <div className="space-y-10 w-full">
       
                <div className="flex w-full items-end gap-4">
          
                  <div className="relative flex-1 cursor-pointer" onClick={() => openNativePicker(dateInputRef.current)}>
                    <Input 
                      label="Date*" 
                      id="date-display"
                      placeholder=""
                      value={formData.date ? new Date(formData.date).toLocaleDateString("pt-PT") : "mm/dd/yyyy"}
                      readOnly
                      className="w-full pointer-events-none cursor-pointer text-secondary text-[15px]"
                    />
                    <input
                      ref={dateInputRef}
                      type="date"
                      id="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0 z-10"
                    />
                    <div className="pointer-events-none absolute right-[12px] top-1/2 md:top-[64%] -translate-y-1/2 z-20">
                      <img src="/calendar.svg" alt="Calendar Icon" className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="h-2 w-2 flex-shrink-0 rounded-full bg-grey/30 mb-5"></div>

                  <div className="relative flex-1 cursor-pointer" onClick={() => openNativePicker(timeInputRef.current)}>
                    <Input 
                      label="⠀"
                      id="time-display"
                      placeholder=""
                      value={formData.time || "--:-- --"}
                      readOnly
                      className="w-full pointer-events-none cursor-pointer text-secondary text-[15px]"
                    />
                    <input
                      ref={timeInputRef}
                      type="time"
                      id="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0 z-10"
                    />
                    <div className="pointer-events-none absolute right-[12px] top-1/2 md:top-[64%] -translate-y-1/2 z-20">
                      <img src="/clock.svg" alt="Clock Icon" className="h-5 w-5" />
                    </div>
                  </div>
                </div>
                <div className="relative w-full">
                  <Input label="Location*" placeholder="Location" id="location" value={formData.location} onChange={handleChange} required className="w-full pr-10 text-[15px]" />
                  <div className="pointer-events-none absolute right-[12px] top-1/2 md:top-[64%] -translate-y-1/2 z-20">
                    <img src="/location.svg" alt="Location Icon" className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </section>
            <section>
              <div className="mb-8 flex items-center gap-2">
                <img src="/tool.svg" alt="Tool Icon" className="h-7 w-7" />
                <h2 className="text-[20px] font-semibold text-secondary">Privacy Settings</h2>
              </div>
              <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2">
                <div className="flex select-none items-center justify-between gap-4 pl-3">
                  <div>
                    <h3 className="text-[17px] font-medium">Private event</h3>
                    <p className="text-xs text-gray">Only people with invitations can see this event</p>
                  </div>
                  <Toggle label="" checked={formData.isPrivate} onChange={() => handleToggle("isPrivate")} />
                </div>
                <div className="flex select-none items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[17px] font-medium">Invitations allow</h3>
                    <p className="text-xs text-gray">Guest can invite other people</p>
                  </div>
                  <Toggle label="" checked={formData.canGuestsInvite} onChange={() => handleToggle("canGuestsInvite")} />
                </div>
              </div>
            </section>

            <div className="mt-12 flex w-full items-center justify-end gap-4">
              <Button type="button" variant={ButtonVariants.Secondary} className="h-[48px] min-w-[160px] rounded-xl text-[17px]" onClick={() => router.push("/")}>Cancel</Button>
              <Button type="submit" variant={ButtonVariants.Primary} className="h-[48px] min-w-[160px] rounded-xl text-[17px] shadow-md" disabled={isLoading}>{isLoading ? "Saving..." : "Save"}</Button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}