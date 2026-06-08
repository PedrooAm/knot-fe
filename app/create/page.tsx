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

  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    price: "",
    capacity: "",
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

  const openNativePicker = (input: HTMLInputElement | null) => {
    if (!input) return;

    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  };

  const formatDateDisplay = (dateString: string) => {
    if (!dateString) return "mm/dd/yyyy";

    const [year, month, day] = dateString.split("-");

    if (!year || !month || !day) return "mm/dd/yyyy";

    return `${day}/${month}/${year}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      if (!formData.date || !formData.time) {
        throw new Error("Please select a valid date and time.");
      }

      const eventTime =
        formData.time.length === 5 ? `${formData.time}:00` : formData.time;

      const startDateTime = `${formData.date}T${eventTime}`;
      const startDate = new Date(startDateTime);

      if (Number.isNaN(startDate.getTime())) {
        throw new Error("Invalid event date.");
      }

      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

      const createdEvent = await createEvent({
        title: formData.title,
        description: formData.description,
        location: formData.location,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        capacity: formData.capacity ? Number(formData.capacity) : null,
        pricePerPerson: formData.price ? Number(formData.price) : 0,
        isPrivate: formData.isPrivate,
        canGuestsInvite: formData.canGuestsInvite,
      });

      const createdEventId = createdEvent?.id;

      if (imageFile) {
        if (!createdEventId) {
          throw new Error(
            "Event created successfully, but the ID was not returned by the server."
          );
        }

        await uploadEventImage(createdEventId, imageFile);
      }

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
            className="flex items-center gap-2 p-0 text-base font-medium text-secondary transition-opacity hover:opacity-80"
          >
            <span className="text-lg">←</span>
            Back
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-3xl text-secondary"
        >
          <header className="text-center">
            <h1 className="text-4xl font-semibold">Create a new Event</h1>

            <p className="mt-2 text-sm text-gray">
              Plan and organize your event details below
            </p>

            <div className="mx-auto mt-4 h-[6px] w-32 rounded-full bg-[#4f8eff]" />
          </header>

          {error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}

          <div className="mt-16 space-y-16">
            <section className="rounded-2xl bg-white">
              <div className="mb-8 flex items-center gap-2">
                <Image src="/pen.svg" alt="Edit icon" width={24} height={24} />

                <h2 className="text-[20px] font-semibold text-secondary">
                  Basic Information
                </h2>
              </div>

              <div className="space-y-10">
                <Input
                  id="title"
                  label="Event Title*"
                  placeholder="Enter the event title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full text-[15px]"
                />

                <Input
                  id="description"
                  label="Description*"
                  placeholder="Enter event description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  className="h-32 w-full resize-none pt-2 text-[15px]"
                />

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <Image
                      src="/image.svg"
                      alt="Image Icon"
                      width={28}
                      height={28}
                    />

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

            <section className="rounded-2xl bg-white">
              <div className="mb-8 flex items-center gap-2">
                <Image
                  src="/calendar.svg"
                  alt="Calendar icon"
                  width={24}
                  height={24}
                />

                <h2 className="text-[20px] font-semibold text-secondary">
                  Date and Location
                </h2>
              </div>

              <div className="space-y-10">
                <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-[1fr_auto_1fr]">
                  <div
                    className="relative cursor-pointer"
                    onClick={() => openNativePicker(dateInputRef.current)}
                  >
                    <Input
                      id="date-display"
                      label="Date*"
                      placeholder=""
                      value={formatDateDisplay(formData.date)}
                      readOnly
                      className="pointer-events-none w-full cursor-pointer pr-10 text-[15px] text-secondary"
                    />

                    <input
                      ref={dateInputRef}
                      type="date"
                      id="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    />

                    <div className="pointer-events-none absolute bottom-3 right-3 z-20">
                      <Image
                        src="/calendar.svg"
                        alt="Calendar icon"
                        width={20}
                        height={20}
                      />
                    </div>
                  </div>

                  <div className="mb-5 hidden h-2 w-2 rounded-full bg-slate-300 md:block" />

                  <div
                    className="relative cursor-pointer"
                    onClick={() => openNativePicker(timeInputRef.current)}
                  >
                    <Input
                      id="time-display"
                      label="Time*"
                      placeholder=""
                      value={formData.time || "--:--"}
                      readOnly
                      className="pointer-events-none w-full cursor-pointer pr-10 text-[15px] text-secondary"
                    />

                    <input
                      ref={timeInputRef}
                      type="time"
                      id="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    />

                    <div className="pointer-events-none absolute bottom-3 right-3 z-20">
                      <Image
                        src="/clock.svg"
                        alt="Clock icon"
                        width={20}
                        height={20}
                      />
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <Input
                    id="location"
                    label="Location*"
                    placeholder="Location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    className="w-full pr-10 text-[15px]"
                  />

                  <div className="pointer-events-none absolute bottom-3 right-3 z-20">
                    <Image
                      src="/location.svg"
                      alt="Location icon"
                      width={20}
                      height={20}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-white">
              <div className="mb-8 flex items-center gap-2">
                <span className="ml-1 text-[24px] font-medium text-[#4f8eff]">
                  €
                </span>

                <h2 className="text-[20px] font-semibold text-secondary">
                  Pricing & Attendance
                </h2>
              </div>

              <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-[1fr_auto_1fr]">
                <div className="relative">
                  <Input
                    id="price"
                    label="Price per person"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => {
                      const value = e.target.value.replace(",", ".");

                      if (value === "" || /^\d*\.?\d*$/.test(value)) {
                        setFormData((prev) => ({
                          ...prev,
                          price: value,
                        }));
                      }
                    }}
                    className="w-full pr-10 text-[15px]"
                  />

                  <div className="pointer-events-none absolute bottom-3 right-3 z-20 font-medium text-[#4f8eff]">
                    €
                  </div>
                </div>

                <div className="mb-5 hidden h-2 w-2 rounded-full bg-slate-300 md:block" />

                <div className="relative">
                  <Input
                    id="capacity"
                    label="Capacity"
                    type="text"
                    inputMode="numeric"
                    placeholder="Max guests"
                    value={formData.capacity}
                    onChange={(e) => {
                      const value = e.target.value;

                      if (value === "" || /^\d+$/.test(value)) {
                        setFormData((prev) => ({
                          ...prev,
                          capacity: value,
                        }));
                      }
                    }}
                    className="w-full pr-10 text-[15px]"
                  />

                  <div className="pointer-events-none absolute bottom-3 right-3 z-20 text-secondary">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-white">
              <div className="mb-8 flex items-center gap-2">
                <Image src="/tool.svg" alt="Tool icon" width={28} height={28} />

                <h2 className="text-[20px] font-semibold text-secondary">
                  Privacy Settings
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2">
                <div className="flex select-none items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-4">
                  <div>
                    <h3 className="text-[17px] font-medium">Private event</h3>

                    <p className="mt-1 text-xs text-gray">
                      Only people with invitations can see this event
                    </p>
                  </div>

                  <Toggle
                    label=""
                    checked={formData.isPrivate}
                    onChange={() => handleToggle("isPrivate")}
                  />
                </div>

                <div className="flex select-none items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-4">
                  <div>
                    <h3 className="text-[17px] font-medium">
                      Invitations allow
                    </h3>

                    <p className="mt-1 text-xs text-gray">
                      Guests can invite other people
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

            <div className="flex w-full flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant={ButtonVariants.Secondary}
                onClick={() => router.push("/")}
                className="h-[48px] min-w-[160px] rounded-xl text-[17px]"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant={ButtonVariants.Primary}
                disabled={isLoading}
                className="h-[48px] min-w-[160px] rounded-xl text-[17px] shadow-md"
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