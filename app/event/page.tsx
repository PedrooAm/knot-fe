"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Dropzone from "@components/dropzone/Dropzone";
import Input from "@components/input/Input";
import Toggle from "@components/toggle/Toggle";
import Button from "@components/buttons/Button";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import { createEvent, uploadEventImage } from "@/src/api/eventService";
import Navbar from "@components/navbar";
import Navbar from "@components/navbar";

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

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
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
      const eventTime = formData.time ? formData.time : "00:00";
      const formattedDate = `${formData.date}T${eventTime}:00.000Z`;

      const createdEvent = await createEvent({
        title: formData.title,
        description: formData.description,
        date: formattedDate,
        location: formData.location,
        isPrivate: formData.isPrivate,
        canGuestsInvite: formData.canGuestsInvite,
      });

      const createdEventId = createdEvent?.id ?? createdEvent?.id;

      if (imageFile) {
        if (!createdEventId) {
          throw new Error(
            "Evento criado com sucesso, mas o ID do evento não foi retornado pelo servidor para associar a imagem."
          );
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
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <Navbar />

      <main className="p-8">
        <form onSubmit={handleSubmit} className="text-secondary">
          <h1 className="text-center text-4xl font-semibold">
            Create a new Event
          </h1>

          <p className="mt-2 text-center text-sm text-gray">
            Plan and organize your events details below
          </p>

          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-tertiary"></div>

          {error && (
            <div className="mx-auto mt-6 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-500 font-mono">
              {error}
            </div>
          )}

          <div className="mt-16 space-y-16">
            <section>
              <div className="mb-8 flex items-center gap-2">
                <Image src="/pen.svg" alt="Edit icon" width={24} height={24} />
                <h2 className="text-[20px] font-semibold text-secondary">
                  Basic Information
                </h2>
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
                    <h2 className="text-[20px] font-semibold text-secondary">
                      Cover Image
                    </h2>
                  </div>

                  <Dropzone
                    label="Drop image or browse"
                    onFileSelect={setImageFile}
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="space-y-10">
                <div className="flex items-end gap-4">
                  <div className="relative h-[68px] flex-1">
                    <span className="mb-2 block text-sm font-medium text-secondary">
                      Date*
                    </span>

                    <div className="relative flex h-[48px] items-center rounded-xl border border-grey bg-transparent px-3">
                      <span className="text-sm text-secondary">
                        {formData.date
                          ? new Date(formData.date).toLocaleDateString("pt-PT")
                          : "dd/mm/aaaa"}
                      </span>

                      <input
                        type="date"
                        id="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                      />

                      <div className="pointer-events-none absolute right-[12px]">
                        <img
                          src="/calendar.svg"
                          alt="Calendar Icon"
                          className="h-5 w-5"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mb-5 h-2 w-2 flex-shrink-0 rounded-full bg-grey/30"></div>

                  <div className="relative h-[68px] flex-1">
                    <span className="mb-2 block text-sm font-medium text-secondary">
                      Time*
                    </span>

                    <div className="relative flex h-[48px] items-center rounded-xl border border-grey bg-transparent px-3">
                      <span className="text-sm text-secondary">
                        {formData.time || "--:--"}
                      </span>

                      <input
                        type="time"
                        id="time"
                        value={formData.time}
                        onChange={handleChange}
                        required
                        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                      />

                      <div className="pointer-events-none absolute right-[12px]">
                        <img
                          src="/clock.svg"
                          alt="Clock Icon"
                          className="h-5 w-5"
                        />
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
                    <img
                      src="/location.svg"
                      alt="Location Icon"
                      className="h-5 w-5"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-8 flex items-center gap-2">
                <img src="/tool.svg" alt="Tool Icon" className="h-7 w-7" />
                <h2 className="text-[20px] font-semibold">
                  Privacy Settings
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2">
                <div className="flex select-none items-center justify-between gap-4 pl-3">
                  <div>
                    <h3 className="text-[17px] font-medium">Private event</h3>
                    <p className="text-xs text-gray">
                      Only people with invitations can see this event
                    </p>
                  </div>

                  <Toggle
                    label=""
                    checked={formData.isPrivate}
                    onChange={() => handleToggle("isPrivate")}
                  />
                </div>

                <div className="flex select-none items-center justify-between gap-4">
                  <div>
                    <h3 className="text-[17px] font-medium">
                      Invitations allow
                    </h3>
                    <p className="text-xs text-gray">
                      Guest can invite other people
                    </p>
                  </div>

                  <Toggle
                    label=""
                    checked={formData.canGuestsInvite}
                    onChange={() => handleToggle("canGuestsInvite")}
                  />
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