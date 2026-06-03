"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import Input from "@components/input/Input";
import Toggle from "@components/toggle/Toggle";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import {
  getEventById,
  updateEvent,
  uploadEventImage,
} from "@/src/api/eventService";
import Navbar from "@components/navbar";

export default function UpdateEvent() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.id as string;

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    isPrivate: false,
    canGuestsInvite: false,
  });

  useEffect(() => {
    if (!eventId) return;

    const fetchEventData = async () => {
      setIsLoading(true);
      try {
        const event = await getEventById(eventId);

        if (event) {
          const rawDate = event.date || event.startDate;
          let dateStr = "";
          let timeStr = "";

          if (rawDate) {
            const d = new Date(rawDate);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            dateStr = `${year}-${month}-${day}`;

            const hours = String(d.getHours()).padStart(2, "0");
            const minutes = String(d.getMinutes()).padStart(2, "0");
            timeStr = `${hours}:${minutes}`;
          }

          if (event.imageUrl) {
            setCurrentImageUrl(event.imageUrl);
          }

          setFormData({
            title: event.title || "",
            description: event.description || "",
            date: dateStr,
            time: timeStr,
            location: event.location || "",
            isPrivate: !!event.isPrivate,
            canGuestsInvite: !!event.canGuestsInvite,
          });
        }
      } catch {
        setError("Error loading event data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEventData();
  }, [eventId]);

  const imageSrc = useMemo(() => {
    if (!currentImageUrl) return null;
    if (
      currentImageUrl.startsWith("http://") ||
      currentImageUrl.startsWith("https://")
    ) {
      return currentImageUrl;
    }
    return `http://localhost:5241${currentImageUrl}`;
  }, [currentImageUrl]);

  const previewUrl = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return imageSrc;
  }, [imageFile, imageSrc]);

  useEffect(() => {
    return () => {
      if (imageFile && previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [imageFile, previewUrl]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleToggle = (field: "isPrivate" | "canGuestsInvite") => {
    setFormData((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const eventTime = formData.time ? formData.time : "00:00";
      const formattedDate = `${formData.date}T${eventTime}:00.000Z`;

      await updateEvent(eventId, {
        title: formData.title,
        description: formData.description,
        date: formattedDate,
        location: formData.location,
        isPrivate: formData.isPrivate,
        canGuestsInvite: formData.canGuestsInvite,
      });

      if (imageFile) {
        await uploadEventImage(eventId, imageFile);
      }

      router.push("/main");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error updating event");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <Navbar />

      <main className="p-8">
        <form onSubmit={handleSubmit} className="text-secondary">
          <h1 className="text-center text-4xl font-semibold">Edit Event</h1>
          <p className="mt-2 text-center text-sm text-gray">
            Update your event details below
          </p>

          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-tertiary"></div>

          {error && (
            <div className="mx-auto mt-6 max-w-2xl rounded-lg border border-red-200 bg-red-50 p-3 font-mono text-sm text-red-500">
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

                  <div className="group relative mx-auto flex h-[380px] w-full max-w-3xl flex-col items-center justify-center overflow-hidden rounded-2xl border border-grey bg-offwhite transition hover:bg-grey/5">
                    {previewUrl ? (
                      <>
                        <img
                          src={previewUrl}
                          alt={formData.title || "Event Cover Preview"}
                          className="h-full w-full object-cover"
                        />

                        <div className="absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-center bg-[var(--color-primary)]/40 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <div
                            className="mb-2 h-8 w-8"
                            style={{
                              backgroundColor: "var(--color-primary)",
                              WebkitMask:
                                "url('/image.svg') no-repeat center / contain",
                              mask: "url('/image.svg') no-repeat center / contain",
                            }}
                          />
                          <p className="text-sm font-medium">
                            Click or drop a new image to replace
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="pointer-events-none flex select-none flex-col items-center justify-center p-6 text-center">
                        <div
                          className="mb-3 h-12 w-12 opacity-70"
                          style={{
                            backgroundColor: "var(--color-primary)",
                            WebkitMask:
                              "url('/image.svg') no-repeat center / contain",
                            mask: "url('/image.svg') no-repeat center / contain",
                          }}
                        />
                        <p className="text-sm font-medium text-slate-400">
                          Drop a new image or browse to replace
                        </p>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 z-20 cursor-pointer opacity-0"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setImageFile(e.target.files[0]);
                        }
                      }}
                    />
                  </div>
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
                          ? new Date(
                              `${formData.date}T00:00:00`
                            ).toLocaleDateString("pt-PT")
                          : "dd/mm/aaaa"}
                      </span>

                      <input
                        type="date"
                        id="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0"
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
                        className="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none bg-transparent text-transparent opacity-0"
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

                  <div className="pointer-events-none absolute bottom-[6px] right-[12px]">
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
                <h2 className="text-[20px] font-semibold">Privacy Settings</h2>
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